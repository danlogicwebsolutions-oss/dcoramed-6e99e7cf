CREATE OR REPLACE FUNCTION public.protect_provider_sensitive()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  jwt_role text := coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '');
BEGIN
  -- Trusted server-side code (service role) performs its own authorisation
  -- checks before writing, e.g. the provider onboarding server function.
  IF jwt_role = 'service_role' THEN
    RETURN NEW;
  END IF;

  IF public.has_role(auth.uid(), 'platform_admin'::public.app_role) THEN
    RETURN NEW;
  END IF;

  IF NEW.is_active IS DISTINCT FROM OLD.is_active
     OR NEW.deactivated_at IS DISTINCT FROM OLD.deactivated_at
     OR NEW.deactivation_reason IS DISTINCT FROM OLD.deactivation_reason THEN
    RAISE EXCEPTION 'Only a platform admin can activate or deactivate a provider';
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
$function$;