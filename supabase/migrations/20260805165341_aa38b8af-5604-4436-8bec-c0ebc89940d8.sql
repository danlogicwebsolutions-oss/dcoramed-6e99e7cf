GRANT EXECUTE ON FUNCTION public.patient_belongs_to_user(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.provider_cares_for_patient(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.provider_owns_consult_booking(uuid, uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.patient_belongs_to_user(uuid, uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.provider_cares_for_patient(uuid, uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.provider_owns_consult_booking(uuid, uuid, uuid) TO service_role;