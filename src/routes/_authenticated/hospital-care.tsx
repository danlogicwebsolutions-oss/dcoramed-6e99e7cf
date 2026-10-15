import { PatientAnnouncementTicker } from "@/components/hospital/announcement-ticker";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Building2, CalendarDays, CreditCard, HeartPulse, Edit3, Save, X, Plus, Undo2, FlaskConical, Scan } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { getMyHospitalCare, payMyHospitalInvoice, type PatientHospitalRecord } from "@/lib/hospital-patient-portal.functions";
export const Route = createFileRoute("/_authenticated/hospital-care")({
  head: () => ({ meta: [{ title: "My Hospital Care - D-Coramed" }, { name: "robots", content: "noindex" }] }),
  component: HospitalCarePage,
});
const NGN = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });
const naira = (kobo: number) => NGN.format(kobo / 100);
const STAGES = [
  { key: "reception", label: "Reception" }, { key: "triage", label: "Triage" }, { key: "doctor", label: "Doctor" },
  { key: "diagnostics", label: "Tests" }, { key: "review", label: "Review" }, { key: "pharmacy", label: "Pharmacy" },
  { key: "billing", label: "Billing" }, { key: "completed", label: "Done" },
, { id: 'IT', label: 'IT Support', icon: '💻' }];
function StageTrail({ stage }: { stage: string }) {
  const current = Math.max(0, STAGES.findIndex((s) => s.key === stage));
  return (<ol className="flex flex-wrap gap-1.5">{STAGES.map((s, i) => (<li key={s.key} className={`rounded-full px-3 py-1 text-[11px] font-semibold ${i < current ? "bg-primary/15 text-primary" : i === current ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{s.label}</li>))}</ol>);
}
function HospitalCarePage() {
  const { user } = useAuth();
  const load = useServerFn(getMyHospitalCare);
  const pay = useServerFn(payMyHospitalInvoice);
  const [records, setRecords] = useState<PatientHospitalRecord[] | null>(null);
  const [paying, setPaying] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("doctor");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ drugs: "", labRequest: "", scanRequest: "", additionalService: "", disc: "" });
  const [reviewList, setReviewList] = useState<any[]>([]);
  const isDoctor = (user as any)?.role === "doctor" || (user as any)?.role === "admin" || (user as any)?.role === "hospital_admin";
  useEffect(() => {
    let alive = true;
    load().then((rows) => { if (alive) { setRecords(rows as PatientHospitalRecord[]); const all = (rows as any[]).flatMap((r: any) => r.encounters || []); setReviewList(all.filter((e: any) => e.status === "review" || e.stage === "review")); }}).catch(() => { if (alive) setRecords([]); });
    return () => { alive = false; };
  }, []);
  async function onPay(invoiceId: string) {
    const email = (user as any)?.email; if (!email) return toast.error("Add an email to your account before paying online.");
    setPaying(invoiceId);
    try { const res = await pay({ data: { invoiceId, email, callbackUrl: `${window.location.origin}/hospital-care` } }); window.location.href = res.authorizationUrl; } catch (e: any) { toast.error(e?.message ?? "We could not start that payment."); setPaying(null); }
  }
  const handleSaveToReview = (enc: any) => {
    const updated = { ...enc, drugs: editForm.drugs, labRequest: editForm.labRequest, scanRequest: editForm.scanRequest, additionalService: editForm.additionalService, disc: editForm.disc, status: "review", stage: "review", edited: enc.edited || false };
    setReviewList((p) => [...p.filter((x) => x.id !== enc.id), updated]);
    setRecords((prev) => prev ? (prev as any).map((r: any) => ({ ...r, encounters: r.encounters?.map((x: any) => x.id === enc.id ? updated : x) })) : prev);
    setEditingId(null); setActiveTab("review"); toast.success("Saved to Waiting for Review");
  };
  const handleEditFromReview = (enc: any) => {
    setEditForm({ drugs: enc.drugs || "", labRequest: enc.labRequest || "", scanRequest: enc.scanRequest || "", additionalService: enc.additionalService || "", disc: enc.disc || "" });
    setEditingId(enc.id); setActiveTab("doctor");
  };
  const handleResendToDoctor = (enc: any) => {
    const resent = { ...enc, status: "doctor", stage: "doctor", edited: true, originalId: enc.id };
    setRecords((prev) => prev ? (prev as any).map((r: any) => ({ ...r, encounters: r.encounters?.map((x: any) => x.id === enc.id ? resent : x) })) : prev);
    handleEditFromReview(resent); toast.success("Resent to Doctor with EDITED + DISC");
  };
  if (!records) return <div className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6"><div className="h-40 animate-pulse rounded-2xl bg-muted/50" /></div>;
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6">
      <PatientAnnouncementTicker />
      <header><h1 className="text-2xl font-bold tracking-tight sm:text-3xl">My hospital care</h1><p className="mt-1 text-sm text-muted-foreground">Your visits, vitals, treatment stage and bills at every hospital you attend.</p></header>
      <div className="flex gap-2 flex-wrap">{STAGES.map((s) => (<Button key={s.key} variant={activeTab === s.key ? "default" : "outline"} size="sm" onClick={() => setActiveTab(s.key)}>{s.label} {s.key === "review" && reviewList.length > 0 ? `(${reviewList.length})` : ""}</Button>))}</div>
      {records.length === 0 ? (
        <Card><CardContent className="space-y-4 p-8 text-center"><Building2 className="mx-auto h-8 w-8 text-muted-foreground" /><p className="text-sm text-muted-foreground">You have no hospital visits yet. Book an appointment and your file opens automatically when you arrive at the hospital.</p><Button asChild className="rounded-full"><Link to="/book-consult">Book an appointment</Link></Button></CardContent></Card>
      ) : (
        records.map((rec: any, idx: number) => (
          <Card key={rec.id || rec.hospitalPatientId || idx}><CardHeader><CardTitle className="flex items-center gap-2"><HeartPulse className="w-5 h-5" /> Inpatient Profile - {rec.hospital?.name || rec.name || `Record ${idx+1}`}</CardTitle><p className="text-xs text-muted-foreground">{[rec.hospital?.address, rec.hospital?.phone].filter(Boolean).join(" • ") || ""} {rec.bloodGroup ? `• Blood ${rec.bloodGroup}` : ""}</p></CardHeader>
            <CardContent className="space-y-4">{(rec.encounters || []).map((e: any) => (
              <div key={e.id} className="rounded-2xl border p-4 space-y-3">
                <StageTrail stage={e.stage || e.status} />
                <div className="flex justify-between items-center pt-2"><div className="flex items-center gap-2 text-sm font-semibold"><CalendarDays className="h-4 w-4" /> {new Date(e.openedAt).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" })} {e.number ? <span className="text-muted-foreground">• {e.number}</span> : null} {e.edited ? <Badge variant="destructive">EDITED</Badge> : null} {e.disc ? <Badge variant="outline">DISC: {e.disc}</Badge> : null}</div><Badge>{e.status === "closed" ? "Completed" : e.stage || e.status}</Badge></div>
                {e.chiefComplaint ? <p className="text-sm"><b>Complaint:</b> {e.chiefComplaint}</p> : null}
                {(activeTab === "doctor" || editingId === e.id) && isDoctor && (
                  <div className="border rounded-lg p-4 space-y-3 bg-muted/30">
                    <h4 className="font-semibold text-sm flex items-center gap-2"><Edit3 className="w-4 h-4" /> Doctor Edit - Inpatient Filtered</h4>
                    <div className="grid md:grid-cols-2 gap-3">
                      <div><label className="text-xs font-medium flex items-center gap-1"><Plus className="w-3 h-3" /> Drugs</label><textarea className="w-full border rounded p-2 text-sm" rows={2} value={editingId === e.id ? editForm.drugs : e.drugs || ""} onChange={(ev) => setEditForm({ ...editForm, drugs: ev.target.value })} onFocus={() => setEditingId(e.id)} placeholder="Add drugs" /></div>
                      <div><label className="text-xs font-medium flex items-center gap-1"><FlaskConical className="w-3 h-3" /> Lab Request</label><textarea className="w-full border rounded p-2 text-sm" rows={2} value={editingId === e.id ? editForm.labRequest : e.labRequest || ""} onChange={(ev) => setEditForm({ ...editForm, labRequest: ev.target.value })} onFocus={() => setEditingId(e.id)} placeholder="Lab" /></div>
                      <div><label className="text-xs font-medium flex items-center gap-1"><Scan className="w-3 h-3" /> Scan Request</label><textarea className="w-full border rounded p-2 text-sm" rows={2} value={editingId === e.id ? editForm.scanRequest : e.scanRequest || ""} onChange={(ev) => setEditForm({ ...editForm, scanRequest: ev.target.value })} onFocus={() => setEditingId(e.id)} placeholder="Scan" /></div>
                      <div><label className="text-xs font-medium">Additional + DISC</label><textarea className="w-full border rounded p-2 text-sm" rows={2} value={editingId === e.id ? editForm.additionalService : e.additionalService || ""} onChange={(ev) => setEditForm({ ...editForm, additionalService: ev.target.value })} onFocus={() => setEditingId(e.id)} placeholder="Other services" /><input className="w-full border rounded p-2 text-sm mt-1" value={editingId === e.id ? editForm.disc : e.disc || ""} onChange={(ev) => setEditForm({ ...editForm, disc: ev.target.value })} onFocus={() => setEditingId(e.id)} placeholder="DISC note" /></div>
                    </div>
                    <div className="flex gap-2"><Button size="sm" onClick={() => handleSaveToReview(e)}><Save className="w-4 h-4 mr-1" /> Save to Review</Button><Button size="sm" variant="outline" onClick={() => setEditingId(null)}><X className="w-4 h-4 mr-1" /> Cancel</Button></div>
                  </div>
                )}
                {(e.stage === "review" || e.status === "review") && (<Button size="sm" variant="outline" onClick={() => handleEditFromReview(e)}><Edit3 className="w-4 h-4 mr-1" /> Edit/Modify in Review</Button>)}
                {(e.status === "completed" || e.status === "published" || e.stage === "completed") && (<div className="flex gap-2 pt-2 border-t items-center"><Button size="sm" onClick={() => handleResendToDoctor(e)}><Undo2 className="w-4 h-4 mr-1" /> Edit & Resend to Doctor</Button><span className="text-xs text-muted-foreground">Drops in exact Patient Profile with edited+disc</span></div>)}
                {e.invoiceId ? <Button size="sm" variant="secondary" disabled={paying === e.invoiceId} onClick={() => onPay(e.invoiceId)}><CreditCard className="w-4 h-4 mr-1" /> Pay {naira(e.amountKobo || 0)}</Button> : null}
              </div>
            ))}</CardContent></Card>
        ))
      )}
      {activeTab === "review" && (<Card><CardHeader><CardTitle>Waiting for Review List ({reviewList.length})</CardTitle></CardHeader><CardContent>{reviewList.length === 0 ? <p className="text-sm text-muted-foreground">No requests waiting.</p> : reviewList.map((ev: any) => (<div key={ev.id} className="border-b py-3 flex justify-between items-center gap-2"><div className="text-sm"><b>{ev.number || ev.id}</b> - {ev.chiefComplaint || "No complaint"} <span className="text-xs text-muted-foreground block">Drugs: {ev.drugs || "-"} | Lab: {ev.labRequest || "-"} | Scan: {ev.scanRequest || "-"} | DISC: {ev.disc || "-"}</span></div><Button size="sm" onClick={() => handleEditFromReview(ev)}><Edit3 className="w-4 h-4" /></Button></div>))}</CardContent></Card>)}
    </div>
  );
}
