-- Trigger-only function: never meant to be called directly by API roles.
REVOKE ALL ON FUNCTION public.providers_sanitize_insert() FROM PUBLIC, anon, authenticated;

-- Helper used by RLS policies: signed-in users need it, anonymous visitors do not.
REVOKE ALL ON FUNCTION public.institution_access_approved(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.institution_access_approved(uuid, public.app_role) TO authenticated;

-- Other RLS helpers: lock to authenticated only (remove any implicit PUBLIC grant).
REVOKE ALL ON FUNCTION public.patient_belongs_to_user(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.patient_belongs_to_user(uuid, uuid) TO authenticated;

REVOKE ALL ON FUNCTION public.provider_cares_for_patient(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.provider_cares_for_patient(uuid, uuid) TO authenticated;

REVOKE ALL ON FUNCTION public.provider_owns_booking(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.provider_owns_booking(uuid, uuid) TO authenticated;

REVOKE ALL ON FUNCTION public.provider_owns_consult_booking(uuid, uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.provider_owns_consult_booking(uuid, uuid, uuid) TO authenticated;

-- Public provider directory is intentionally readable by everyone; it returns
-- only marketing-safe columns for active, verified, bookable providers.
REVOKE ALL ON FUNCTION public.list_provider_directory() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.list_provider_directory() TO anon, authenticated, service_role;