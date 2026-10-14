import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getFamilyDetails, addFamilyMember } from "@/lib/family.functions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Wallet, Users, Plus, LogOut, QrCode } from "lucide-react";
import { FamilyQR } from "@/components/hospital/family-qr";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/family-dashboard")({
  component: FamilyDashboard,
});

function FamilyDashboard() {
  const [session, setSession] = useState<any>(null);
  const [familyData, setFamilyData] = useState<any>(null);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [rel, setRel] = useState("child");
  const getFamily = useServerFn(getFamilyDetails);
  const addMember = useServerFn(addFamilyMember);
  const [topupEmail, setTopupEmail] = useState("");
  const [topupAmount, setTopupAmount] = useState("");

  useEffect(() => {
    const raw = localStorage.getItem("family_patient");
    if (!raw) { window.location.href="/family-login"; return; }
    const parsed = JSON.parse(raw);
    setSession(parsed);
    if (parsed.family?.id) {
      getFamily({ data: { familyId: parsed.family.id } }).then(setFamilyData);
    } else if (parsed.patient.family_id) {
      getFamily({ data: { familyId: parsed.patient.family_id } }).then(setFamilyData);
    }
  }, []);

  async function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    if (!session) return;
    const familyId = familyData?.family?.id || session.patient.family_id;
    if (!familyId) { toast.error("No family account. Create one from reception first"); return; }
    try {
      await addMember({ data: { familyId, fullName: newName, phone: newPhone, relationship: rel } });
      toast.success(`${newName} added to family`);
      setNewName(""); setNewPhone("");
      const fresh = await getFamily({ data: { familyId } });
      setFamilyData(fresh);
    } catch (err: any) { toast.error(err.message); }
  }

  async function handleWalletTopup(patientId: string) {
    const amountKobo = parseInt(topupAmount) * 100;
    if (!amountKobo || amountKobo < 10000) { toast.error("Min ₦100"); return; }
    // Use Paystack inline
    const { data: { session: auth } } = await supabase.auth.getSession();
    // Call existing topup flow via paystack
    // We reuse hospital wallet topup: create Paystack transaction
    // Simplified: redirect to paystack
    toast.info("Redirecting to Paystack...");
    // For now, use window PaystackPop if available, else show instruction
    // @ts-ignore
    if (window.PaystackPop) {
      // @ts-ignore
      const handler = window.PaystackPop.setup({
        key: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY,
        email: topupEmail || `${session.patient.phone}@family.local`,
        amount: amountKobo,
        currency: "NGN",
        callback: async (res: any) => {
          // Verify via edge function or server
          const { error } = await supabase.from("wallet_transactions").insert({
            patient_id: patientId,
            amount_kobo: amountKobo,
            paystack_ref: res.reference,
            status: "success",
            type: "topup",
          });
          if (!error) toast.success("Wallet topped up! Refresh to see balance");
        },
      });
      handler.openIframe();
    } else {
      toast.error("Paystack not loaded - add VITE_PAYSTACK_PUBLIC_KEY");
    }
  }

  if (!session) return null;

  return (
    <div className="min-h-screen bg-slate-50 p-4 space-y-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-center">
        <div><h1 className="text-2xl font-bold">Family Health Wallet</h1><p className="text-sm text-muted-foreground">Welcome, {session.patient.full_name} • {session.patient.phone}</p></div>
        <Button variant="ghost" size="sm" onClick={()=> { localStorage.removeItem("family_patient"); window.location.href="/family-login"; }}><LogOut className="h-4 w-4" /> Logout</Button>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card className="bg-emerald-600 text-white"><CardHeader><CardTitle className="flex items-center gap-2"><Wallet className="h-5 w-5" /> Your Balance</CardTitle></CardHeader><CardContent><p className="text-3xl font-bold">₦{session.wallet.naira.toLocaleString()}</p><p className="text-xs opacity-80 mt-1">Available for treatment at hospital</p></CardContent></Card>
        <Card><CardHeader><CardTitle className="flex items-center gap-2"><Users className="h-5 w-5" /> Family Members</CardTitle></CardHeader><CardContent><p className="text-3xl font-bold">{familyData?.patients?.length || 1}</p><p className="text-xs text-muted-foreground">Linked to same family account</p></CardContent></Card>
        <FamilyQR familyCode={familyData?.family?.family_code || session.family?.family_code || "----"} familyName={familyData?.family?.family_name || session.family?.family_name || session.patient.full_name} phone={session.patient.phone} />
 <Card><CardHeader><CardTitle>Family Code (Text)</CardTitle></CardHeader><CardContent><Badge variant="outline" className="text-lg font-mono">{familyData?.family?.family_code || session.family?.family_code || "—"}</Badge><p className="text-xs text-muted-foreground mt-2">Share with reception to link treatment</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Top-up Wallet for Treatment</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">Fund your hospital wallet with real money via Paystack (card, transfer, USSD). Money settles directly to hospital bank.</p>
          <div className="grid md:grid-cols-3 gap-3">
            <div className="space-y-2"><Label>Email for receipt</Label><Input value={topupEmail} onChange={e=>setTopupEmail(e.target.value)} placeholder="family@email.com" /></div>
            <div className="space-y-2"><Label>Amount (₦)</Label><Input type="number" value={topupAmount} onChange={e=>setTopupAmount(e.target.value)} placeholder="5000" /></div>
            <div className="flex items-end"><Button className="w-full" onClick={()=> handleWalletTopup(session.patient.id)}>Pay with Paystack</Button></div>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Family Members • Treatment Access</CardTitle></CardHeader>
          <CardContent>
            <ul className="divide-y">
              {(familyData?.patients || [session.patient]).map((p:any)=>(
                <li key={p.id} className="flex justify-between items-center py-3">
                  <div><p className="font-medium">{p.full_name} <Badge variant="outline" className="ml-2">{p.relationship || p.family_role || "self"}</Badge></p><p className="text-xs text-muted-foreground">{p.mrn} • {p.phone||"No phone"} • ₦{((p.balance_kobo||0)/100).toLocaleString()}</p></div>
                  <Button size="sm" variant="outline" onClick={()=> { setTopupAmount(""); toast.info(`Select ${p.full_name} to top-up`); }}>Top-up</Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Plus className="h-4 w-4" /> Add Family Member</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleAddMember} className="space-y-3">
              <div className="space-y-2"><Label>Full Name</Label><Input required value={newName} onChange={e=>setNewName(e.target.value)} placeholder="e.g. Aisha Ahmed (Daughter)" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2"><Label>Phone (optional, becomes login)</Label><Input value={newPhone} onChange={e=>setNewPhone(e.target.value)} placeholder="080..." /></div>
                <div className="space-y-2"><Label>Relationship</Label><Select value={rel} onValueChange={setRel}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="spouse">Spouse</SelectItem><SelectItem value="child">Child</SelectItem><SelectItem value="parent">Parent</SelectItem><SelectItem value="sibling">Sibling</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent></Select></div>
              </div>
              <Button type="submit" className="w-full">Add to Family Account</Button>
              <p className="text-[11px] text-muted-foreground">If phone added, they can login with phone + last 6 digits to top-up their own wallet.</p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
