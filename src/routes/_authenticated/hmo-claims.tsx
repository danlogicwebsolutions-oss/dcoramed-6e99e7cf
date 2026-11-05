import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import { FileText, CheckCircle2, XCircle } from "lucide-react";
import StaffSessionBanner from "@/components/StaffSessionBanner";

export const Route = createFileRoute("/_authenticated/hmo-claims")({
  head: () => ({ meta: [{ title: "HMO Claims — D-Coramed" }] }),
  component: HMOClaims,
});

const NGN = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });

function HMOClaims() {
  const { user, hasRole } = useAuth();
  const isHMO = hasRole("hmo_admin");
  const [rows, setRows] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [form, setForm] = useState({ booking_id: "", hmo_provider: "", member_number: "", amount_ngn: 0, diagnosis_code: "" });

  async function load() {
    const { data } = await supabase.from("hmo_claims").select("*").order("created_at", { ascending: false });
    setRows(data ?? []);
  }
  useEffect(() => { load(); }, []);
  useEffect(() => {
    if (isHMO || !user) return;
    (async () => {
      const { data: p } = await supabase.from("patients").select("id").eq("user_id", user.id).maybeSingle();
      if (!p) return;
      const { data: b } = await supabase.from("bookings").select("id, provider_id, scheduled_at, session_fee_kobo").eq("patient_id", p.id);
      setBookings(b ?? []);
    })();
  }, [user?.id, isHMO]);

  async function submit() {
    if (!user || !form.booking_id || !form.hmo_provider || !form.member_number || form.amount_ngn <= 0) return;
    const { data: b } = await supabase.from("bookings").select("provider_id, patient_id, patients!inner(user_id), providers!inner(user_id)").eq("id", form.booking_id).maybeSingle() as any;
    const { error } = await supabase.from("hmo_claims").insert({
      booking_id: form.booking_id,
      patient_user_id: user.id,
      provider_user_id: b?.providers?.user_id ?? null,
      hmo_provider: form.hmo_provider,
      member_number: form.member_number,
      amount_ngn: form.amount_ngn,
      diagnosis_code: form.diagnosis_code || null,
    });
    if (error) { toast.error(error.message); return; }
    toast.success("Claim submitted to HMO");
    setForm({ booking_id: "", hmo_provider: "", member_number: "", amount_ngn: 0, diagnosis_code: "" });
    load();
  }

  async function decide(id: string, status: "approved" | "rejected") {
    const { error } = await supabase.from("hmo_claims").update({ status }).eq("id", id);
    if (error) toast.error(error.message); else { toast.success(`Claim ${status}`); load(); }
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <StaffSessionBanner />
      <h1 className="text-2xl font-bold text-primary flex items-center gap-2"><FileText className="h-6 w-6" /> HMO Claims</h1>

      {!isHMO && (
        <div className="bg-card rounded-xl border border-border p-5 space-y-3">
          <h2 className="font-semibold text-primary">Submit a new claim</h2>
          <div className="grid md:grid-cols-2 gap-3">
            <div><Label>Booking</Label>
              <Select value={form.booking_id} onValueChange={(v) => setForm({ ...form, booking_id: v })}>
                <SelectTrigger><SelectValue placeholder="Choose a completed booking" /></SelectTrigger>
                <SelectContent>
                  {bookings.map((b) => (
                    <SelectItem key={b.id} value={b.id}>#{b.id.slice(0,8)} · {new Date(b.scheduled_at || Date.now()).toLocaleDateString()}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div><Label>HMO Provider</Label><Input value={form.hmo_provider} onChange={(e) => setForm({ ...form, hmo_provider: e.target.value })} placeholder="e.g. Hygeia, AXA Mansard, Avon" /></div>
            <div><Label>Member Number</Label><Input value={form.member_number} onChange={(e) => setForm({ ...form, member_number: e.target.value })} /></div>
            <div><Label>Claim Amount (₦)</Label><Input type="number" value={form.amount_ngn || ""} onChange={(e) => setForm({ ...form, amount_ngn: Number(e.target.value) })} /></div>
            <div className="md:col-span-2"><Label>ICD-10 / Diagnosis Code (optional)</Label><Input value={form.diagnosis_code} onChange={(e) => setForm({ ...form, diagnosis_code: e.target.value })} /></div>
          </div>
          <Button onClick={submit} className="w-full">Submit Claim</Button>
        </div>
      )}

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="p-4 border-b border-border font-semibold text-primary">{isHMO ? "Claims queue" : "Your claims"}</div>
        {rows.length === 0 ? (
          <p className="p-4 text-sm text-muted-foreground">No claims yet.</p>
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full min-w-[36rem] text-sm">
            <thead className="bg-secondary text-xs uppercase text-muted-foreground">
              <tr><th className="text-left p-3">HMO</th><th className="text-left p-3">Member #</th><th className="text-left p-3">Amount</th><th className="text-left p-3">Status</th><th className="p-3"></th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-border">
                  <td className="p-3">{r.hmo_provider}</td>
                  <td className="p-3 font-mono text-xs">{r.member_number}</td>
                  <td className="p-3 font-semibold">{NGN.format(r.amount_ngn)}</td>
                  <td className="p-3"><Badge variant={r.status === "approved" ? "default" : r.status === "rejected" ? "destructive" : "outline"}>{r.status}</Badge></td>
                  <td className="p-3 text-right">
                    {isHMO && r.status === "submitted" && (
                      <div className="flex gap-1 justify-end">
                        <Button size="sm" variant="outline" onClick={() => decide(r.id, "approved")}><CheckCircle2 className="h-4 w-4" /> Approve</Button>
                        <Button size="sm" variant="ghost" onClick={() => decide(r.id, "rejected")}><XCircle className="h-4 w-4" /> Reject</Button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </div>
    </div>
  );
}
