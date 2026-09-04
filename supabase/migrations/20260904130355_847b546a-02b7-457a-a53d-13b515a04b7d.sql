revoke all on function public.assign_hospital_mrn() from public, anon, authenticated;
revoke all on function public.log_hospital_stage_change() from public, anon, authenticated;
grant execute on function public.assign_hospital_mrn() to service_role;
grant execute on function public.log_hospital_stage_change() to service_role;