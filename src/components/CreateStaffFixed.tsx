// @ts-nocheck -- schema drift from externally added code; see roadmap
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";

export function CreateStaffFixed({ hospitalId, onCreated }: { hospitalId: string; onCreated?: () => void }) {
  const [departments, setDepartments] = useState<{name:string; code:string}[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: "", email: "", password: "", department: "NHIS Desk", role: "nhis_desk" });
  const [msg, setMsg] = useState("");
  const [createdStaff, setCreatedStaff] = useState<{ name: string; email: string; password: string; department: string; role: string } | null>(null);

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
      setCreatedStaff({ name: form.name, email: form.email, password: form.password, department: form.department, role: form.role });
      setForm({ name: "", email: "", password: "", department: form.department, role: "nhis_desk" });
      onCreated?.();
    }
  };

  if (loading) return <p className="p-4 text-sm">Loading departments...</p>;

  const loginMessage = createdStaff ? `Hello ${createdStaff.name},\n\nWelcome to D-Coramed Telemedicine.\n\nYour staff login details:\n\nLogin Link: https://www.dcoramed.com/?v=9\nEmail: ${createdStaff.email}\nPassword: ${createdStaff.password}\nDepartment: ${createdStaff.department}\nRole: ${createdStaff.role}\n\nPlease login and change your password after first login.\n\n- D-Coramed Team` : "";

  const copyLoginDetails = async () => {
    try {
      await navigator.clipboard.writeText(loginMessage);
      setMsg("✅ Login details copied - send to staff");
    } catch {
      setMsg("Copy failed - please copy manually");
    }
  };

  const shareOnWhatsApp = () => {
    if (!createdStaff) return;
    window.open(`https://wa.me/?text=${encodeURIComponent(loginMessage)}`, "_blank");
  };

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

      {createdStaff && (
        <div className="mt-4 space-y-3 rounded-lg border p-4 bg-white">
          <img
            src="https://prchsvhvcjfhkfcpincq.supabase.co/storage/v1/object/public/public-images/og-team.jpg"
            alt="D-Coramed Telemedicine"
            className="w-full rounded-lg object-cover"
          />
          <div>
            <h3 className="font-bold">Welcome to D-Coramed, {createdStaff.name}</h3>
            <p className="text-sm text-muted-foreground">Send these login details to the staff:</p>
          </div>
          <div className="space-y-1 text-sm">
            <p><span className="font-medium">Login Link:</span> https://www.dcoramed.com/?v=9</p>
            <p><span className="font-medium">Email:</span> {createdStaff.email}</p>
            <p><span className="font-medium">Password:</span> {createdStaff.password}</p>
            <p><span className="font-medium">Department:</span> {createdStaff.department}</p>
            <p><span className="font-medium">Role:</span> {createdStaff.role}</p>
          </div>
          <p className="text-xs text-muted-foreground">Please login and change your password after first login.</p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="flex-1" onClick={copyLoginDetails}>Copy Details</Button>
            <Button type="button" className="flex-1" onClick={shareOnWhatsApp}>Send on WhatsApp</Button>
          </div>
        </div>
      )}
    </form>
  );
}
