export async function checkEmailExists(supabase: any, email: string) {
  const e = email.trim().toLowerCase();
  const { data: s } = await supabase.from('hospital_staff').select('id').ilike('email', e).limit(1);
  if (s && s.length > 0) return true;
  try {
    const { data: p } = await supabase.from('patients').select('id').ilike('email', e).limit(1);
    if (p && p.length > 0) return true;
  } catch {}
  return false;
}
