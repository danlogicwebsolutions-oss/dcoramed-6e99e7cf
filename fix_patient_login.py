import pathlib, re, glob

# 1) CREATE helper - phone = username, hospital number = password
pathlib.Path("src/lib/patient-login.ts").write_text(r'''
// Dcoramed Patient Login: Phone + Hospital Number, no email needed
// Internally Supabase needs an email, so we map: 0803... -> 0803...@dcoramed.patient
// Password = Hospital Number e.g. DC-2026-0142
export function cleanPhone(phone: string) {
  let p = (phone || "").replace(/\D/g, "");
  if (p.startsWith("234") && p.length === 13) p = "0" + p.slice(3);
  if (p.startsWith("234") && p.length === 12) p = "0" + p.slice(3);
  return p;
}
export function patientEmailFromPhone(phone: string) {
  return `${cleanPhone(phone)}@dcoramed.patient`;
}
export function patientPasswordFromHospitalNo(hospitalNo: string) {
  return (hospitalNo || "").trim().toUpperCase();
}
// Use this on login screen:
export async function loginPatientWithHospitalNo(supabase: any, phone: string, hospitalNo: string) {
  const email = patientEmailFromPhone(phone);
  const password = patientPasswordFromHospitalNo(hospitalNo);
  if (cleanPhone(phone).length < 10) throw new Error("Enter a valid phone number e.g. 08031234567");
  if (password.length < 3) throw new Error("Enter your Hospital Number e.g. DC-2026-0142");
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error("Wrong phone or Hospital Number. Ask reception to confirm your Hospital Number. (" + error.message + ")");
  return data;
}
// Use this when staff registers a patient - creates the login instantly
export async function createPatientLogin(supabaseAdmin: any, phone: string, hospitalNo: string, fullName: string) {
  const email = patientEmailFromPhone(phone);
  const password = patientPasswordFromHospitalNo(hospitalNo);
  const { data, error } = await supabaseAdmin.auth.admin.createUser({
    email, password, email_confirm: true,
    user_metadata: { full_name: fullName, role: "patient", phone: cleanPhone(phone), hospital_number: password },
  });
  if (error && !/already/i.test(error.message)) throw error;
  return data;
}
''')
print("✅ src/lib/patient-login.ts created")

# 2) FIND login page(s)
candidates = glob.glob("src/routes/**/login*.tsx", recursive=True) + glob.glob("src/routes/**/signin*.tsx", recursive=True) + glob.glob("src/**/login*.tsx", recursive=True) + glob.glob("src/**/auth*.tsx", recursive=True)
print("login files found:", candidates or "NONE - will create standalone page")

# 3) CREATE standalone patient login page (works even if your main login is different)
pathlib.Path("src/routes/patient-login.tsx").write_text(r'''
import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { loginPatientWithHospitalNo } from "@/lib/patient-login";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/patient-login")({ component: PatientLogin });

function PatientLogin() {
  const nav = useNavigate();
  const [phone, setPhone] = useState("");
  const [hospitalNo, setHospitalNo] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(e: any) {
    e.preventDefault(); setErr(""); setLoading(true);
    try {
      await loginPatientWithHospitalNo(supabase, phone, hospitalNo);
      nav({ to: "/hospital-care" });
    } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  }
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f3d2e] p-4">
      <Card className="w-full max-w-md rounded-3xl shadow-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto h-14 w-14 rounded-full bg-[#0f3d2e] text-white font-black text-2xl flex items-center justify-center">D</div>
          <CardTitle className="text-2xl font-black text-[#0f3d2e]">Dcoramed Patient Login</CardTitle>
          <p className="text-sm text-slate-500">No email needed. Use your phone + Hospital Number.</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            <div><label className="text-sm font-bold">Phone Number</label><Input placeholder="08031234567" value={phone} onChange={e=>setPhone(e.target.value)} inputMode="tel" autoComplete="tel" /></div>
            <div><label className="text-sm font-bold">Hospital Number <span className="font-normal text-slate-500">(this is your password)</span></label><Input placeholder="DC-2026-0142" value={hospitalNo} onChange={e=>setHospitalNo(e.target.value.toUpperCase())} autoCapitalize="characters" /><p className="text-xs text-slate-500 mt-1">Found on your card / receipt. Ask reception if you forgot it.</p></div>
            {err && <p className="text-sm font-bold text-red-600 bg-red-50 p-3 rounded-xl">{err}</p>}
            <Button className="w-full h-11 bg-[#0f3d2e] font-black" disabled={loading}>{loading ? "Logging in…" : "Login as Patient"}</Button>
            <p className="text-center text-xs text-slate-500">Staff? <a href="/login" className="font-bold text-[#0f3d2e] underline">Staff Login</a></p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
''')
print("✅ src/routes/patient-login.tsx created -> /patient-login")

# 4) PATCH existing main login if it exists - add link to patient login
for f in candidates:
  try:
    t = pathlib.Path(f).read_text()
    if "patient-login" not in t and "Patient Login" not in t:
      # add link before closing form / return - append at end of file as comment fallback
      t += '\n// Patient login link: <a href="/patient-login">Patient? Login with Phone + Hospital Number</a>\n'
      pathlib.Path(f).write_text(t)
      print(f"patched link hint in {f}")
  except Exception as e: print(f"skip {f}: {e}")

print("DONE")
