import { useEffect, useMemo, useState } from "react";
import { FlaskConical, Loader2, Plus, Search, Send, Trash2, X } from "lucide-react";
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

type CatalogItem = { id: string; name: string; price: number; kind: "lab" | "radiology" };

/** Quick lab/scan request. The database routes private patients to payment and NHIS/HMO patients to vetting before the lab sees it. */
export function QuickLabRequest({ hospitalId, encounterId, userId, onSent }: { hospitalId: string | null; encounterId: string | null; userId: string | null; payer?: string | null; onSent?: () => void }) {
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<CatalogItem[]>([]);
  const [notes, setNotes] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!hospitalId) return;
    void supabase.from("hospital_catalog_items").select("id, custom_name, price, category, master_medical_items(name)")
      .eq("hospital_id", hospitalId).in("category", ["LAB", "IMAGING"]).eq("is_active", true)
      .then(({ data }) => setCatalog(((data ?? []) as any[]).flatMap((i) => {
        const name = i.custom_name ?? i.master_medical_items?.name;
        return name ? [{ id: i.id, name, price: Number(i.price) || 0, kind: i.category === "IMAGING" ? "radiology" : "lab" }] : [];
      })));
  }, [hospitalId]);

  useEffect(() => { setPicked([]); setNotes(""); }, [encounterId]);

  const matches = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s.length < 2 ? [] : catalog.filter((c) => c.name.toLowerCase().includes(s) && !picked.some((p) => p.id === c.id)).slice(0, 8);
  }, [q, catalog, picked]);
  const total = picked.reduce((s, p) => s + p.price, 0);

  const send = async () => {
    if (!hospitalId || !encounterId || !userId) return toast.error("Select a patient first");
    if (!picked.length) return toast.error("Add at least one test");
    setSending(true);
    const rows = (["lab", "radiology"] as const).flatMap((kind) => {
      const items = picked.filter((p) => p.kind === kind);
      return items.length ? [{
        hospital_id: hospitalId, encounter_id: encounterId, ordered_by: userId, order_kind: kind,
        tests: items.map((i) => i.name), clinical_notes: notes.trim() || null,
        price_kobo: Math.round(items.reduce((s, i) => s + i.price, 0) * 100),
      }] : [];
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
      <div className="relative mt-3">
        <Search className="absolute left-2 top-2 h-4 w-4 text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)} disabled={!encounterId} placeholder={encounterId ? "Search lab or scan" : "Select a patient first"}
          className="w-full rounded-md border border-border bg-background py-1.5 pl-8 pr-2 text-sm" />
        {matches.length > 0 && (
          <div className="absolute z-20 mt-1 w-full rounded-md border border-border bg-popover shadow-lg">
            {matches.map((m) => (
              <button key={m.id} onClick={() => { setPicked([...picked, m]); setQ(""); }} className="flex w-full items-center justify-between px-2 py-1.5 text-left text-xs hover:bg-muted">
                <span><Plus className="mr-1 inline h-3 w-3" />{m.name} <span className="text-muted-foreground">({m.kind === "lab" ? "Lab" : "Scan"})</span></span>
                <b>₦{m.price.toLocaleString()}</b>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="mt-3 overflow-hidden rounded-lg border border-border">
        <table className="w-full text-xs">
          <thead className="bg-muted/60 text-left"><tr><th className="p-2">Test</th><th className="p-2">Dept</th><th className="p-2 text-right">Price</th><th className="p-2" /></tr></thead>
          <tbody>
            {picked.length === 0 && <tr><td colSpan={4} className="p-3 text-center text-muted-foreground">No tests added</td></tr>}
            {picked.map((p) => (
              <tr key={p.id} className="border-t border-border">
                <td className="p-2 font-medium">{p.name}</td><td className="p-2">{p.kind === "lab" ? "Laboratory" : "Radiology"}</td>
                <td className="p-2 text-right">₦{p.price.toLocaleString()}</td>
                <td className="p-2 text-right"><button onClick={() => setPicked(picked.filter((x) => x.id !== p.id))} aria-label={`Remove ${p.name}`}><Trash2 className="h-3.5 w-3.5" /></button></td>
              </tr>
            ))}
          </tbody>
          {picked.length > 0 && <tfoot><tr className="border-t border-border bg-muted/40 font-semibold"><td className="p-2" colSpan={2}>Total</td><td className="p-2 text-right">₦{total.toLocaleString()}</td><td /></tr></tfoot>}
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
