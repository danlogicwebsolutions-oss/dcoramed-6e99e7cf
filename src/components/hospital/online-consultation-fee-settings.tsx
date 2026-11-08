import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
export function OnlineConsultationFeeSettings({ hospitalId }: { hospitalId: string }) {
  const [fee, setFee] = useState(5000);
  const [enabled, setEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  useEffect(() => { supabase.from("hospitals").select("online_consultation_fee_kobo,online_consultation_enabled").eq("id", hospitalId).single().then(({ data }) => { if (data) { setFee((data.online_consultation_fee_kobo ?? 500000) / 100); setEnabled(data.online_consultation_enabled !== false); } }); }, [hospitalId]);
  async function save() {
    setSaving(true);
    const { error } = await supabase.from("hospitals").update({ online_consultation_fee_kobo: Math.round(fee * 100), online_consultation_enabled: enabled }).eq("id", hospitalId);
    setSaving(false);
    if (error) toast.error(error.message); else toast.success("Online consultation fee saved — public page will show it.");
  }
  return (
    <div className="border rounded-2xl p-4 space-y-3 bg-card">
      <h3 className="font-semibold">Online Consultation Fee</h3>
      <label className="text-sm text-muted-foreground">Fee (₦) shown on public page</label>
      <Input type="number" value={fee} onChange={(e) => setFee(Number(e.target.value))} />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} /> Enable online consultations</label>
      <Button onClick={save} disabled={saving}>{saving ? "Saving..." : "Save Fee"}</Button>
    </div>
  );
}
