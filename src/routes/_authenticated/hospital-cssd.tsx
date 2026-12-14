// @ts-nocheck
// hospital-cssd.tsx - CSSD (Central Sterile Services Department) - FULL MODULE
// Repo path: src/routes/_authenticated/hospital-cssd.tsx
// WHAT IT DOES: full sterile workflow for the dcoramed team - department requests,
// used-instrument returns, washing / packing / sterilization cycles, sterile pack
// stock with expiry, issue to departments, recalls, and the sets catalog.
// Tables (see hospital-cssd.sql): hospital_cssd_sets, hospital_cssd_requests,
// hospital_cssd_cycles, hospital_cssd_packs, hospital_cssd_returns.
// Routing: guard + sidebar are wired in _authenticated.tsx / app-sidebar.tsx (CSSD files).
// No backend changes needed beyond running hospital-cssd.sql once.
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Activity, AlertTriangle, ArrowLeft, BadgeCheck, Boxes, CheckCircle2, ClipboardList,
  Droplets, Flame, Package, PackageCheck, PackageX, Plus, RefreshCw, Search, ShieldCheck,
  Snowflake, Sparkles, Stethoscope, Thermometer, Timer, Trash2, Truck, WashingMachine, XCircle,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-cssd")({
  head: () => ({
    meta: [
      { title: "CSSD Sterile Services — D-Coramed" },
      { name: "description", content: "Central Sterile Services Department: requests, sterilization cycles, sterile pack stock, issue, recalls and sets catalog." },
      { property: "og:title", content: "CSSD Sterile Services — D-Coramed" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HospitalCssd,
});

type Any = Record<string, any>;

const DEPARTMENTS = ["Theatre / OT", "Labour Ward", "Maternity Ward", "Male Ward", "Female Ward", "Children Ward", "ICU", "Emergency / A&E", "OPD", "Dental", "Eye Clinic", "Physiotherapy", "CSSD"];
const METHODS = ["Steam Autoclave 121°C", "Steam Autoclave 134°C", "Dry Heat", "Chemical / Cold Sterilization", "Plasma / Gas"];
const MACHINES = ["Autoclave 1", "Autoclave 2", "Dry Heat Oven", "Plasma Sterilizer"];
const PRIORITIES = ["Routine", "Urgent", "Emergency"];
const CONDITIONS = ["Good", "Soiled", "Damaged", "Incomplete"];

const REQUEST_FLOW: Record<string, { next: string; label: string }> = {
  requested: { next: "received", label: "Mark Received" },
  received: { next: "washing", label: "Start Washing" },
  washing: { next: "packing", label: "Send to Packing" },
  packing: { next: "sterilizing", label: "Send to Sterilization" },
  sterilizing: { next: "ready", label: "Mark Ready" },
  ready: { next: "issued", label: "Mark Issued" },
};
const RETURN_FLOW: Record<string, { next: string; label: string }> = {
  received: { next: "washing", label: "Start Washing" },
  washing: { next: "reprocessed", label: "Mark Reprocessed" },
};

const DEFAULT_SETS = [
  { set_code: "CSSD-SURG-01", set_name: "Major Surgical Set", department: "Theatre / OT", sterilization_method: "Steam Autoclave 134°C", shelf_life_days: 30, contents: ["Scalpel handle", "Artery forceps x4", "Tissue forceps x2", "Needle holder", "Scissors (Mayo + Metzenbaum)", "Sponge forceps", "Towel clips x4", "Kidney tray", "Gallipot"] },
  { set_code: "CSSD-DEL-01", set_name: "Delivery Set", department: "Labour Ward", sterilization_method: "Steam Autoclave 121°C", shelf_life_days: 30, contents: ["Cord scissors", "Cord clamp", "Artery forceps x2", "Episiotomy scissors", "Needle holder", "Sponge forceps", "Kidney tray", "Sterile drapes x2"] },
  { set_code: "CSSD-DRESS-01", set_name: "Dressing Set", department: "Male Ward", sterilization_method: "Steam Autoclave 121°C", shelf_life_days: 30, contents: ["Dressing forceps x2", "Scissors", "Gallipot", "Kidney tray", "Gauze pack", "Cotton wool pack"] },
  { set_code: "CSSD-SUT-01", set_name: "Suture / Minor Surgery Set", department: "Emergency / A&E", sterilization_method: "Steam Autoclave 134°C", shelf_life_days: 30, contents: ["Needle holder", "Toothed forceps", "Non-toothed forceps", "Scissors", "Sponge forceps", "Towel clips x2", "Kidney tray"] },
  { set_code: "CSSD-DENT-01", set_name: "Dental Examination Set", department: "Dental", sterilization_method: "Steam Autoclave 134°C", shelf_life_days: 30, contents: ["Mouth mirror", "Probe", "Tweezers", "Excavator", "Kidney tray", "Cotton roll pack"] },
  { set_code: "CSSD-CATH-01", set_name: "Catheterization Set", department: "ICU", sterilization_method: "Steam Autoclave 121°C", shelf_life_days: 30, contents: ["Sterile drapes", "Sponge forceps", "Gallipot", "Kidney tray", "Cotton balls pack", "Forceps"] },
  { set_code: "CSSD-WOUND-01", set_name: "Wound Care Pack", department: "OPD", sterilization_method: "Steam Autoclave 121°C", shelf_life_days: 30, contents: ["Dressing forceps", "Scissors", "Gauze pack", "Cotton wool", "Kidney tray", "Adhesive tape"] },
  { set_code: "CSSD-EYE-01", set_name: "Eye Examination Set", department: "Eye Clinic", sterilization_method: "Steam Autoclave 121°C", shelf_life_days: 30, contents: ["Lid retractor", "Forceps x2", "Scissors", "Kidney tray", "Gauze pack"] },
];

function fmtDay(iso?: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" });
}
function fmtTime(iso?: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-NG", { day: "2-digit", month: "short" }) + " " + d.toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" });
}
function daysLeft(expiry?: string | null) {
  if (!expiry) return null;
  const d = new Date(expiry).getTime();
  if (Number.isNaN(d)) return null;
  return Math.ceil((d - Date.now()) / 86400000);
}
function todayKey() { return new Date().toISOString().slice(0, 10); }
function randCode(prefix: string) {
  return prefix + "-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
}
function contentsOf(row: Any): string[] {
  if (Array.isArray(row.contents)) return row.contents.map((x: any) => String(x));
  if (typeof row.contents === "string" && row.contents.trim()) {
    try { const p = JSON.parse(row.contents); if (Array.isArray(p)) return p.map((x: any) => String(x)); } catch {}
    return row.contents.split("\n").map((s: string) => s.trim()).filter(Boolean);
  }
  return [];
}
function itemsOf(row: Any): Any[] {
  if (Array.isArray(row.items)) return row.items;
  if (typeof row.items === "string" && row.items.trim()) { try { const p = JSON.parse(row.items); if (Array.isArray(p)) return p; } catch {} }
  return [];
}
function itemsLabel(row: Any) {
  const items = itemsOf(row);
  const parts = items.map((i: Any) => (i.set_name || i.name || "Set") + " × " + (i.qty || 1));
  if (row.custom_items) parts.push(String(row.custom_items));
  return parts.length ? parts.join(" · ") : "—";
}

