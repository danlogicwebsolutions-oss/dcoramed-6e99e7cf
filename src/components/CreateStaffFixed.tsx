// @ts-nocheck -- schema drift from externally added code; see roadmap
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";

export function CreateStaffFixed({ hospitalId, onCreated }: { hospitalId: string; onCreated?: () => void }) {
  const [departments, setDepartments] = useState<{name:string; code:string}[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: "", email: "", password: "", department: "NHIS Desk", role: "nhis_desk" });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    supabase.from('departments').select('name,code').eq('hospital_id', hospitalId).order('name')
      .then(({ data }) => {
        setDepartments(data || []);
        setLoading(false);
        if (data?.length) setForm(f => ({ ...f, department: data.find(d=>d.name==='NHIS Desk')?.name || data[0].name }));
      });
  }, [hospitalId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("Creating...");
    const { data: dept } = await supabase.from('departments').select('id').eq('hospital_id', hospitalId).eq('name', form.department).single();
    
    const { error } = await supabase.from('staff').insert({
      hospital_id: hospitalId,
      name: form.name,
      email: form.email,
      department_id: dept?.id,
      department_name: form.department,
      role: form.role,
    });

    if (error) { setMsg("Error: " + error.message); return; }

    // Create auth user if you use supabase auth
    const { error: authError } = await supabase.auth.signUp({ email: form.email, password: form.password });
    if (authError && !authError.message.includes('already')) {
      setMsg("Staff created but auth failed: " + authError.message);
    } else {
      setMsg(`✅ Staff ${form.name} created in ${form.department}`);
      setForm({ name: "", email: "", password: "", department: form.department, role: "nhis_desk" });
      onCreated?.();
    }
  };

  if (loading) return <p className="p-4 text-sm">Loading departments...</p>;

  return (
    <form onSubmit={submit} className="space-y-4 rounded-lg border p-6 max-w-md">
      <h2 className="text-lg font-bold">Create Staff Account</h2>
      
      <input className="w-full border p-2 rounded" placeholder="Full Name" value={form.name} onChange={e=>setForm({...form, name:e.target.value})} required />
      <input className="w-full border p-2 rounded" placeholder="Email" type="email" value={form.email} onChange={e=>setForm({...form, email:e.target.value})} required />
      <input className="w-full border p-2 rounded" placeholder="Temp Password" type="password" value={form.password} onChange={e=>setForm({...form, password:e.target.value})} required />

      <label className="block text-sm font-medium">Department</label>
      <select className="w-full border p-2 rounded" value={form.department} onChange={e=>setForm({...form, department:e.target.value})}>
        {departments.map(d => <option key={d.code} value={d.name}>{d.name} ({d.code})</option>)}
      </select>

      <label className="block text-sm font-medium">Role</label>
      <select className="w-full border p-2 rounded" value={form.role} onChange={e=>setForm({...form, role:e.target.value})}>
        <option value="nhis_desk">NHIS Desk</option>
        <option value="front_desk">Front Desk</option>
        <option value="doctor">Doctor</option>
        <option value="nurse">Nurse</option>
        <option value="pharmacy">Pharmacy</option>
        <option value="lab">Laboratory</option>
        <option value="billing">Billing</option>
        <option value="admin">Administration</option>
      </select>

      <Button type="submit" className="w-full">Create Staff</Button>
      {msg && <p className="text-sm">{msg}</p>}
    </form>
  );
}
