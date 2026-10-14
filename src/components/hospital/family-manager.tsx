
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { createFamilyAccount } from "@/lib/family.functions";
import { sendFamilySMS } from "@/lib/sms.functions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Users } from "lucide-react";
import { FamilyQR } from "./family-qr";
import { FamilyQRScanner } from "./family-qr-scanner";
import { useHospital } from "@/hooks/use-hospital";

export function FamilyManager({ hospitalId }: { hospitalId: string }) {
  const [familyName, setFamilyName] = useState("");
  const [phone, setPhone] = useState("");
  const [patientName, setPatientName] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastFamily, setLastFamily] = useState<any>(null);
  const [scannedCode, setScannedCode] = useState<string>("");
  const createFamily = useServerFn(createFamilyAccount);
  const sendSMS = useServerFn(sendFamilySMS);
  const hospitalCtx = useHospital();

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await createFamily({ data: { hospitalId, familyName, primaryPhone: phone, primaryPatientName: patientName } });
      toast.success(`Family created! Login: ${res.login.username} / ${res.login.password}`);
      setLastFamily({ code: res.family.family_code, name: familyName, phone: res.login.username,...res });
      try {
        await sendSMS({ data: { phone: res.login.username, familyName, familyCode: res.family.family_code, username: res.login.username, password: res.login.password, hospitalName: hospitalCtx.hospital?.name } });
      } catch {}
      setFamilyName(""); setPhone(""); setPatientName("");
    } catch (err: any) { toast.error(err.message); } finally { setLoading(false); }
  }

  return (
    <div className="grid md:grid-cols-3 gap-6">
      <Card className="border-2 border-indigo-100 md:col-span-2">
        <CardHeader><CardTitle className="flex items-center gap-2"><Users className="h-5 w-5" /> Family Account • Create</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="mb-2"><FamilyQRScanner onScan={(d)=> { setScannedCode(d.code); if(d.name) setFamilyName(d.name); if(d.phone) setPhone(d.phone); toast.success(`Scanned ${d.code}`); }} /></div>
          <form onSubmit={handleCreate} className="grid md:grid-cols-3 gap-3">
            <div className="space-y-2"><Label>Family Name</Label><Input required value={familyName} onChange={e=>setFamilyName(e.target.value)} placeholder="Ahmed Family" /></div>
            <div className="space-y-2"><Label>Primary Phone (Username)</Label><Input required value={phone} onChange={e=>setPhone(e.target.value)} placeholder="08012345678" /><p className="text-[10px] text-muted-foreground">Password will be last 6: {phone.slice(-6)||"____"}</p></div>
            <div className="space-y-2"><Label>Primary Patient Name</Label><Input required value={patientName} onChange={e=>setPatientName(e.target.value)} placeholder="Musa Ahmed" /></div>
            <Button type="submit" disabled={loading} className="md:col-span-3">{loading? "Creating..." : "Create Family + Patient Login + Send SMS"}</Button>
          </form>
        </CardContent>
      </Card>
      {lastFamily && <FamilyQR familyCode={lastFamily.code} familyName={lastFamily.name} phone={lastFamily.phone} />}
    </div>
  );
}