const BADGE: Record<string, string> = {
  requested: "bg-blue-600 text-white", received: "bg-indigo-600 text-white", washing: "bg-cyan-600 text-white",
  packing: "bg-violet-600 text-white", sterilizing: "bg-amber-500 text-white", ready: "bg-emerald-600 text-white",
  issued: "bg-teal-600 text-white", cancelled: "bg-slate-400 text-white", running: "bg-amber-500 text-white",
  passed: "bg-emerald-600 text-white", failed: "bg-red-600 text-white", in_stock: "bg-emerald-600 text-white",
  expired: "bg-rose-600 text-white", recalled: "bg-red-600 text-white", used: "bg-slate-500 text-white",
  in_reprocessing: "bg-orange-500 text-white", reprocessed: "bg-emerald-600 text-white",
  Routine: "bg-slate-200 text-slate-700", Urgent: "bg-amber-200 text-amber-900", Emergency: "bg-red-600 text-white",
  Good: "bg-emerald-100 text-emerald-800", Soiled: "bg-amber-100 text-amber-800", Damaged: "bg-red-100 text-red-800", Incomplete: "bg-orange-100 text-orange-800",
};
function StatusBadge({ value }: { value?: string | null }) {
  const v = String(value || "—");
  return <span className={"inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-black " + (BADGE[v] || "bg-slate-200 text-slate-700")}>{v}</span>;
}

