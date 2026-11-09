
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
