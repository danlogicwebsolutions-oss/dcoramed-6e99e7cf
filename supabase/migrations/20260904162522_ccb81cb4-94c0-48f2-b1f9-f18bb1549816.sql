alter table public.hospitals
  add column if not exists logo_path text,
  add column if not exists tagline text,
  add column if not exists website text;

create or replace function public.is_hospital_admin(_hospital_id uuid, _user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.hospitals h
    where h.id = _hospital_id and h.owner_user_id = _user_id
  ) or exists (
    select 1 from public.hospital_staff s
    where s.hospital_id = _hospital_id
      and s.user_id = _user_id
      and s.job_role = 'hospital_admin'
      and s.is_active
  )
$$;

revoke all on function public.is_hospital_admin(uuid, uuid) from public, anon;
grant execute on function public.is_hospital_admin(uuid, uuid) to authenticated, service_role;

drop policy if exists "Hospital admins can update their hospital" on public.hospitals;
create policy "Hospital admins can update their hospital" on public.hospitals
  for update to authenticated
  using (public.is_hospital_admin(id, auth.uid()))
  with check (public.is_hospital_admin(id, auth.uid()));

drop policy if exists "Hospital staff can view their logo" on storage.objects;
create policy "Hospital staff can view their logo" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'hospital-logos'
    and public.is_hospital_staff(nullif(split_part(name, '/', 1), '')::uuid, auth.uid())
  );

drop policy if exists "Hospital admins manage their logo" on storage.objects;
create policy "Hospital admins manage their logo" on storage.objects
  for all to authenticated
  using (
    bucket_id = 'hospital-logos'
    and public.is_hospital_admin(nullif(split_part(name, '/', 1), '')::uuid, auth.uid())
  )
  with check (
    bucket_id = 'hospital-logos'
    and public.is_hospital_admin(nullif(split_part(name, '/', 1), '')::uuid, auth.uid())
  );