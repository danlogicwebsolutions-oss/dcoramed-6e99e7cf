// SECURITY FIX: Reusable auth guard for all routes
export async function requireHospitalOwner(supabase:any, userId:string){
  const { data: hospital } = await supabase.from("hospitals").select("id").eq("owner_user_id", userId).single();
  if(!hospital) throw new Error("Unauthorized: No hospital access");
  return hospital.id;
}
export async function requireAuth(supabase:any){
  const { data: { user } } = await supabase.auth.getUser();
  if(!user) throw new Error("Unauthorized");
  return user;
}