function HospitalCssd() {
  const { user, profile } = useAuth();
  const hosp: any = useHospital();
  const hospitalId: string | null = hosp?.hospital?.id ?? null;
  const hospitalName: string = hosp?.hospital?.name || "Hospital";
  const operatorName: string = (profile as any)?.full_name || (user as any)?.email || "CSSD Officer";

  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("overview");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [sets, setSets] = useState<Any[]>([]);
  const [requests, setRequests] = useState<Any[]>([]);
  const [cycles, setCycles] = useState<Any[]>([]);
  const [packs, setPacks] = useState<Any[]>([]);
  const [returnsList, setReturnsList] = useState<Any[]>([]);

  // ---- forms ----
  const [showReqForm, setShowReqForm] = useState(false);
  const [reqDept, setReqDept] = useState("Theatre / OT");
  const [reqBy, setReqBy] = useState(operatorName);
  const [reqPriority, setReqPriority] = useState("Routine");
  const [reqPatient, setReqPatient] = useState("");
  const [reqCustom, setReqCustom] = useState("");
  const [reqNotes, setReqNotes] = useState("");
  const [reqItems, setReqItems] = useState<Any[]>([{ set_id: "", set_name: "", qty: 1 }]);
  const [savingReq, setSavingReq] = useState(false);

  const [showCycleForm, setShowCycleForm] = useState(false);
  const [cycMachine, setCycMachine] = useState("Autoclave 1");
  const [cycMethod, setCycMethod] = useState("Steam Autoclave 121°C");
  const [cycTemp, setCycTemp] = useState("121");
  const [cycPressure, setCycPressure] = useState("15");
  const [cycDuration, setCycDuration] = useState("30");
  const [cycOperator, setCycOperator] = useState(operatorName);
  const [cycItems, setCycItems] = useState<Any[]>([{ set_id: "", set_name: "", qty: 1 }]);
  const [savingCycle, setSavingCycle] = useState(false);

  const [showSetForm, setShowSetForm] = useState(false);
  const [setName, setSetName] = useState("");
  const [setCode, setSetCode] = useState("");
  const [setDept, setSetDept] = useState("Theatre / OT");
  const [setMethod, setSetMethod] = useState("Steam Autoclave 121°C");
  const [setShelf, setSetShelf] = useState("30");
  const [setContents, setSetContents] = useState("");
  const [savingSet, setSavingSet] = useState(false);
  const [seedingSets, setSeedingSets] = useState(false);

  const [showReturnForm, setShowReturnForm] = useState(false);
  const [retDept, setRetDept] = useState("Theatre / OT");
  const [retBy, setRetBy] = useState("");
  const [retItems, setRetItems] = useState("");
  const [retQty, setRetQty] = useState("1");
  const [retCondition, setRetCondition] = useState("Soiled");
  const [retNotes, setRetNotes] = useState("");
  const [savingReturn, setSavingReturn] = useState(false);

  // ---- dialogs ----
  const [issuePack, setIssuePack] = useState<Any | null>(null);
  const [issueDept, setIssueDept] = useState("Theatre / OT");
  const [issueTo, setIssueTo] = useState("");
  const [issuing, setIssuing] = useState(false);
  const [completeCycle, setCompleteCycle] = useState<Any | null>(null);
  const [chemResult, setChemResult] = useState("Pass");
  const [bioResult, setBioResult] = useState("Pass");
  const [failReason, setFailReason] = useState("");
  const [completing, setCompleting] = useState(false);

  const loadAll = async () => {
    if (!hospitalId) { setLoading(false); return; }
    setLoading(true);
    try {
      const [s, r, c, p, rt] = await Promise.all([
        supabase.from("hospital_cssd_sets").select("*").eq("hospital_id", hospitalId).order("set_name", { ascending: true }),
        supabase.from("hospital_cssd_requests").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500),
        supabase.from("hospital_cssd_cycles").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(200),
        supabase.from("hospital_cssd_packs").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500),
        supabase.from("hospital_cssd_returns").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(500),
      ]);
      if (s.error) throw s.error;
      setSets(s.data || []);
      setRequests(r.data || []);
      setCycles(c.data || []);
      setPacks(p.data || []);
      setReturnsList(rt.data || []);
    } catch (e: any) {
      toast.error(e?.message || "Could not load CSSD records. Run hospital-cssd.sql first.");
    } finally { setLoading(false); }
  };
  useEffect(() => { void loadAll(); }, [hospitalId]);

  // ---- derived ----
  const q = search.trim().toLowerCase();
  const matchQ = (hay: string) => !q || hay.toLowerCase().includes(q);
  const byStatus = (rows: Any[], field = "status") => statusFilter === "all" ? rows : rows.filter((r) => String(r[field] || "") === statusFilter);

  const requestsToday = useMemo(() => requests.filter((r) => String(r.created_at || "").slice(0, 10) === todayKey()).length, [requests]);
  const washingCount = useMemo(() => requests.filter((r) => r.status === "washing").length + returnsList.filter((r) => r.status === "washing").length, [requests, returnsList]);
  const sterilizingCount = useMemo(() => cycles.filter((c) => c.status === "running").length, [cycles]);
  const readyPacks = useMemo(() => packs.filter((p) => p.status === "in_stock"), [packs]);
  const expiringSoon = useMemo(() => readyPacks.filter((p) => { const d = daysLeft(p.expiry_at); return d !== null && d >= 0 && d <= 7; }), [readyPacks]);
  const expiredPacks = useMemo(() => packs.filter((p) => p.status === "in_stock" && (daysLeft(p.expiry_at) ?? 999) < 0), [packs]);
  const failedCycles = useMemo(() => cycles.filter((c) => c.status === "failed"), [cycles]);
  const urgentOpen = useMemo(() => requests.filter((r) => (r.priority === "Urgent" || r.priority === "Emergency") && !["issued", "cancelled"].includes(String(r.status || ""))), [requests]);
  const pipeline = useMemo(() => {
    const stages = ["requested", "received", "washing", "packing", "sterilizing", "ready", "issued"];
    return stages.map((s) => ({ stage: s, count: requests.filter((r) => r.status === s).length }));
  }, [requests]);
  const fRequests = useMemo(() => byStatus(requests.filter((r) => matchQ([r.request_no, r.department, r.requested_by_name, r.patient_name, itemsLabel(r)].join(" ")))), [requests, q, statusFilter]);
  const fCycles = useMemo(() => byStatus(cycles.filter((c) => matchQ([c.cycle_no, c.machine, c.method, c.operator_name].join(" ")))), [cycles, q, statusFilter]);
  const fPacks = useMemo(() => byStatus(packs.filter((p) => matchQ([p.pack_code, p.set_name, p.cycle_no, p.issued_to_department, p.issued_to_name].join(" ")))), [packs, q, statusFilter]);
  const fSets = useMemo(() => sets.filter((s) => matchQ([s.set_code, s.set_name, s.department, s.sterilization_method].join(" "))), [sets, q]);
  const fReturns = useMemo(() => byStatus(returnsList.filter((r) => matchQ([r.department, r.returned_by_name, r.items_description, r.condition].join(" ")))), [returnsList, q, statusFilter]);


  // ---- SETS ----
  const seedDefaultSets = async () => {
    if (!hospitalId) return;
    setSeedingSets(true);
    try {
      const rows = DEFAULT_SETS.map((s) => ({ hospital_id: hospitalId, set_code: s.set_code, set_name: s.set_name, department: s.department, description: "Standard " + s.set_name, contents: s.contents, sterilization_method: s.sterilization_method, shelf_life_days: s.shelf_life_days, is_active: true, created_by: operatorName }));
      const { error } = await supabase.from("hospital_cssd_sets").upsert(rows, { onConflict: "hospital_id,set_code" });
      if (error) throw error;
      toast.success("Default sets loaded.");
      await loadAll();
    } catch (e: any) { toast.error(e?.message || "Could not load default sets."); }
    finally { setSeedingSets(false); }
  };
  const createSet = async () => {
    if (!hospitalId) return;
    if (!setName.trim()) { toast.error("Enter the set name."); return; }
    setSavingSet(true);
    try {
      const code = (setCode.trim() || "CSSD-" + setName.trim().toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-+|-+$/g, "")).slice(0, 40);
      const contents = setContents.split("\n").map((s) => s.trim()).filter(Boolean);
      const { error } = await supabase.from("hospital_cssd_sets").insert({ hospital_id: hospitalId, set_code: code, set_name: setName.trim(), department: setDept, description: "", contents, sterilization_method: setMethod, shelf_life_days: Number(setShelf) || 30, is_active: true, created_by: operatorName });
      if (error) throw error;
      toast.success(setName.trim() + " added to the catalog.");
      setSetName(""); setSetCode(""); setSetContents(""); setSetShelf("30"); setShowSetForm(false);
      await loadAll();
    } catch (e: any) { toast.error(e?.message || "Could not save set."); }
    finally { setSavingSet(false); }
  };
  const toggleSetActive = async (row: Any) => {
    try {
      const { error } = await supabase.from("hospital_cssd_sets").update({ is_active: !row.is_active }).eq("id", row.id);
      if (error) throw error;
      toast.success(row.set_name + (row.is_active ? " deactivated." : " activated."));
      await loadAll();
    } catch (e: any) { toast.error(e?.message || "Could not update set."); }
  };

  // ---- REQUESTS ----
  const createRequest = async () => {
    if (!hospitalId) return;
    const items = reqItems.filter((i) => i.set_id).map((i) => ({ set_id: i.set_id, set_name: i.set_name, qty: Number(i.qty) || 1 }));
    if (!items.length && !reqCustom.trim()) { toast.error("Pick at least one set or describe the items needed."); return; }
    setSavingReq(true);
    try {
      const { error } = await supabase.from("hospital_cssd_requests").insert({
        hospital_id: hospitalId, request_no: randCode("REQ"), department: reqDept, requested_by: reqBy.trim() || operatorName,
        requested_by_name: reqBy.trim() || operatorName, priority: reqPriority, patient_name: reqPatient.trim() || null,
        items, custom_items: reqCustom.trim() || null, notes: reqNotes.trim() || null, status: "requested", created_by: operatorName,
      });
      if (error) throw error;
      toast.success("Request sent to CSSD.");
      setReqItems([{ set_id: "", set_name: "", qty: 1 }]); setReqCustom(""); setReqNotes(""); setReqPatient(""); setShowReqForm(false);
      setTab("requests"); await loadAll();
    } catch (e: any) { toast.error(e?.message || "Could not save request."); }
    finally { setSavingReq(false); }
  };
  const advanceRequest = async (row: Any) => {
    const step = REQUEST_FLOW[String(row.status || "")];
    if (!step) return;
    try {
      const patch: Any = { status: step.next };
      if (step.next === "received") patch.received_at = new Date().toISOString();
      if (step.next === "issued") patch.issued_at = new Date().toISOString();
      const { error } = await supabase.from("hospital_cssd_requests").update(patch).eq("id", row.id);
      if (error) throw error;
      toast.success("Request " + row.request_no + " → " + step.next);
      await loadAll();
    } catch (e: any) { toast.error(e?.message || "Could not update request."); }
  };
  const cancelRequest = async (row: Any) => {
    try {
      const { error } = await supabase.from("hospital_cssd_requests").update({ status: "cancelled" }).eq("id", row.id);
      if (error) throw error;
      toast.success("Request cancelled.");
      await loadAll();
    } catch (e: any) { toast.error(e?.message || "Could not cancel request."); }
  };

  // ---- CYCLES ----
  const startCycle = async () => {
    if (!hospitalId) return;
    const items = cycItems.filter((i) => i.set_id).map((i) => ({ set_id: i.set_id, set_name: i.set_name, qty: Number(i.qty) || 1 }));
    if (!items.length) { toast.error("Pick at least one set to sterilize."); return; }
    setSavingCycle(true);
    try {
      const total = items.reduce((n, i) => n + (i.qty || 0), 0);
      const { error } = await supabase.from("hospital_cssd_cycles").insert({
        hospital_id: hospitalId, cycle_no: "CYC-" + todayKey().replace(/-/g, "") + "-" + String(cycles.length + 1).padStart(3, "0"),
        machine: cycMachine, method: cycMethod, temperature_c: Number(cycTemp) || null, pressure_kpa: Number(cycPressure) || null,
        duration_min: Number(cycDuration) || null, operator_name: cycOperator.trim() || operatorName,
        started_at: new Date().toISOString(), status: "running", packs_count: total, created_by: operatorName,
        // pack manifest saved on the cycle so completion knows exactly what to create
        failure_reason: JSON.stringify(items),
      });
      if (error) throw error;
      toast.success("Sterilization cycle started.");
      setCycItems([{ set_id: "", set_name: "", qty: 1 }]); setShowCycleForm(false);
      setTab("cycles"); await loadAll();
    } catch (e: any) { toast.error(e?.message || "Could not start cycle."); }
    finally { setSavingCycle(false); }
  };
  const cycleManifest = (row: Any): Any[] => {
    // manifest is stored in failure_reason while the cycle runs (plain text column, no schema change)
    try { const p = JSON.parse(String(row.failure_reason || "")); if (Array.isArray(p)) return p; } catch {}
    return [];
  };
  const completeCycleNow = async () => {
    const row = completeCycle;
    if (!row) return;
    setCompleting(true);
    try {
      const passed = chemResult === "Pass" && bioResult === "Pass";
      const now = new Date().toISOString();
      const { error } = await supabase.from("hospital_cssd_cycles").update({
        completed_at: now, chemical_indicator: chemResult, biological_indicator: bioResult,
        status: passed ? "passed" : "failed", failure_reason: passed ? null : (failReason.trim() || "Indicator failed - reprocess all packs"),
      }).eq("id", row.id);
      if (error) throw error;
      const manifest = cycleManifest(row);
      if (manifest.length) {
        const packRows: Any[] = [];
        for (const item of manifest) {
          const setRow = sets.find((s) => s.id === item.set_id);
          const shelf = Number(setRow?.shelf_life_days || 30);
          for (let k = 0; k < (Number(item.qty) || 1); k++) {
            const sterilized = new Date(now);
            const expiry = new Date(sterilized.getTime() + shelf * 86400000);
            packRows.push({
              hospital_id: hospitalId, pack_code: randCode("PK"), set_id: item.set_id || null,
              set_name: item.set_name || setRow?.set_name || "Set", cycle_id: row.id, cycle_no: row.cycle_no,
              packed_by: row.operator_name || operatorName, sterilized_at: now, expiry_at: passed ? expiry.toISOString() : null,
              status: passed ? "in_stock" : "in_reprocessing", notes: passed ? "" : "Cycle failed - reprocess",
              created_by: operatorName,
            });
          }
        }
        if (packRows.length) {
          const { error: pErr } = await supabase.from("hospital_cssd_packs").insert(packRows);
          if (pErr) throw pErr;
        }
      }
      toast.success(passed ? "Cycle PASSED - packs are now in stock." : "Cycle FAILED - packs sent to reprocessing.");
      setCompleteCycle(null); setFailReason("");
      await loadAll();
    } catch (e: any) { toast.error(e?.message || "Could not complete cycle."); }
    finally { setCompleting(false); }
  };

  // ---- PACKS ----
  const issuePackNow = async () => {
    const row = issuePack;
    if (!row) return;
    setIssuing(true);
    try {
      const { error } = await supabase.from("hospital_cssd_packs").update({ status: "issued", issued_to_department: issueDept, issued_to_name: issueTo.trim() || operatorName, issued_at: new Date().toISOString() }).eq("id", row.id);
      if (error) throw error;
      toast.success(row.pack_code + " issued to " + issueDept + ".");
      setIssuePack(null); setIssueTo("");
      await loadAll();
    } catch (e: any) { toast.error(e?.message || "Could not issue pack."); }
    finally { setIssuing(false); }
  };
  const setPackStatus = async (row: Any, status: string, note = "") => {
    try {
      const { error } = await supabase.from("hospital_cssd_packs").update({ status, notes: note || row.notes || "" }).eq("id", row.id);
      if (error) throw error;
      toast.success(row.pack_code + " → " + status);
      await loadAll();
    } catch (e: any) { toast.error(e?.message || "Could not update pack."); }
  };

  // ---- RETURNS ----
  const logReturn = async () => {
    if (!hospitalId) return;
    if (!retItems.trim()) { toast.error("Describe the returned instruments."); return; }
    setSavingReturn(true);
    try {
      const { error } = await supabase.from("hospital_cssd_returns").insert({
        hospital_id: hospitalId, department: retDept, returned_by_name: retBy.trim() || "Department",
        items_description: retItems.trim(), quantity: Number(retQty) || 1, condition: retCondition,
        notes: retNotes.trim() || null, status: "received", received_at: new Date().toISOString(), created_by: operatorName,
      });
      if (error) throw error;
      toast.success("Used instruments received from " + retDept + ".");
      setRetItems(""); setRetQty("1"); setRetNotes(""); setRetBy(""); setShowReturnForm(false);
      setTab("returns"); await loadAll();
    } catch (e: any) { toast.error(e?.message || "Could not log return."); }
    finally { setSavingReturn(false); }
  };
  const advanceReturn = async (row: Any) => {
    const step = RETURN_FLOW[String(row.status || "")];
    if (!step) return;
    try {
      const { error } = await supabase.from("hospital_cssd_returns").update({ status: step.next }).eq("id", row.id);
      if (error) throw error;
      toast.success("Return → " + step.next);
      await loadAll();
    } catch (e: any) { toast.error(e?.message || "Could not update return."); }
  };

  const setRowPicker = (items: Any[], idx: number, setId: string) => {
    const found = sets.find((s) => s.id === setId);
    const next = items.map((it, i) => i === idx ? { ...it, set_id: setId, set_name: found?.set_name || "" } : it);
    return next;
  };

  if (!hospitalId) {
    return <div className="p-6"><h1 className="text-2xl font-black">CSSD Sterile</h1><p className="mt-2 text-slate-500">No hospital selected. Open this page from a hospital account.</p></div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-violet-50 to-rose-50 p-3 sm:p-5">
      {/* ===== HEADER ===== */}
      <div className="rounded-3xl bg-gradient-to-r from-violet-700 via-fuchsia-600 to-rose-500 p-5 sm:p-6 text-white shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-white/80">Central Sterile Services Department</p>
            <h1 className="mt-1 text-3xl sm:text-4xl font-black flex items-center gap-3"><Snowflake className="h-9 w-9" /> CSSD Sterile</h1>
            <p className="mt-1 text-sm text-white/85">{hospitalName} · Wash · Pack · Sterilize · Issue · Track</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => void loadAll()} disabled={loading} className="rounded-full bg-white text-violet-700 hover:bg-violet-100 font-black"><RefreshCw className="mr-1 h-4 w-4" /> {loading ? "Loading…" : "Refresh"}</Button>
            <Button onClick={() => { setShowReqForm(true); setTab("requests"); }} className="rounded-full bg-emerald-400 text-emerald-950 hover:bg-emerald-300 font-black"><Plus className="mr-1 h-4 w-4" /> New Request</Button>
            <Button onClick={() => { setShowCycleForm(true); setTab("cycles"); }} className="rounded-full bg-amber-300 text-amber-950 hover:bg-amber-200 font-black"><Flame className="mr-1 h-4 w-4" /> Start Cycle</Button>
          </div>
        </div>
        {/* ===== STAT CARDS ===== */}
        <div className="mt-5 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
          {[
            { label: "Requests Today", value: requestsToday, cls: "bg-blue-500" },
            { label: "In Washing", value: washingCount, cls: "bg-cyan-500" },
            { label: "Cycles Running", value: sterilizingCount, cls: "bg-amber-500" },
            { label: "Ready Packs", value: readyPacks.length, cls: "bg-emerald-500" },
            { label: "Expiring ≤ 7 Days", value: expiringSoon.length, cls: "bg-orange-500" },
            { label: "Failed Cycles", value: failedCycles.length, cls: "bg-red-500" },
          ].map((c) => (
            <div key={c.label} className={"rounded-2xl p-3 text-white shadow " + c.cls}>
              <p className="text-[11px] font-black uppercase tracking-wide text-white/85">{c.label}</p>
              <p className="mt-1 text-3xl font-black">{c.value}</p>
            </div>
          ))}
        </div>
        {/* ===== ALERTS ===== */}
        {(expiredPacks.length > 0 || expiringSoon.length > 0 || urgentOpen.length > 0 || failedCycles.length > 0) && (
          <div className="mt-4 flex flex-wrap gap-2">
            {expiredPacks.length > 0 && <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-rose-700">⚠ {expiredPacks.length} pack(s) EXPIRED — do not issue</span>}
            {expiringSoon.length > 0 && <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-orange-700">⏰ {expiringSoon.length} pack(s) expire within 7 days</span>}
            {urgentOpen.length > 0 && <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-red-700">🚨 {urgentOpen.length} urgent / emergency request(s) open</span>}
            {failedCycles.length > 0 && <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-red-700">❌ {failedCycles.length} failed cycle(s) — packs in reprocessing</span>}
          </div>
        )}
      </div>

      {/* ===== SEARCH + STATUS FILTER ===== */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search pack code, set, department, request no…" className="pl-10 h-11 rounded-full bg-white" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-11 rounded-full border bg-white px-3 text-sm font-bold">
          <option value="all">All statuses</option>
          {["requested", "received", "washing", "packing", "sterilizing", "ready", "issued", "running", "passed", "failed", "in_stock", "expired", "recalled", "used", "in_reprocessing", "reprocessed", "cancelled"].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <Badge className="bg-violet-600 text-white rounded-full px-3 py-1.5">Operator: {operatorName}</Badge>
      </div>

      <Tabs value={tab} onValueChange={setTab} className="mt-4">
        <TabsList className="flex flex-wrap h-auto gap-1 rounded-2xl bg-white p-1.5 shadow">
          <TabsTrigger value="overview" className="rounded-full data-[state=active]:bg-violet-600 data-[state=active]:text-white font-black"><Activity className="mr-1 h-4 w-4" /> Overview</TabsTrigger>
          <TabsTrigger value="requests" className="rounded-full data-[state=active]:bg-pink-600 data-[state=active]:text-white font-black"><ClipboardList className="mr-1 h-4 w-4" /> Requests ({requests.length})</TabsTrigger>
          <TabsTrigger value="cycles" className="rounded-full data-[state=active]:bg-amber-500 data-[state=active]:text-white font-black"><Flame className="mr-1 h-4 w-4" /> Sterilization ({cycles.length})</TabsTrigger>
          <TabsTrigger value="packs" className="rounded-full data-[state=active]:bg-emerald-600 data-[state=active]:text-white font-black"><Package className="mr-1 h-4 w-4" /> Packs &amp; Stock ({packs.length})</TabsTrigger>
          <TabsTrigger value="sets" className="rounded-full data-[state=active]:bg-cyan-600 data-[state=active]:text-white font-black"><Boxes className="mr-1 h-4 w-4" /> Sets Catalog ({sets.length})</TabsTrigger>
          <TabsTrigger value="returns" className="rounded-full data-[state=active]:bg-slate-600 data-[state=active]:text-white font-black"><Truck className="mr-1 h-4 w-4" /> Returns ({returnsList.length})</TabsTrigger>
        </TabsList>

        {/* ================= OVERVIEW ================= */}
        <TabsContent value="overview" className="mt-4 space-y-4">
          <div className="rounded-3xl bg-white p-5 shadow">
            <h2 className="text-lg font-black text-violet-700 flex items-center gap-2"><Activity className="h-5 w-5" /> Live Pipeline — where every request sits now</h2>
            <div className="mt-4 grid grid-cols-2 md:grid-cols-7 gap-2">
              {pipeline.map((p, i) => (
                <div key={p.stage} className="rounded-2xl border-2 border-violet-100 bg-violet-50 p-3 text-center">
                  <p className="text-[11px] font-black uppercase text-violet-600">{i + 1}. {p.stage}</p>
                  <p className="mt-1 text-3xl font-black text-slate-800">{p.count}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              <div className="rounded-2xl bg-gradient-to-br from-rose-500 to-pink-500 p-4 text-white"><p className="text-xs font-black uppercase">How CSSD works</p><p className="mt-1 text-sm leading-relaxed">Department requests a set → used instruments come back → wash → inspect &amp; pack → sterilize in the autoclave → pass indicators → pack sits in stock → issue to the department.</p></div>
              <div className="rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 p-4 text-white"><p className="text-xs font-black uppercase">Never issue a failed pack</p><p className="mt-1 text-sm leading-relaxed">If chemical OR biological indicator fails, the whole cycle fails. Packs go to reprocessing — they never enter stock.</p></div>
              <div className="rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 p-4 text-white"><p className="text-xs font-black uppercase">Expiry is automatic</p><p className="mt-1 text-sm leading-relaxed">Every pack expires after its set shelf-life (default 30 days). Expired packs are flagged red and must not be issued.</p></div>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-3xl bg-white p-5 shadow">
              <h3 className="font-black text-pink-600">Latest Requests</h3>
              <div className="mt-3 space-y-2">
                {requests.slice(0, 5).map((r) => (
                  <div key={r.id} className="flex items-center justify-between gap-2 rounded-xl bg-pink-50 px-3 py-2">
                    <div className="min-w-0"><p className="text-sm font-black truncate">{r.request_no} · {r.department}</p><p className="text-xs text-slate-500 truncate">{itemsLabel(r)}</p></div>
                    <StatusBadge value={r.status} />
                  </div>
                ))}
                {!requests.length && <p className="text-sm text-slate-500">No requests yet — create the first one above.</p>}
              </div>
            </div>
            <div className="rounded-3xl bg-white p-5 shadow">
              <h3 className="font-black text-emerald-600">Ready Packs — issue in one tap</h3>
              <div className="mt-3 space-y-2">
                {readyPacks.slice(0, 5).map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-2 rounded-xl bg-emerald-50 px-3 py-2">
                    <div className="min-w-0"><p className="text-sm font-black truncate">{p.pack_code} · {p.set_name}</p><p className="text-xs text-slate-500">Expires {fmtDay(p.expiry_at)}{(daysLeft(p.expiry_at) ?? 999) <= 7 ? " · ⚠ expiring soon" : ""}</p></div>
                    <Button size="sm" className="rounded-full bg-emerald-600 font-black" onClick={() => { setIssuePack(p); setIssueDept("Theatre / OT"); }}>Issue</Button>
                  </div>
                ))}
                {!readyPacks.length && <p className="text-sm text-slate-500">No packs in stock. Run a sterilization cycle to create packs.</p>}
              </div>
            </div>
          </div>
        </TabsContent>

        {/* ================= REQUESTS ================= */}
        <TabsContent value="requests" className="mt-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setShowReqForm((v) => !v)} className="rounded-full bg-pink-600 font-black"><Plus className="mr-1 h-4 w-4" /> {showReqForm ? "Hide Form" : "New Request"}</Button>
            <span className="self-center text-xs font-bold text-slate-500">Departments request sterile sets here. CSSD moves each request: Received → Washing → Packing → Sterilization → Ready → Issued.</span>
          </div>
          {showReqForm && (
            <div className="rounded-3xl bg-gradient-to-br from-pink-50 to-rose-50 border-2 border-pink-200 p-5 shadow">
              <h3 className="font-black text-pink-700">New Sterile Request</h3>
              <div className="mt-3 grid gap-3 md:grid-cols-3">
                <div><Label>Department</Label><select value={reqDept} onChange={(e) => setReqDept(e.target.value)} className="mt-1 h-10 w-full rounded-lg border bg-white px-2 text-sm font-bold">{DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}</select></div>
                <div><Label>Requested by</Label><Input value={reqBy} onChange={(e) => setReqBy(e.target.value)} className="mt-1 bg-white" placeholder="Name of requester" /></div>
                <div><Label>Priority</Label><select value={reqPriority} onChange={(e) => setReqPriority(e.target.value)} className="mt-1 h-10 w-full rounded-lg border bg-white px-2 text-sm font-bold">{PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}</select></div>
                <div><Label>Patient (optional)</Label><Input value={reqPatient} onChange={(e) => setReqPatient(e.target.value)} className="mt-1 bg-white" placeholder="Patient name / theatre list" /></div>
                <div className="md:col-span-2"><Label>Notes</Label><Input value={reqNotes} onChange={(e) => setReqNotes(e.target.value)} className="mt-1 bg-white" placeholder="e.g. Needed before 10am theatre list" /></div>
              </div>
              <div className="mt-4">
                <Label>Sets needed</Label>
                <div className="mt-1 space-y-2">
                  {reqItems.map((it, idx) => (
                    <div key={idx} className="flex gap-2">
                      <select value={it.set_id} onChange={(e) => setReqItems(setRowPicker(reqItems, idx, e.target.value))} className="h-10 flex-1 rounded-lg border bg-white px-2 text-sm font-bold">
                        <option value="">— Pick a set —</option>
                        {sets.filter((s) => s.is_active).map((s) => <option key={s.id} value={s.id}>{s.set_name} ({s.set_code})</option>)}
                      </select>
                      <Input type="number" min={1} value={it.qty} onChange={(e) => setReqItems(reqItems.map((x, i) => i === idx ? { ...x, qty: e.target.value } : x))} className="w-20 bg-white" />
                      <Button variant="outline" size="sm" className="rounded-full" onClick={() => setReqItems(reqItems.filter((_, i) => i !== idx))}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  ))}
                </div>
                <Button variant="outline" size="sm" className="mt-2 rounded-full font-black" onClick={() => setReqItems([...reqItems, { set_id: "", set_name: "", qty: 1 }])}><Plus className="mr-1 h-4 w-4" /> Add another set</Button>
              </div>
              <div className="mt-3"><Label>Other items (free text)</Label><Textarea value={reqCustom} onChange={(e) => setReqCustom(e.target.value)} className="mt-1 bg-white" placeholder="e.g. 2 extra kidney trays, 1 instrument tray" /></div>
              <Button onClick={() => void createRequest()} disabled={savingReq} className="mt-4 rounded-full bg-pink-600 font-black">{savingReq ? "Sending…" : "Send Request to CSSD"}</Button>
            </div>
          )}
          <div className="rounded-3xl bg-white p-4 shadow overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>Request</TableHead><TableHead>Department</TableHead><TableHead>Items</TableHead><TableHead>Priority</TableHead><TableHead>Status</TableHead><TableHead>Created</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
              <TableBody>
                {fRequests.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-black">{r.request_no}<div className="text-[11px] font-normal text-slate-500">{r.requested_by_name || ""}{r.patient_name ? " · " + r.patient_name : ""}</div></TableCell>
                    <TableCell>{r.department}</TableCell>
                    <TableCell className="max-w-[260px] text-xs">{itemsLabel(r)}</TableCell>
                    <TableCell><StatusBadge value={r.priority} /></TableCell>
                    <TableCell><StatusBadge value={r.status} /></TableCell>
                    <TableCell className="text-xs">{fmtTime(r.created_at)}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {REQUEST_FLOW[String(r.status || "")] && <Button size="sm" className="rounded-full bg-pink-600 font-black" onClick={() => void advanceRequest(r)}>{REQUEST_FLOW[String(r.status)].label}</Button>}
                        {!["issued", "cancelled"].includes(String(r.status || "")) && <Button size="sm" variant="outline" className="rounded-full" onClick={() => void cancelRequest(r)}>Cancel</Button>}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {!fRequests.length && <TableRow><TableCell colSpan={7} className="py-8 text-center text-slate-500">No requests match. Create one with “New Request”.</TableCell></TableRow>}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* ================= STERILIZATION ================= */}
        <TabsContent value="cycles" className="mt-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setShowCycleForm((v) => !v)} className="rounded-full bg-amber-500 font-black text-amber-950"><Flame className="mr-1 h-4 w-4" /> {showCycleForm ? "Hide Form" : "Start Sterilization Cycle"}</Button>
            <span className="self-center text-xs font-bold text-slate-500">Complete a cycle with chemical + biological indicators. Both must PASS or the packs go to reprocessing.</span>
          </div>
          {showCycleForm && (
            <div className="rounded-3xl bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200 p-5 shadow">
              <h3 className="font-black text-amber-700">Start Sterilization Cycle</h3>
              <div className="mt-3 grid gap-3 md:grid-cols-3">
                <div><Label>Machine</Label><select value={cycMachine} onChange={(e) => setCycMachine(e.target.value)} className="mt-1 h-10 w-full rounded-lg border bg-white px-2 text-sm font-bold">{MACHINES.map((m) => <option key={m} value={m}>{m}</option>)}</select></div>
                <div><Label>Method</Label><select value={cycMethod} onChange={(e) => setCycMethod(e.target.value)} className="mt-1 h-10 w-full rounded-lg border bg-white px-2 text-sm font-bold">{METHODS.map((m) => <option key={m} value={m}>{m}</option>)}</select></div>
                <div><Label>Operator</Label><Input value={cycOperator} onChange={(e) => setCycOperator(e.target.value)} className="mt-1 bg-white" /></div>
                <div><Label>Temperature (°C)</Label><Input type="number" value={cycTemp} onChange={(e) => setCycTemp(e.target.value)} className="mt-1 bg-white" /></div>
                <div><Label>Pressure (kPa)</Label><Input type="number" value={cycPressure} onChange={(e) => setCycPressure(e.target.value)} className="mt-1 bg-white" /></div>
                <div><Label>Duration (minutes)</Label><Input type="number" value={cycDuration} onChange={(e) => setCycDuration(e.target.value)} className="mt-1 bg-white" /></div>
              </div>
              <div className="mt-4">
                <Label>Sets inside this cycle</Label>
                <div className="mt-1 space-y-2">
                  {cycItems.map((it, idx) => (
                    <div key={idx} className="flex gap-2">
                      <select value={it.set_id} onChange={(e) => setCycItems(setRowPicker(cycItems, idx, e.target.value))} className="h-10 flex-1 rounded-lg border bg-white px-2 text-sm font-bold">
                        <option value="">— Pick a set —</option>
                        {sets.filter((s) => s.is_active).map((s) => <option key={s.id} value={s.id}>{s.set_name} ({s.set_code})</option>)}
                      </select>
                      <Input type="number" min={1} value={it.qty} onChange={(e) => setCycItems(cycItems.map((x, i) => i === idx ? { ...x, qty: e.target.value } : x))} className="w-20 bg-white" />
                      <Button variant="outline" size="sm" className="rounded-full" onClick={() => setCycItems(cycItems.filter((_, i) => i !== idx))}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  ))}
                </div>
                <Button variant="outline" size="sm" className="mt-2 rounded-full font-black" onClick={() => setCycItems([...cycItems, { set_id: "", set_name: "", qty: 1 }])}><Plus className="mr-1 h-4 w-4" /> Add another set</Button>
              </div>
              <Button onClick={() => void startCycle()} disabled={savingCycle} className="mt-4 rounded-full bg-amber-500 font-black text-amber-950">{savingCycle ? "Starting…" : "Start Cycle"}</Button>
            </div>
          )}
          <div className="rounded-3xl bg-white p-4 shadow overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>Cycle</TableHead><TableHead>Machine / Method</TableHead><TableHead>Temp · Pressure · Time</TableHead><TableHead>Packs</TableHead><TableHead>Indicators</TableHead><TableHead>Status</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
              <TableBody>
                {fCycles.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-black">{c.cycle_no}<div className="text-[11px] font-normal text-slate-500">{c.operator_name || ""} · {fmtTime(c.started_at)}</div></TableCell>
                    <TableCell>{c.machine}<div className="text-[11px] text-slate-500">{c.method}</div></TableCell>
                    <TableCell className="text-xs">{c.temperature_c ?? "—"}°C · {c.pressure_kpa ?? "—"} kPa · {c.duration_min ?? "—"} min</TableCell>
                    <TableCell className="text-xs">{c.packs_count || 0} pack(s){cycleManifest(c).length > 0 && c.status === "running" ? <div className="text-slate-500">{cycleManifest(c).map((m: Any) => (m.set_name || "Set") + " × " + (m.qty || 1)).join(", ")}</div> : null}</TableCell>
                    <TableCell className="text-xs">Chem: {c.chemical_indicator || "—"} · Bio: {c.biological_indicator || "—"}{c.status === "failed" && c.failure_reason ? <div className="text-red-600 font-bold">{c.failure_reason}</div> : null}</TableCell>
                    <TableCell><StatusBadge value={c.status} /></TableCell>
                    <TableCell>{c.status === "running" && <Button size="sm" className="rounded-full bg-amber-500 font-black text-amber-950" onClick={() => { setCompleteCycle(c); setChemResult("Pass"); setBioResult("Pass"); setFailReason(""); }}><CheckCircle2 className="mr-1 h-4 w-4" /> Complete</Button>}</TableCell>
                  </TableRow>
                ))}
                {!fCycles.length && <TableRow><TableCell colSpan={7} className="py-8 text-center text-slate-500">No cycles yet. Start the first one above.</TableCell></TableRow>}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* ================= PACKS ================= */}
        <TabsContent value="packs" className="mt-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            <span className="self-center text-xs font-bold text-slate-500">Packs are created automatically when a cycle PASSES. Issue only in-stock packs. Expired packs are red — never issue them.</span>
          </div>
          <div className="rounded-3xl bg-white p-4 shadow overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>Pack Code</TableHead><TableHead>Set</TableHead><TableHead>Cycle</TableHead><TableHead>Sterilized</TableHead><TableHead>Expiry</TableHead><TableHead>Status</TableHead><TableHead>Issued To</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
              <TableBody>
                {fPacks.map((p) => {
                  const d = daysLeft(p.expiry_at);
                  return (
                    <TableRow key={p.id} className={p.status === "in_stock" && d !== null && d < 0 ? "bg-rose-50" : p.status === "in_stock" && d !== null && d <= 7 ? "bg-amber-50" : ""}>
                      <TableCell className="font-black">{p.pack_code}</TableCell>
                      <TableCell>{p.set_name}</TableCell>
                      <TableCell className="text-xs">{p.cycle_no || "—"}</TableCell>
                      <TableCell className="text-xs">{fmtDay(p.sterilized_at)}</TableCell>
                      <TableCell className="text-xs font-black">{fmtDay(p.expiry_at)}{d !== null && p.status === "in_stock" ? (d < 0 ? " · EXPIRED" : d <= 7 ? " · " + d + " day(s) left" : "") : ""}</TableCell>
                      <TableCell><StatusBadge value={p.status} /></TableCell>
                      <TableCell className="text-xs">{p.issued_to_department ? p.issued_to_department + (p.issued_to_name ? " · " + p.issued_to_name : "") : "—"}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {p.status === "in_stock" && <Button size="sm" className="rounded-full bg-emerald-600 font-black" onClick={() => { setIssuePack(p); setIssueDept("Theatre / OT"); }}><PackageCheck className="mr-1 h-4 w-4" /> Issue</Button>}
                          {p.status === "issued" && <Button size="sm" variant="outline" className="rounded-full" onClick={() => void setPackStatus(p, "used")}>Mark Used</Button>}
                          {["in_stock", "issued"].includes(String(p.status)) && <Button size="sm" variant="outline" className="rounded-full text-red-600" onClick={() => void setPackStatus(p, "recalled", "Recalled by CSSD")}>Recall</Button>}
                          {p.status === "recalled" && <Button size="sm" variant="outline" className="rounded-full" onClick={() => void setPackStatus(p, "in_reprocessing", "Recalled - reprocess")}>Reprocess</Button>}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {!fPacks.length && <TableRow><TableCell colSpan={8} className="py-8 text-center text-slate-500">No packs yet. Packs appear here when a cycle passes.</TableCell></TableRow>}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* ================= SETS ================= */}
        <TabsContent value="sets" className="mt-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setShowSetForm((v) => !v)} className="rounded-full bg-cyan-600 font-black"><Plus className="mr-1 h-4 w-4" /> {showSetForm ? "Hide Form" : "Add Set"}</Button>
            <Button onClick={() => void seedDefaultSets()} disabled={seedingSets} variant="outline" className="rounded-full font-black"><Sparkles className="mr-1 h-4 w-4" /> {seedingSets ? "Loading…" : "Load Default Sets"}</Button>
            <span className="self-center text-xs font-bold text-slate-500">A set is one sterile pack: its instruments, its method, its shelf-life. The default 8 cover theatre, delivery, dressing, dental, eye and more.</span>
          </div>
          {showSetForm && (
            <div className="rounded-3xl bg-gradient-to-br from-cyan-50 to-sky-50 border-2 border-cyan-200 p-5 shadow">
              <h3 className="font-black text-cyan-700">Add Instrument Set</h3>
              <div className="mt-3 grid gap-3 md:grid-cols-3">
                <div><Label>Set name</Label><Input value={setName} onChange={(e) => setSetName(e.target.value)} className="mt-1 bg-white" placeholder="e.g. Minor Surgery Set" /></div>
                <div><Label>Set code (auto if empty)</Label><Input value={setCode} onChange={(e) => setSetCode(e.target.value)} className="mt-1 bg-white" placeholder="e.g. CSSD-MIN-01" /></div>
                <div><Label>Department</Label><select value={setDept} onChange={(e) => setSetDept(e.target.value)} className="mt-1 h-10 w-full rounded-lg border bg-white px-2 text-sm font-bold">{DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}</select></div>
                <div><Label>Sterilization method</Label><select value={setMethod} onChange={(e) => setSetMethod(e.target.value)} className="mt-1 h-10 w-full rounded-lg border bg-white px-2 text-sm font-bold">{METHODS.map((m) => <option key={m} value={m}>{m}</option>)}</select></div>
                <div><Label>Shelf-life (days)</Label><Input type="number" value={setShelf} onChange={(e) => setSetShelf(e.target.value)} className="mt-1 bg-white" /></div>
                <div className="md:col-span-2"><Label>Contents — one instrument per line</Label><Textarea value={setContents} onChange={(e) => setSetContents(e.target.value)} className="mt-1 bg-white" placeholder={"Scalpel handle\nArtery forceps x2\nKidney tray"} /></div>
              </div>
              <Button onClick={() => void createSet()} disabled={savingSet} className="mt-4 rounded-full bg-cyan-600 font-black">{savingSet ? "Saving…" : "Save Set"}</Button>
            </div>
          )}
          <div className="rounded-3xl bg-white p-4 shadow overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>Code</TableHead><TableHead>Set</TableHead><TableHead>Department</TableHead><TableHead>Method</TableHead><TableHead>Shelf-life</TableHead><TableHead>Contents</TableHead><TableHead>Active</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
              <TableBody>
                {fSets.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-black">{s.set_code}</TableCell>
                    <TableCell>{s.set_name}</TableCell>
                    <TableCell>{s.department}</TableCell>
                    <TableCell className="text-xs">{s.sterilization_method}</TableCell>
                    <TableCell>{s.shelf_life_days} days</TableCell>
                    <TableCell className="max-w-[280px] text-xs">{contentsOf(s).join(", ") || "—"}</TableCell>
                    <TableCell>{s.is_active ? <Badge className="bg-emerald-600">Active</Badge> : <Badge variant="secondary">Inactive</Badge>}</TableCell>
                    <TableCell><Button size="sm" variant="outline" className="rounded-full" onClick={() => void toggleSetActive(s)}>{s.is_active ? "Deactivate" : "Activate"}</Button></TableCell>
                  </TableRow>
                ))}
                {!fSets.length && <TableRow><TableCell colSpan={8} className="py-8 text-center text-slate-500">No sets yet. Tap “Load Default Sets” to load the standard 8.</TableCell></TableRow>}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* ================= RETURNS ================= */}
        <TabsContent value="returns" className="mt-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setShowReturnForm((v) => !v)} className="rounded-full bg-slate-700 font-black"><Plus className="mr-1 h-4 w-4" /> {showReturnForm ? "Hide Form" : "Log Used Instruments"}</Button>
            <span className="self-center text-xs font-bold text-slate-500">When a department returns used instruments, log them here so CSSD can wash and reprocess them.</span>
          </div>
          {showReturnForm && (
            <div className="rounded-3xl bg-gradient-to-br from-slate-50 to-slate-100 border-2 border-slate-200 p-5 shadow">
              <h3 className="font-black text-slate-700">Receive Used Instruments</h3>
              <div className="mt-3 grid gap-3 md:grid-cols-3">
                <div><Label>From department</Label><select value={retDept} onChange={(e) => setRetDept(e.target.value)} className="mt-1 h-10 w-full rounded-lg border bg-white px-2 text-sm font-bold">{DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}</select></div>
                <div><Label>Returned by</Label><Input value={retBy} onChange={(e) => setRetBy(e.target.value)} className="mt-1 bg-white" placeholder="Name of person returning" /></div>
                <div><Label>Quantity</Label><Input type="number" value={retQty} onChange={(e) => setRetQty(e.target.value)} className="mt-1 bg-white" /></div>
                <div><Label>Condition</Label><select value={retCondition} onChange={(e) => setRetCondition(e.target.value)} className="mt-1 h-10 w-full rounded-lg border bg-white px-2 text-sm font-bold">{CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}</select></div>
                <div className="md:col-span-2"><Label>Notes</Label><Input value={retNotes} onChange={(e) => setRetNotes(e.target.value)} className="mt-1 bg-white" placeholder="e.g. One forceps tip bent" /></div>
                <div className="md:col-span-3"><Label>Instruments returned</Label><Textarea value={retItems} onChange={(e) => setRetItems(e.target.value)} className="mt-1 bg-white" placeholder="e.g. Delivery set - cord scissors, 2 artery forceps, kidney tray" /></div>
              </div>
              <Button onClick={() => void logReturn()} disabled={savingReturn} className="mt-4 rounded-full bg-slate-700 font-black">{savingReturn ? "Logging…" : "Receive Instruments"}</Button>
            </div>
          )}
          <div className="rounded-3xl bg-white p-4 shadow overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>From</TableHead><TableHead>Instruments</TableHead><TableHead>Qty</TableHead><TableHead>Condition</TableHead><TableHead>Status</TableHead><TableHead>Received</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
              <TableBody>
                {fReturns.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-black">{r.department}<div className="text-[11px] font-normal text-slate-500">{r.returned_by_name || ""}</div></TableCell>
                    <TableCell className="max-w-[280px] text-xs">{r.items_description}{r.notes ? <div className="text-slate-500">Note: {r.notes}</div> : null}</TableCell>
                    <TableCell>{r.quantity}</TableCell>
                    <TableCell><StatusBadge value={r.condition} /></TableCell>
                    <TableCell><StatusBadge value={r.status} /></TableCell>
                    <TableCell className="text-xs">{fmtTime(r.received_at || r.created_at)}</TableCell>
                    <TableCell>{RETURN_FLOW[String(r.status || "")] && <Button size="sm" className="rounded-full bg-slate-700 font-black" onClick={() => void advanceReturn(r)}>{RETURN_FLOW[String(r.status)].label}</Button>}</TableCell>
                  </TableRow>
                ))}
                {!fReturns.length && <TableRow><TableCell colSpan={7} className="py-8 text-center text-slate-500">No returns logged yet.</TableCell></TableRow>}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>

      {/* ===== ISSUE PACK DIALOG ===== */}
      <Dialog open={!!issuePack} onOpenChange={(v) => { if (!v) setIssuePack(null); }}>
        <DialogContent className="max-w-md rounded-3xl">
          <DialogHeader><DialogTitle>Issue Pack {issuePack?.pack_code}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-slate-600">{issuePack?.set_name} · Expires {fmtDay(issuePack?.expiry_at)}</p>
            <div><Label>Issue to department</Label><select value={issueDept} onChange={(e) => setIssueDept(e.target.value)} className="mt-1 h-10 w-full rounded-lg border bg-white px-2 text-sm font-bold">{DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}</select></div>
            <div><Label>Received by (name)</Label><Input value={issueTo} onChange={(e) => setIssueTo(e.target.value)} placeholder="Name of person collecting" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" className="rounded-full" onClick={() => setIssuePack(null)}>Cancel</Button>
            <Button disabled={issuing} className="rounded-full bg-emerald-600 font-black" onClick={() => void issuePackNow()}>{issuing ? "Issuing…" : "Issue Pack"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===== COMPLETE CYCLE DIALOG ===== */}
      <Dialog open={!!completeCycle} onOpenChange={(v) => { if (!v) setCompleteCycle(null); }}>
        <DialogContent className="max-w-md rounded-3xl">
          <DialogHeader><DialogTitle>Complete Cycle {completeCycle?.cycle_no}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-slate-600">{completeCycle?.machine} · {completeCycle?.method} · {completeCycle?.packs_count || 0} pack(s) inside</p>
            <div><Label>Chemical indicator</Label><select value={chemResult} onChange={(e) => setChemResult(e.target.value)} className="mt-1 h-10 w-full rounded-lg border bg-white px-2 text-sm font-bold"><option>Pass</option><option>Fail</option></select></div>
            <div><Label>Biological indicator</Label><select value={bioResult} onChange={(e) => setBioResult(e.target.value)} className="mt-1 h-10 w-full rounded-lg border bg-white px-2 text-sm font-bold"><option>Pass</option><option>Fail</option></select></div>
            {(chemResult === "Fail" || bioResult === "Fail") && (
              <div><Label>Failure reason</Label><Textarea value={failReason} onChange={(e) => setFailReason(e.target.value)} placeholder="e.g. Temperature dropped mid-cycle" /></div>
            )}
            <p className="text-xs font-bold text-amber-700">If either indicator fails, the cycle FAILS and all packs go to reprocessing — they will NOT enter stock.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" className="rounded-full" onClick={() => setCompleteCycle(null)}>Cancel</Button>
            <Button disabled={completing} className="rounded-full bg-amber-500 font-black text-amber-950" onClick={() => void completeCycleNow()}>{completing ? "Saving…" : "Complete Cycle"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
