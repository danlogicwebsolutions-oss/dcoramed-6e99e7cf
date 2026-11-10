import { pageMeta } from "@/lib/page-meta";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { patientPhoneLogin } from "@/lib/family.functions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/family-login")({
  head: () => pageMeta("Family Patient Sign In", "Sign in to your D-Coramed family care account."),
  component: FamilyLoginPage,
});

function FamilyLoginPage() {
  const [hospitalId, setHospitalId] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const loginFn = useServerFn(patientPhoneLogin);
  const navigate = useNavigate();

  // Auto load hospital id from localStorage or query
  // For simplicity, pick first hospital
  async function autoHospital() {
    const { data } = await supabase.from("hospitals").select("id").limit(1).single();
    if (data) setHospitalId(data.id);
  }
  if (!hospitalId) autoHospital();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await loginFn({ data: { hospitalId, phone, password } });
      localStorage.setItem("family_patient", JSON.stringify(res));
      toast.success(`Welcome ${res.patient.full_name}`);
      navigate({ to: "/family-dashboard" });
    } catch (err: any) {
      toast.error(err.message);
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-100 to-purple-100 p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader><CardTitle className="text-2xl">Family Patient Login</CardTitle><p className="text-sm text-muted-foreground">Login with phone number. Password is last 6 digits of phone.</p></CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2"><Label>Phone Number (Username)</Label><Input required value={phone} onChange={e=>setPhone(e.target.value)} placeholder="08012345678" /></div>
            <div className="space-y-2"><Label>Password (Last 6 digits)</Label><Input required type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="e.g. 345678" maxLength={6} /><p className="text-[11px] text-muted-foreground">If phone is 08012345678, password is 345678</p></div>
            <Button type="submit" className="w-full" disabled={loading}>{loading? "Logging in..." : "Login to Top-up Wallet"}</Button>
          </form>
          <div className="mt-4 text-xs text-center text-muted-foreground">Family can fund wallet for treatment • Add spouse & children after login</div>
        </CardContent>
      </Card>
    </div>
  );
}
