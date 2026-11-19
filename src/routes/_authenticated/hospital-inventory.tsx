// @ts-nocheck
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Receipt, Search, RefreshCw, Building2, Check, Users, FileText, CreditCard, Printer, AlertTriangle, Lock } from "lucide-react";
export const Route = createFileRoute("/_authenticated/hospital-billing-bulk")({
  head: () => ({
    meta: [
      { title: "Hospital Billing — Bulk Billing — D-Coramed" },
      { name: "description", content: "Create bills in bulk for many patients at once from encounters, prescriptions, lab / scan orders and services." },
      { property: "og:title", content: "Hospital Billing — Bulk Billing — D-Coramed" },
      { property: "og:description", content: "Bulk billing for hospital encounters." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HospitalBillingBulk,
});
export const naira = (kobo: number) => `₦${(kobo / 100).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
function HospitalBillingBulk() {
  const ctx = useHospital();
  const { user } = useAuth();
  const hospitalId = ctx.hospital?.id ?? null;
  const hospitalName = ctx.hospital?.name ?? "D-CoRaMed Hospital";
  const isAdmin = ctx.jobRole === "hospital_admin" || ctx.isOwner;
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [q, setQ] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [rows, setRows] = useState<any[]>([]);
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});
  const [billDate, setBillDate] = useState(new Date().toISOString().slice(0, 10));
  const [discountPct, setDiscountPct] = useState("0");
  const [note, setNote] = useState("");
  const [createdBills, setCreatedBills] = useState<any[]>([]);
  const [showCreated, setShowCreated] = useState(false);
  const load = useCallback(async () => {
    if (!hospitalId) return;
    setLoading(true);
    try {
      const [{ data: enc }, { data: pats }, { data: rx }, { data: diag }] = await Promise.all([
        supabase.from("hospital_encounters").select("id,hospital_patient_id,diagnosis,stage,status,created_at,closed_at").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(300),
        supabase.from("hospital_patients").select("id,full_name,name,mrn,phone,phone_number,hmo_name,hmo,payment_type,gender,sex").eq("hospital_id", hospitalId).limit(500),
        supabase.from("hospital_prescriptions").select("id,hospital_patient_id,encounter_id,medication,drug_name,dosage,total_qty,price,status").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500),
        supabase.from("hospital_diagnostic_orders").select("id,hospital_patient_id,encounter_id,test_name,order_kind,price,status").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500),
      ]);
      const byPatient = new Map((pats || []).map((p: any) => [p.id, p]));
      const rxByEnc = new Map<string, any[]>();
      (rx || []).forEach((r: any) => { if (!rxByEnc.has(r.encounter_id)) rxByEnc.set(r.encounter_id, []); rxByEnc.get(r.encounter_id).push(r); });
      const diagByEnc = new Map<string, any[]>();
      (diag || []).forEach((d: any) => { if (!diagByEnc.has(d.encounter_id)) diagByEnc.set(d.encounter_id, []); diagByEnc.get(d.encounter_id).push(d); });
      const built = (enc || []).map((e: any) => {
        const patient = byPatient.get(e.hospital_patient_id) || {};
        const pres = rxByEnc.get(e.id) || [];
        const diags = diagByEnc.get(e.id) || [];
        const rxTotalKobo = pres.reduce((s: number, r: any) => s + Number(r.price || 0) * 100 * Number(r.total_qty || 1), 0);
        const diagTotalKobo = diags.reduce((s: number, d: any) => s + Number(d.price || 0) * 100, 0);
        const consultKobo = 500000;
        const subtotal = consultKobo + rxTotalKobo + diagTotalKobo;
        return { ...e, patient, patientName: patient.full_name || patient.name || "Unknown", mrn: patient.mrn || "", hmo: patient.hmo_name || patient.hmo || "Private", phone: patient.phone || patient.phone_number || "", pres, diags, rxTotalKobo, diagTotalKobo, consultKobo, subtotal, billed: e.stage === "billed" || e.status === "billed" };
      });
      setRows(built);
    } catch (e: any) {
      toast.error(e.message || "Could not load billing list");
    } finally {
      setLoading(false);
    }
  }, [hospitalId]);
  useEffect(() => { void load(); }, [load]);
  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return rows.filter((r: any) => {
      if (filterStatus === "unbilled" && r.billed) return false;
      if (filterStatus === "billed" && !r.billed) return false;
      if (!t) return true;
      return `${r.patientName} ${r.mrn} ${r.phone} ${r.hmo} ${r.diagnosis || ""}`.toLowerCase().includes(t);
    });
  }, [rows, q, filterStatus]);
  const selectedRows = useMemo(() => filtered.filter((r: any) => selectedIds[r.id]), [filtered, selectedIds]);
  const selectedCount = selectedRows.length;
  const selectedSubtotal = selectedRows.reduce((s: number, r: any) => s + Number(r.subtotal || 0), 0);
  const discountKobo = Math.round(selectedSubtotal * (Number(discountPct || 0) / 100));
  const selectedTotal = Math.max(0, selectedSubtotal - discountKobo);
  const toggleOne = (id: string) => setSelectedIds((p) => ({ ...p, [id]: !p[id] }));
  const selectAll = () => { const next: Record<string, boolean> = {}; filtered.forEach((r: any) => { next[r.id] = true; }); setSelectedIds(next); };
  const clearAll = () => setSelectedIds({});
  const createBulkBills = async () => {
    if (!hospitalId) return;
    if (!selectedRows.length) { toast.error("Tick at least one patient / encounter to bill"); return; }
    if (!isAdmin && ctx.jobRole !== "accountant" && ctx.jobRole !== "cashier") { toast.error("Only admin, accountant or cashier can create bulk bills"); return; }
    setSaving(true);
    try {
      const bills = selectedRows.map((r: any) => {
        const discShare = selectedSubtotal > 0 ? Math.round(discountKobo * (Number(r.subtotal || 0) / selectedSubtotal)) : 0;
        const total = Math.max(0, Number(r.subtotal || 0) - discShare);
        return { hospital_id: hospitalId, hospital_patient_id: r.hospital_patient_id, encounter_id: r.id, patient_name: r.patientName, mrn: r.mrn, hmo: r.hmo, bill_date: billDate, consultation_kobo: r.consultKobo, pharmacy_kobo: r.rxTotalKobo, diagnostics_kobo: r.diagTotalKobo, subtotal_kobo: r.subtotal, discount_kobo: discShare, total_kobo: total, amount_kobo: total, total_amount: total / 100, status: "unpaid", payment_status: "unpaid", note: note || "Bulk billing", created_by: user?.id ?? null };
      });
      let inserted: any[] = bills;
      try {
        const { data, error } = await supabase.from("hospital_billing").insert(bills as never).select("*");
        if (error) throw error;
        inserted = data || bills;
      } catch (e1: any) {
        try {
          const { data, error } = await supabase.from("hospital_invoices").insert(bills as never).select("*");
          if (error) throw error;
          inserted = data || bills;
        } catch (e2: any) {
          toast.error("Billing table not found. Ask admin to create hospital_billing in Supabase. Bills were calculated but not saved.");
          setSaving(false);
          return;
        }
      }
      try {
        for (const r of selectedRows) {
          await supabase.from("hospital_encounters").update({ stage: "billed", billing_status: "billed" } as never).eq("id", r.id);
        }
      } catch {}
      setCreatedBills(inserted);
      setShowCreated(true);
      setSelectedIds({});
      toast.success(`${inserted.length} bill(s) created — Total ${naira(selectedTotal)}`);
      await load();
    } catch (e: any) {
      toast.error(e.message || "Could not create bulk bills");
    } finally {
      setSaving(false);
    }
  };
  const printSummary = () => { try { window.print(); } catch {} };
  return (
    <HospitalPortalShell
      ctx={ctx}
      title="Bulk Billing"
      description="Create bills in bulk for many patients at once."
      allowed={["hospital_admin", "accountant", "cashier", "records_officer", "doctor", "nurse", "pharmacist"]}
    >
      <div className="space-y-6">
        <div className="bg-[#0056D2] text-white rounded-3xl p-6 shadow-sm border border-[#0056D2] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-blue-100 text-xs font-bold uppercase tracking-wider mb-1"><Building2 className="w-4 h-4" /> {hospitalName} • Billing</div>
            <h1 className="text-2xl font-black tracking-tight">Bulk Billing</h1>
            <p className="text-blue-50 text-xs mt-1">Tick encounters, review consultation + pharmacy + diagnostics, apply one discount, then create all bills at once. This page is /hospital-billing-bulk — it was 404 before because no file existed for this route.</p>
          </div>
          <Button onClick={load} variant="outline" className="bg-[#0056D2] hover:bg-[#0056D2] text-white border-blue-600 text-xs font-bold gap-2"><RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh</Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5"><p className="text-xs font-bold text-slate-500 uppercase">Encounters</p><p className="text-2xl font-black mt-1">{rows.length}</p></div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5"><p className="text-xs font-bold text-slate-500 uppercase">Selected</p><p className="text-2xl font-black mt-1">{selectedCount}</p></div>
          <div className="bg-white rounded-2xl border border-blue-200 p-5"><p className="text-xs font-bold text-slate-500 uppercase">Selected Subtotal</p><p className="text-2xl font-black mt-1">{naira(selectedSubtotal)}</p></div>
          <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-5"><p className="text-xs font-bold text-slate-500 uppercase">After Discount</p><p className="text-2xl font-black mt-1">{naira(selectedTotal)}</p><p className="text- text-slate-500">Discount {discountPct || 0}% = {naira(discountKobo)}</p></div>
        </div>
        <Card className="rounded-3xl border-2 border-blue-200 bg-blue-50/40">
          <CardContent className="p-5">
            <div className="grid gap-4 md:grid-cols-4 text-xs">
              <div className="space-y-1.5"><Label className="font-bold">Bill Date</Label><Input type="date" value={billDate} onChange={(e) => setBillDate(e.target.value)} className="bg-white" /></div>
              <div className="space-y-1.5"><Label className="font-bold">Bulk Discount (%) — applied to all selected</Label><Input inputMode="decimal" placeholder="0" value={discountPct} onChange={(e) => setDiscountPct(e.target.value)} className="bg-white font-mono" /></div>
              <div className="space-y-1.5 md:col-span-2"><Label className="font-bold">Note on bills (optional)</Label><Input placeholder="e.g. Bulk billing for today — morning shift" value={note} onChange={(e) => setNote(e.target.value)} className="bg-white" /></div>
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              <Button size="sm" variant="outline" onClick={selectAll} className="rounded-full font-bold">Select all on screen ({filtered.length})</Button>
              <Button size="sm" variant="outline" onClick={clearAll} className="rounded-full font-bold">Clear selection</Button>
              <Button size="sm" onClick={createBulkBills} disabled={saving || !selectedCount} className="rounded-full bg-[#0056D2] text-white font-black h-9 px-5 ml-auto"><Receipt className="w-4 h-4 mr-1" /> {saving ? "Creating..." : `Create ${selectedCount} Bill(s) — ${naira(selectedTotal)}`}</Button>
              <Button size="sm" variant="outline" onClick={printSummary} className="rounded-full font-bold"><Printer className="w-4 h-4 mr-1" /> Print</Button>
            </div>
            {!isAdmin && ctx.jobRole !== "accountant" && ctx.jobRole !== "cashier" && <p className="text- text-amber-700 font-bold flex gap-1 mt-3"><Lock className="w-3.5 h-3.5" /> Only admin / accountant / cashier can create bills. Others can view and select.</p>}
          </CardContent>
        </Card>
        {showCreated && createdBills.length > 0 && (
          <Card className="rounded-2xl border-emerald-300 bg-emerald-50">
            <CardContent className="p-5 text-xs text-emerald-900"><p className="font-black text-">✓ {createdBills.length} bill(s) created</p><p className="mt-1">Total: {naira(selectedTotal)} — bills are now in Billing / Cashier as Unpaid. Use the close button to hide this box.</p><Button size="sm" variant="outline" className="mt-2 rounded-full" onClick={() => setShowCreated(false)}>Hide</Button></CardContent>
          </Card>
        )}
        <Card className="rounded-2xl border-slate-200 shadow-sm">
          <CardHeader className="border-b border-slate-100 pb-3"><CardTitle className="text-sm font-extrabold flex items-center gap-2"><Users className="h-4 w-4 text-[#0056D2]" /> Encounters to Bill</CardTitle></CardHeader>
          <CardContent className="p-4 space-y-3">
            <div className="flex flex-wrap gap-2">
              <div className="relative flex-1 min-w-"><Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><Input placeholder="Search name, MRN, phone, HMO, diagnosis..." value={q} onChange={(e) => setQ(e.target.value)} className="pl-9 text-xs bg-white" /></div>
              <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold"><option value="all">All encounters</option><option value="unbilled">Unbilled only</option><option value="billed">Billed only</option></select>
            </div>
            {loading ? <p className="text-xs text-slate-500 p-6 text-center">Loading encounters...</p> : filtered.length === 0 ? <p className="text-xs text-slate-400 p-6 text-center">No encounters found. Try another search or filter.</p> : null}
            <div className="space-y-2">
              {filtered.map((r: any) => {
                const checked = Boolean(selectedIds[r.id]);
                return (
                  <div key={r.id} onClick={() => toggleOne(r.id)} className={`border rounded-2xl p-3 flex gap-3 cursor-pointer ${checked ? "border-[#0056D2] bg-blue-50/60" : "border-slate-200 bg-white"}`}>
                    <button type="button" className={`h-6 w-6 shrink-0 rounded-md border-2 grid place-items-center ${checked ? "bg-[#0056D2] border-[#0056D2] text-white" : "bg-white border-slate-300"}`} aria-label="Select encounter">{checked ? <Check className="w-4 h-4" /> : null}</button>
                    <div className="flex-1 min-w-0">
                      <p className="font-black text-sm text-slate-900 truncate">{r.patientName} <span className="font-normal text-slate-500 text-xs">• MRN {r.mrn || "—"} • {r.hmo}</span> {r.billed ? <Badge className="bg-emerald-600 text-white text- ml-1">BILLED</Badge> : <Badge variant="outline" className="text- ml-1">UNBILLED</Badge>}</p>
                      <p className="text- text-slate-500 truncate">{r.diagnosis || "No diagnosis"} • {r.created_at ? new Date(r.created_at).toLocaleDateString() : ""} • {r.phone || ""}</p>
                      <p className="text- text-slate-600 mt-1">Consultation {naira(r.consultKobo)} + Pharmacy {naira(r.rxTotalKobo)} ({r.pres.length} drug(s)) + Diagnostics {naira(r.diagTotalKobo)} ({r.diags.length} test(s))</p>
                    </div>
                    <div className="text-right shrink-0"><p className="font-black text-sm">{naira(r.subtotal)}</p><p className="text- text-slate-400">Subtotal</p></div>
                  </div>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
              <p className="text-xs text-slate-500"><span className="font-black text-slate-900">{selectedCount}</span> selected • Subtotal {naira(selectedSubtotal)} • Discount {naira(discountKobo)} • <span className="font-black text-slate-900">Total {naira(selectedTotal)}</span></p>
              <Button size="sm" onClick={createBulkBills} disabled={saving || !selectedCount} className="rounded-full bg-[#0056D2] text-white font-black ml-auto"><CreditCard className="w-4 h-4 mr-1" /> {saving ? "Creating..." : `Create ${selectedCount} Bill(s)`}</Button>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-amber-200 bg-amber-50/60">
          <CardContent className="flex gap-3 p-4 text-xs text-amber-900"><AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" /><p><span className="font-extrabold">Why you saw 404:</span> the last file I gave you was Hospital Inventory — its route is /hospital-inventory, not /hospital-billing-bulk. A 404 means no file exists for that URL. Paste THIS file as <span className="font-mono font-bold">src/routes/_authenticated/hospital-billing-bulk.tsx</span>, commit, rebuild, then open /hospital-billing-bulk again. If Supabase has no hospital_billing table yet, the page will still open — it will tell you to create that table, and the totals will still show.</p></CardContent>
        </Card>
      </div>
    </HospitalPortalShell>
  );
}
