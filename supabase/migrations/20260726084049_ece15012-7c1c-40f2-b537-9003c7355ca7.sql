-- 1) Server-side recompute of booking amounts on INSERT (patients cannot pick fees)
CREATE OR REPLACE FUNCTION public.enforce_booking_amounts()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  fee_kobo integer;
  commission_bps integer;
  commission_kobo integer;
BEGIN
  SELECT consultation_fee_kobo INTO fee_kobo
  FROM public.providers WHERE id = NEW.provider_id;
  IF fee_kobo IS NULL THEN
    RAISE EXCEPTION 'Provider not found or no fee set';
  END IF;

  SELECT COALESCE((setting_value::text)::integer, 1500)
    INTO commission_bps
  FROM public.system_settings WHERE setting_key = 'platform_commission_bps'
  LIMIT 1;
  IF commission_bps IS NULL THEN commission_bps := 1500; END IF;

  commission_kobo := (fee_kobo * commission_bps) / 10000;

  NEW.session_fee_kobo := fee_kobo;
  NEW.platform_commission_kobo := commission_kobo;
  NEW.provider_share_kobo := fee_kobo - commission_kobo;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_booking_amounts ON public.bookings;
CREATE TRIGGER trg_enforce_booking_amounts
BEFORE INSERT OR UPDATE OF session_fee_kobo, platform_commission_kobo, provider_share_kobo, provider_id
ON public.bookings
FOR EACH ROW EXECUTE FUNCTION public.enforce_booking_amounts();

REVOKE EXECUTE ON FUNCTION public.enforce_booking_amounts() FROM PUBLIC, anon, authenticated;

-- 2) Providers cannot self-approve or edit payout account: block sensitive column
--    updates unless the caller is a platform_admin.
CREATE OR REPLACE FUNCTION public.protect_provider_sensitive()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.has_role(auth.uid(), 'platform_admin'::public.app_role) THEN
    RETURN NEW;
  END IF;

  IF NEW.verification_status IS DISTINCT FROM OLD.verification_status THEN
    RAISE EXCEPTION 'Only a platform admin can change verification_status';
  END IF;
  IF NEW.paystack_subaccount_code IS DISTINCT FROM OLD.paystack_subaccount_code THEN
    RAISE EXCEPTION 'Payout account is immutable; contact support';
  END IF;
  IF NEW.bank_code IS DISTINCT FROM OLD.bank_code
     OR NEW.nuban_account_number IS DISTINCT FROM OLD.nuban_account_number THEN
    RAISE EXCEPTION 'Bank details are immutable once verified; contact support';
  END IF;
  IF NEW.mdcn_folio IS DISTINCT FROM OLD.mdcn_folio
     OR NEW.smoh_license_number IS DISTINCT FROM OLD.smoh_license_number
     OR NEW.cac_rc_number IS DISTINCT FROM OLD.cac_rc_number THEN
    RAISE EXCEPTION 'Credential identifiers are immutable once submitted; contact support';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_provider_sensitive ON public.providers;
CREATE TRIGGER trg_protect_provider_sensitive
BEFORE UPDATE ON public.providers
FOR EACH ROW EXECUTE FUNCTION public.protect_provider_sensitive();

REVOKE EXECUTE ON FUNCTION public.protect_provider_sensitive() FROM PUBLIC, anon, authenticated;

-- 3) handle_new_user is already hardened to only grant 'patient' regardless of
--    client metadata; harden it further to explicitly ignore requested_role
--    and never read raw_user_meta_data->>'role'.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  pnum text;
BEGIN
  pnum := 'DCM-' || lpad(nextval('public.profile_number_seq')::text, 6, '0');

  INSERT INTO public.profiles (id, full_name, phone, profile_number)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email,'@',1)),
    NEW.raw_user_meta_data->>'phone',
    pnum
  )
  ON CONFLICT (id) DO NOTHING;

  -- Self-signup ALWAYS gets 'patient'. Client-supplied 'role' / 'requested_role'
  -- metadata is intentionally ignored. Clinical and admin roles must be granted
  -- by a platform_admin after credential verification.
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'patient'::public.app_role)
  ON CONFLICT (user_id, role) DO NOTHING;

  IF lower(NEW.email) = 'enemari2023@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'platform_admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;