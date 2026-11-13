import { useEffect, useMemo, useState } from "react";
import { FlaskConical, Loader2, Pill, Plus, Search, Send, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useIcdSearch } from "@/hooks/use-icd-search";

const db = supabase as any;
type Dx = { code: string; title: string };

/** WHO ICD-10 diagnosis list saved on the visit's clinical note. */
export function DoctorDiagnosisPanel({ hospitalId, encounterId, userId }: { hospitalId: string | null; encounterId: string | null; userId: string | null }) {
  const { results, loading, search } = useIcdSearch();
  const [term, setTerm] = useState("");
  const [list, setList] = useState<Dx[]>([]);
  const [noteId, setNoteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setList([]); setNoteId(null);
    if (!hospitalId || !encounterId) return;
    void db.from("hospital_clinical_notes").select("id, diagnoses").eq("hospital_id", hospitalId).eq("encounter_id", encounterId)
      .order("created_at", { ascending: false }).limit(1).maybeSingle()
      .then(({ data }: any) => {
        setNoteId(data?.id ?? null);
        setList(Array.isArray(data?.diagnoses) ? data.diagnoses.filter((d: any) => d?.code) : []);
      });
  }, [hospitalId, encounterId]);

  useEffect(() => {
    const t = setTimeout(() => { if (term.trim().length >= 3) void search(term); }, 300);
    return () => clearTimeout(t);
  }, [term, search]);

  const save = async (next: Dx[]) => {
    if (!hospitalId || !encounterId || !userId) return toast.error("Select a patient first");
    setSaving(true);
    const diagnosis = next.map((d) => `${d.code} ${d.title}`).join("; ") || null;
    const res = noteId
      ? await db.from("hospital_clinical_notes").update({ diagnoses: next, diagnosis }).eq("id", noteId).select("id").single()
      : await db.from("hospital_clinical_notes").insert({ hospital_id: hospitalId, encounter_id: encounterId, author_user_id: userId, diagnoses: next, diagnosis }).select("id").single();
    setSaving(false);
    if (res.error) return toast.error(res.error.message);
    setNoteId(res.data.id); setList(next);
  };

  const add = (d: Dx) => {
    if (list.some((x) => x.code === d.code)) return toast.info("Already added");
    setTerm(""); void save([...list, d]).then(() => toast.success(`${d.code} added`));
  };

  return (
    <div id="doctor-diagnosis" className="mt-4 border-t border-border pt-3">
      <p className="mb-2 text-sm font-semibold uppercase tracking-wide">Diagnosis · WHO ICD-10</p>
      <div className="relative">
        <Search className="absolute left-2 top-2 h-4 w-4 text-muted-foreground" />
        <input value={term} onChange={(e) => setTerm(e.target.value)} disabled={!encounterId} placeholder={encounterId ? "Type 3+ letters, e.g. malaria" : "Select a patient first"}
          className="w-full rounded-md border border-border bg-background py-1.5 pl-8 pr-2 text-sm" />
        {term.trim().length >= 3 && (
          <div className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-md border border-border bg-popover shadow-lg">
            {loading && <p className="p-2 text-xs text-muted-foreground">Searching…</p>}
            {!loading && results.length === 0 && <p className="p-2 text-xs text-muted-foreground">No ICD-10 match</p>}
            {results.map((r) => (
              <button key={r.code} onClick={() => add(r)} className="flex w-full gap-2 px-2 py-1.5 text-left text-xs hover:bg-muted">
                <b className="shrink-0 text-primary">{r.code}</b><span>{r.title}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="mt-2 space-y-1">
        {list.length === 0 && <p className="text-xs text-muted-foreground">No diagnosis recorded for this visit.</p>}
        {list.map((d, i) => (
          <div key={d.code} className="flex items-center gap-2 rounded-md border border-border bg-background/70 px-2 py-1 text-xs">
            <span className="rounded bg-primary px-1.5 py-0.5 font-bold text-primary-foreground">{d.code}</span>
            <span className="flex-1">{d.title}{i === 0 && <span className="ml-1 text-muted-foreground">(primary)</span>}</span>
            <button disabled={saving} onClick={() => void save(list.filter((x) => x.code !== d.code))} aria-label={`Remove ${d.code}`}><X className="h-3.5 w-3.5" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

type CatalogItem = { id: string; name: string; price: number; kind: "lab" | "radiology" | "drug"; source: "tariff" | "catalog"; hmo?: string | null };

const normalizeHmo = (v: string | null | undefined) => (v ?? "").trim().toUpperCase().replace(/\s+/g, " ");
const isPrivatePayer = (payerType: string | null | undefined, hmo: string | null) => {
  const p = (payerType ?? "").trim().toLowerCase();
  return !hmo || p === "private" || p === "cash" || p === "self" || p === "out_of_pocket" || p === "out-of-pocket";
};

function usePatientHmo(encounterId: string | null, payer?: string | null) {
  const [patientHmo, setPatientHmo] = useState<string | null>(null);
  const [payerType, setPayerType] = useState<string | null>(null);
  useEffect(() => {
    setPatientHmo(null); setPayerType(null);
    if (!encounterId) return;
    if (payer) { setPatientHmo(payer); setPayerType(payer.toLowerCase() === "private" ? "private" : "hmo"); return; }
    void (async () => {
      const { data: enc } = await db.from("hospital_encounters").select("hospital_patient_id, payer_type").eq("id", encounterId).maybeSingle();
      if (!enc?.hospital_patient_id) { if (enc?.payer_type) setPayerType(enc.payer_type); return; }
      setPayerType(enc?.payer_type ?? null);
      const { data: pat } = await db.from("hospital_patients").select("payer_type, hmo_name, hmo_provider, hmo_label, hmo_company").eq("id", enc.hospital_patient_id).maybeSingle();
      if (!pat) return;
      if (pat.payer_type) setPayerType(pat.payer_type);
      setPatientHmo(pat.hmo_name || pat.hmo_label || pat.hmo_provider || pat.hmo_company || null);
    })();
  }, [encounterId, payer]);
  return { patientHmo, payerType };
}

async function loadTariffItems(hospitalId: string, hmoName: string, payerType: string | null, categories: string[]): Promise<CatalogItem[]> {
  const { data } = await db.from("hmo_tariffs").select("id, hmo, code, name, category, price").eq("hospital_id", hospitalId).eq("hmo", hmoName).in("category", categories);
  let rows = data ?? [];
  if (!rows.length) {
    const { data: all } = await db.from("hmo_tariffs").select("id, hmo, code, name, category, price").eq("hospital_id", hospitalId).in("category", categories);
    const want = normalizeHmo(hmoName);
    rows = (all ?? []).filter((r: any) => normalizeHmo(r.hmo) === want || normalizeHmo(r.hmo).includes(want) || want.includes(normalizeHmo(r.hmo)));
  }
  if (!rows.length && (payerType ?? "").toLowerCase().includes("nhis")) {
    const { data: nhis } = await db.from("hmo_tariffs").select("id, hmo, code, name, category, price").eq("hospital_id", hospitalId).eq("hmo", "NHIS").in("category", categories);
    rows = nhis ?? [];
  }
  return rows.map((r: any) => ({
    id: String(r.id), name: r.name, price: Number(r.price) || 0,
    kind: String(r.category).toUpperCase() === "RADIOLOGY" ? "radiology" : String(r.category).toUpperCase() === "DRUGS" ? "drug" : "lab",
    source: "tariff" as const, hmo: r.hmo,
  }));
}

/** Quick lab/scan request. DOCTOR SEES NO PRICES. Uses ONLY hmo_tariffs for HMO/NHIS. */
export function QuickLabRequest({ hospitalId, encounterId, userId, payer, onSent }: { hospitalId: string | null; encounterId: string | null; userId: string | null; payer?: string | null; onSent?: () => void }) {
  const { patientHmo, payerType } = usePatientHmo(encounterId, payer);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<CatalogItem[]>([]);
  const [notes, setNotes] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingCatalog, setLoadingCatalog] = useState(false);

  useEffect(() => {
    if (!hospitalId || !encounterId) { setCatalog([]); return; }
    setLoadingCatalog(true);
    void (async () => {
      if (isPrivatePayer(payerType, patientHmo)) {
        const { data } = await supabase.from("hospital_catalog_items").select("id, custom_name, price, category, master_medical_items(name)").eq("hospital_id", hospitalId).in("category", ["LAB", "IMAGING"]).eq("is_active", true);
        setCatalog(((data ?? []) as any[]).flatMap((i) => {
          const name = i.custom_name ?? i.master_medical_items?.name;
          return name ? [{ id: i.id, name, price: Number(i.price) || 0, kind: i.category === "IMAGING" ? "radiology" : "lab", source: "catalog" as const }] : [];
        }));
      } else {
        setCatalog(await loadTariffItems(hospitalId, (patientHmo ?? "").trim(), payerType, ["LABORATORY", "RADIOLOGY"]));
      }
      setLoadingCatalog(false);
    })();
  }, [hospitalId, encounterId, patientHmo, payerType]);

  useEffect(() => { setPicked([]); setNotes(""); }, [encounterId]);
  const matches = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s.length < 2 ? [] : catalog.filter((c) => c.name.toLowerCase().includes(s) && !picked.some((p) => p.id === c.id)).slice(0, 8);
  }, [q, catalog, picked]);

  const send = async () => {
    if (!hospitalId || !encounterId || !userId) return toast.error("Select a patient first");
    if (!picked.length) return toast.error("Add at least one test");
    setSending(true);
    const rows = (["lab", "radiology"] as const).flatMap((kind) => {
      const items = picked.filter((p) => p.kind === kind);
      return items.length ? [{ hospital_id: hospitalId, encounter_id: encounterId, ordered_by: userId, order_kind: kind, tests: items.map((i) => i.name), clinical_notes: notes.trim() || null, price_kobo: Math.round(items.reduce((s, i) => s + i.price, 0) * 100) }] : [];
    });
    const { data, error } = await db.from("hospital_diagnostic_orders").insert(rows).select("release_status");
    setSending(false);
    if (error) return toast.error(error.message);
    const vetting = (data ?? []).some((r: any) => r.release_status === "awaiting_vetting");
    toast.success(vetting ? "Request sent to NHIS/HMO for vetting before the lab" : "Request sent to the cashier for payment before the lab");
    setPicked([]); setNotes(""); onSent?.();
  };

  return (
    <section id="quick-lab" className="rounded-2xl border border-border bg-card/80 p-5 shadow-sm">
      <h3 className="flex items-center gap-3 text-lg font-semibold uppercase tracking-wide"><FlaskConical className="h-6 w-6" />Quick Lab Request</h3>
      <p className="mt-1 text-xs text-muted-foreground">{patientHmo ? <>Showing only <b className="text-foreground">{patientHmo}</b> labs & scans.</> : (payerType ? <>Showing hospital price list.</> : <>Select a patient to load their tariff.</>)}</p>
      <div className="relative mt-3">
        <Search className="absolute left-2 top-2 h-4 w-4 text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)} disabled={!encounterId} placeholder={encounterId ? "Search lab or scan" : "Select a patient first"} className="w-full rounded-md border border-border bg-background py-1.5 pl-8 pr-2 text-sm" />
        {matches.length > 0 && (
          <div className="absolute z-20 mt-1 w-full rounded-md border border-border bg-popover shadow-lg">
            {matches.map((m) => (
              <button key={m.id} onClick={() => { setPicked([...picked, m]); setQ(""); }} className="flex w-full px-2 py-1.5 text-left text-xs hover:bg-muted">
                <span><Plus className="mr-1 inline h-3 w-3" />{m.name} <span className="text-muted-foreground">({m.kind === "lab" ? "Lab" : "Scan"})</span></span>
              </button>
            ))}
          </div>
        )}
      </div>
      {loadingCatalog && <p className="mt-2 text-xs text-muted-foreground">Loading {patientHmo ?? "hospital"} tariff…</p>}
      {!loadingCatalog && encounterId && catalog.length === 0 && patientHmo && (
        <p className="mt-2 rounded-md bg-amber-50 p-2 text-xs text-amber-800">No LABORATORY / RADIOLOGY tariff found for <b>{patientHmo}</b> in <b>hmo_tariffs</b>. Add it in Tariffs → {patientHmo} → LABORATORY / RADIOLOGY.</p>
      )}
      <div className="mt-3 overflow-hidden rounded-lg border border-border">
        <table className="w-full text-xs">
          <thead className="bg-muted/60 text-left"><tr><th className="p-2">Test</th><th className="p-2">Dept</th><th className="p-2" /></tr></thead>
          <tbody>
            {picked.length === 0 && <tr><td colSpan={3} className="p-3 text-center text-muted-foreground">No tests added</td></tr>}
            {picked.map((p) => (
              <tr key={p.id} className="border-t border-border">
                <td className="p-2 font-medium">{p.name}</td><td className="p-2">{p.kind === "lab" ? "Laboratory" : "Radiology"}</td>
                <td className="p-2 text-right"><button onClick={() => setPicked(picked.filter((x) => x.id !== p.id))} aria-label={`Remove ${p.name}`}><Trash2 className="h-3.5 w-3.5" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Clinical notes for the lab (optional)" className="mt-2 w-full rounded-md border border-border bg-background px-2 py-1.5 text-sm" />
      <button disabled={sending || !picked.length} onClick={() => void send()} className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-2 font-semibold text-primary-foreground hover:bg-primary-bright disabled:opacity-50">
        {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}Send Request
      </button>
      <p className="mt-2 text-[11px] text-muted-foreground">Private patients go to the cashier first; NHIS/HMO patients go to vetting. The lab only sees it after that.</p>
    </section>
  );
}

/** Drug / Prescription request. DOCTOR SEES NO PRICES. Uses ONLY hmo_tariffs DRUGS for HMO/NHIS. No seeded drugs. */
export function QuickDrugRequest({ hospitalId, encounterId, userId, payer, onSent }: { hospitalId: string | null; encounterId: string | null; userId: string | null; payer?: string | null; onSent?: () => void }) {
  const { patientHmo, payerType } = usePatientHmo(encounterId, payer);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<CatalogItem[]>([]);
  const [notes, setNotes] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingCatalog, setLoadingCatalog] = useState(false);

  useEffect(() => {
    if (!hospitalId || !encounterId) { setCatalog([]); return; }
    setLoadingCatalog(true);
    void (async () => {
      if (isPrivatePayer(payerType, patientHmo)) {
        const { data } = await supabase.from("hospital_catalog_items").select("id, custom_name, price, category, master_medical_items(name)").eq("hospital_id", hospitalId).eq("category", "DRUGS").eq("is_active", true);
        setCatalog(((data ?? []) as any[]).flatMap((i) => {
          const name = i.custom_name ?? i.master_medical_items?.name;
          return name ? [{ id: i.id, name, price: Number(i.price) || 0, kind: "drug" as const, source: "catalog" as const }] : [];
        }));
      } else {
        setCatalog(await loadTariffItems(hospitalId, (patientHmo ?? "").trim(), payerType, ["DRUGS"]));
      }
      setLoadingCatalog(false);
    })();
  }, [hospitalId, encounterId, patientHmo, payerType]);

  useEffect(() => { setPicked([]); setNotes(""); }, [encounterId]);
  const matches = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s.length < 2 ? [] : catalog.filter((c) => c.name.toLowerCase().includes(s) && !picked.some((p) => p.id === c.id)).slice(0, 8);
  }, [q, catalog, picked]);

  const send = async () => {
    if (!hospitalId || !encounterId || !userId) return toast.error("Select a patient first");
    if (!picked.length) return toast.error("Add at least one drug");
    setSending(true);
    const { error } = await db.from("hospital_prescriptions").insert({
      hospital_id: hospitalId, encounter_id: encounterId, ordered_by: userId,
      drugs: picked.map((d) => ({ name: d.name, price_kobo: Math.round(d.price * 100) })),
      clinical_notes: notes.trim() || null,
    });
    setSending(false);
    if (error) return toast.error(error.message);
    toast.success("Prescription sent");
    setPicked([]); setNotes(""); onSent?.();
  };

  return (
    <section id="quick-drug" className="rounded-2xl border border-border bg-card/80 p-5 shadow-sm">
      <h3 className="flex items-center gap-3 text-lg font-semibold uppercase tracking-wide"><Pill className="h-6 w-6" />Quick Drug Request</h3>
      <p className="mt-1 text-xs text-muted-foreground">{patientHmo ? <>Showing only <b className="text-foreground">{patientHmo}</b> drugs from tariff.</> : (payerType ? <>Showing hospital drug list.</> : <>Select a patient to load their drug tariff.</>)}</p>
      <div className="relative mt-3">
        <Search className="absolute left-2 top-2 h-4 w-4 text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)} disabled={!encounterId} placeholder={encounterId ? "Search drug" : "Select a patient first"} className="w-full rounded-md border border-border bg-background py-1.5 pl-8 pr-2 text-sm" />
        {matches.length > 0 && (
          <div className="absolute z-20 mt-1 w-full rounded-md border border-border bg-popover shadow-lg">
            {matches.map((m) => (
              <button key={m.id} onClick={() => { setPicked([...picked, m]); setQ(""); }} className="flex w-full px-2 py-1.5 text-left text-xs hover:bg-muted"><Plus className="mr-1 inline h-3 w-3" />{m.name}</button>
            ))}
          </div>
        )}
      </div>
      {loadingCatalog && <p className="mt-2 text-xs text-muted-foreground">Loading {patientHmo ?? "hospital"} drug tariff…</p>}
      {!loadingCatalog && encounterId && catalog.length === 0 && patientHmo && (
        <p className="mt-2 rounded-md bg-amber-50 p-2 text-xs text-amber-800">No DRUGS tariff found for <b>{patientHmo}</b> in <b>hmo_tariffs</b>. Add it in Tariffs → {patientHmo} → DRUGS.</p>
      )}
      <div className="mt-3 overflow-hidden rounded-lg border border-border">
        <table className="w-full text-xs">
          <thead className="bg-muted/60 text-left"><tr><th className="p-2">Drug</th><th className="p-2" /></tr></thead>
          <tbody>
            {picked.length === 0 && <tr><td colSpan={2} className="p-3 text-center text-muted-foreground">No drugs added</td></tr>}
            {picked.map((p) => (
              <tr key={p.id} className="border-t border-border">
                <td className="p-2 font-medium">{p.name}</td>
                <td className="p-2 text-right"><button onClick={() => setPicked(picked.filter((x) => x.id !== p.id))} aria-label={`Remove ${p.name}`}><Trash2 className="h-3.5 w-3.5" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Clinical notes for pharmacy (optional)" className="mt-2 w-full rounded-md border border-border bg-background px-2 py-1.5 text-sm" />
      <button disabled={sending || !picked.length} onClick={() => void send()} className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-2 font-semibold text-primary-foreground hover:bg-primary-bright disabled:opacity-50">
        {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}Send Prescription
      </button>
    </section>
  );
}

/** ONE component to use in Doctor Page - shows Labs/Scans + Drugs together. Use this instead of QuickLabRequest alone. */
export function DoctorQuickOrders({ hospitalId, encounterId, userId, payer, onSent }: { hospitalId: string | null; encounterId: string | null; userId: string | null; payer?: string | null; onSent?: () => void }) {
  return (
    <div className="space-y-4">
      <QuickLabRequest hospitalId={hospitalId} encounterId={encounterId} userId={userId} payer={payer} onSent={onSent} />
      <QuickDrugRequest hospitalId={hospitalId} encounterId={encounterId} userId={userId} payer={payer} onSent={onSent} />
    </div>
  );
}
