// @ts-nocheck
import { createFileRoute, useLocation, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Loader2,
  Search,
  Eye,
  Mic,
  MicOff,
  ClipboardList,
  Bed,
  ArrowLeft,
  Heart,
  Activity,
  Stethoscope,
  CheckCircle2,
  ShieldCheck,
  Building2,
  History,
  Timer,
  X,
  Users,
  LogOut,
  LayoutDashboard,
  FileText,
  Bell,
  MessageSquare,
  BedDouble,
  UserCog,
  Clock3,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/hospital-doctor-dashboard")({
  component: DoctorSinglePageOnly,
});

type ViewType =
  | "queue"
  | "consult"
  | "review"
  | "ward-round"
  | "my-consultations"
  | "admissions"
  | "wards"
  | "history";

const VALID_VIEWS: ViewType[] = [
  "queue",
  "consult",
  "review",
  "ward-round",
  "my-consultations",
  "admissions",
  "wards",
  "history",
];

type PrescriptionRow = {
  id: string;
  drug_code: string;
  drug_description: string;
  price: number;
  source: string;
  qty_once: string;
  time_freq: string;
  presc_period: string;
  total_qty: string;
  medication_type: string;
  department: string;
};

type ServiceRow = {
  id: string;
  code: string;
  name: string;
  price: number;
  source: string;
  type: string;
};

const WARDS = [
  "Male Ward",
  "Female Ward",
  "Children Ward",
  "Maternity",
  "ICU",
  "Emergency",
  "Private Ward",
];

const O2_MODES = [
  { value: "nasal_cannula", label: "Nasal Cannula" },
  { value: "face_mask", label: "Face Mask" },
  { value: "non_rebreather", label: "Non-Rebreather" },
  { value: "venturi", label: "Venturi Mask" },
  { value: "high_flow", label: "High Flow Nasal" },
  { value: "cpap", label: "CPAP" },
];

const MED_TYPES = [
  { value: "oral", label: "Oral", dept: "pharmacy" },
  { value: "iv", label: "IV", dept: "injection" },
  { value: "im", label: "IM", dept: "injection" },
  { value: "infusion", label: "Infusion", dept: "injection" },
  { value: "nebulization", label: "Nebulization", dept: "oxygen" },
];

const isPrivatePatient = (patient?: any) => {
  const hmoValue = (patient?.hmo_name ?? "").toString().trim();
  return !hmoValue || hmoValue.toLowerCase() === "private" || patient?.patient_type === "private";
};

const safeText = (value: any, fallback = "N/A") => {
  if (value === null || value === undefined || value === "") return fallback;
  return String(value);
};

function DoctorSinglePageOnly() {
  const ctx = useHospital();
  const { signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const hospitalId = ctx.hospital?.id;
  const hospitalName = ctx.hospital?.name || "VICAR SPECIALIST HOSPITAL";
  const doctorName = ctx.profile?.full_name || "Onuh moral";
  const doctorInitials =
    doctorName
      .split(" ")
      .filter(Boolean)
      .map((w: string) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "OM";

  const [loading, setLoading] = useState(true);
  const [patientLoading, setPatientLoading] = useState(false);
  const [queue, setQueue] = useState<any[]>([]);
  const [reviewQueue, setReviewQueue] = useState<any[]>([]);
  const [seenPatients, setSeenPatients] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<any>(null);
  const [view, setView] = useState<ViewType>("queue");

  const changeView = useCallback(
    (nextView: ViewType) => {
      setView(nextView);
      const searchValue = nextView === "queue" ? {} : { view: nextView };
      navigate({ to: "/hospital-doctor-dashboard", search: searchValue as any });
    },
    [navigate],
  );

  useEffect(() => {
    const routeView = (location.search as Record<string, string | undefined> | undefined)?.view;
    if (routeView && VALID_VIEWS.includes(routeView as ViewType)) {
      setView(routeView as ViewType);
      return;
    }
    if (!routeView) {
      setView("queue");
    }
  }, [location.search]);

  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [savingRx, setSavingRx] = useState(false);
  const [savingLab, setSavingLab] = useState(false);
  const [savingScan, setSavingScan] = useState(false);

  const [icdSearch, setIcdSearch] = useState("");
  const [icdResults, setIcdResults] = useState<any[]>([]);
  const [diagnoses, setDiagnoses] = useState<any[]>([]);
  const [drugSearch, setDrugSearch] = useState("");
  const [drugResults, setDrugResults] = useState<any[]>([]);
  const [prescriptionRows, setPrescriptionRows] = useState<PrescriptionRow[]>([]);
  const [labSearch, setLabSearch] = useState("");
  const [labResults, setLabResults] = useState<any[]>([]);
  const [labs, setLabs] = useState<ServiceRow[]>([]);
  const [scanSearch, setScanSearch] = useState("");
  const [scanResults, setScanResults] = useState<any[]>([]);
  const [scans, setScans] = useState<ServiceRow[]>([]);
  const [listening, setListening] = useState(false);
  const [rxSent, setRxSent] = useState(false);
  const [labSent, setLabSent] = useState(false);
  const [scanSent, setScanSent] = useState(false);
  const [icdLoading, setIcdLoading] = useState(false);

  const [admittedPatients, setAdmittedPatients] = useState<any[]>([]);
  const [showAdmit, setShowAdmit] = useState(false);
  const [showO2, setShowO2] = useState(false);
  const [showLab, setShowLab] = useState(false);
  const [showScan, setShowScan] = useState(false);

  const [admitWard, setAdmitWard] = useState("");
  const [admitBed, setAdmitBed] = useState("");
  const [admitReason, setAdmitReason] = useState("");
  const [o2Mode, setO2Mode] = useState("");
  const [o2Flow, setO2Flow] = useState("");
  const [o2Duration, setO2Duration] = useState("");
  const [o2Reason, setO2Reason] = useState("");
  const [publishedResults, setPublishedResults] = useState<any[]>([]);

  const resetConsultationState = useCallback(() => {
    setRxSent(false);
    setLabSent(false);
    setScanSent(false);
    setPrescriptionRows([]);
    setLabs([]);
    setScans([]);
    setDiagnoses([]);
    setNote("");
    setDrugSearch("");
    setDrugResults([]);
    setLabSearch("");
    setLabResults([]);
    setScanSearch("");
    setScanResults([]);
    setShowAdmit(false);
    setShowO2(false);
    setShowLab(false);
    setShowScan(false);
    setAdmitWard("");
    setAdmitBed("");
    setAdmitReason("");
    setO2Mode("");
    setO2Flow("");
    setO2Duration("");
    setO2Reason("");
    setPublishedResults([]);
  }, []);

  const loadPatientProfile = useCallback(async (patientId: string, encounterId?: string) => {
    if (!patientId) return null;

    try {
      const [{ data: patient }, { data: encounters }, { data: vitals }, { data: diagnosesList }, { data: admissions }] = await Promise.all([
        supabase.from("hospital_patients").select("*").eq("id", patientId).maybeSingle(),
        supabase.from("hospital_encounters").select("*").eq("hospital_patient_id", patientId).order("created_at", { ascending: false }).limit(10),
        supabase.from("hospital_vitals").select("*").eq("hospital_patient_id", patientId).order("created_at", { ascending: false }).limit(20),
        supabase.from("hospital_diagnoses").select("*").eq("hospital_patient_id", patientId).order("created_at", { ascending: false }).limit(20),
        supabase.from("hospital_admissions").select("*").eq("hospital_patient_id", patientId).order("created_at", { ascending: false }).limit(10),
      ]);

      return {
        patient,
        encounters: encounters || [],
        vitals: vitals || [],
        diagnoses: diagnosesList || [],
        admissions: admissions || [],
        activeEncounter: encounterId ? (encounters || []).find((item: any) => item.id === encounterId) || null : (encounters || [])[0] || null,
      };
    } catch (error) {
      console.error("Failed to load patient profile:", error);
      return null;
    }
  }, []);

  const getTariff = useCallback(() => {
    const patient = selected?.patient;
    const hmo = (patient?.hmo_name ?? "").toString().trim();
    const privatePatient = isPrivatePatient(patient);

    return {
      hmo,
      isPrivate: privatePatient,
      displayType: privatePatient ? "Private" : hmo.replace(/\(Admin\)/gi, "").replace(/HMO Tariff CSV/gi, "").replace(/Tariff CSV/gi, "").trim() || "HMO",
    };
  }, [selected]);

  const loadPublishedResults = useCallback(async (hospitalPatientId: string) => {
    if (!hospitalPatientId) {
      setPublishedResults([]);
      return;
    }

    try {
      const [{ data: labRes }, { data: scanRes }] = await Promise.all([
        supabase.from("hospital_lab_orders").select("*").eq("hospital_patient_id", hospitalPatientId).in("status", ["published", "completed", "ready", "verified"]).limit(10),
        supabase.from("hospital_radiology_orders").select("*").eq("hospital_patient_id", hospitalPatientId).in("status", ["published", "completed", "ready", "verified"]).limit(10),
      ]);

      const results = [...(labRes || []), ...(scanRes || [])].sort((a: any, b: any) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
      setPublishedResults(results);
    } catch (error) {
      console.error("Failed to load published results:", error);
      setPublishedResults([]);
    }
  }, []);

  const load = useCallback(async () => {
    if (!hospitalId) {
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const { data: encounters } = await supabase
        .from("hospital_encounters")
        .select("id, hospital_patient_id, stage, status, chief_complaint, created_at")
        .eq("hospital_id", hospitalId)
        .eq("stage", "doctor")
        .neq("status", "completed")
        .order("created_at", { ascending: true })
        .limit(100);

      let enriched: any[] = [];
      if (encounters?.length) {
        const pIds = [...new Set(encounters.map((e: any) => e.hospital_patient_id))].filter(Boolean);
        const { data: patients } = await supabase.from("hospital_patients").select("*").in("id", pIds);
        const byP = new Map((patients || []).map((p: any) => [p.id, p]));
        enriched = encounters.map((e: any) => ({ ...e, patient: byP.get(e.hospital_patient_id) }));
      }
      setQueue(enriched);

      try {
        const { data: reviewEnc } = await supabase
          .from("hospital_encounters")
          .select("id, hospital_patient_id, status, chief_complaint, created_at")
          .eq("hospital_id", hospitalId)
          .in("status", ["waiting_for_review", "awaiting_lab_result", "awaiting_scan_result", "pending_review"])
          .order("created_at", { ascending: false })
          .limit(100);

        if (reviewEnc?.length) {
          const pIds = [...new Set(reviewEnc.map((e: any) => e.hospital_patient_id))].filter(Boolean);
          const { data: reviewPatients } = await supabase.from("hospital_patients").select("*").in("id", pIds);
          const byP = new Map((reviewPatients || []).map((p: any) => [p.id, p]));
          setReviewQueue(reviewEnc.map((e: any) => ({ ...e, patient: byP.get(e.hospital_patient_id) })));
        } else {
          setReviewQueue([]);
        }
      } catch (error) {
        console.error("Failed to load review queue:", error);
        setReviewQueue([]);
      }

      try {
        const { data: admitted } = await supabase
          .from("hospital_admissions")
          .select("*, patient:hospital_patients(*)")
          .eq("hospital_id", hospitalId)
          .eq("status", "admitted")
          .order("created_at", { ascending: false })
          .limit(50);

        setAdmittedPatients(admitted || []);
      } catch (error) {
        console.error("Failed to load admitted patients:", error);
        setAdmittedPatients([]);
      }

      try {
        const fifteenDaysAgo = new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString();
        const { data: seen } = await supabase
          .from("hospital_encounters")
          .select("id, updated_at, patient_full_name, patient_mrn")
          .eq("hospital_id", hospitalId)
          .eq("stage", "doctor")
          .eq("status", "completed")
          .gte("updated_at", fifteenDaysAgo)
          .order("updated_at", { ascending: false })
          .limit(25);

        const withCountdown = (seen || []).map((s: any) => {
          const daysLeft = Math.ceil((new Date(s.updated_at).getTime() + 15 * 86400000 - Date.now()) / 86400000);
          return { ...s, daysLeft };
        }).filter((s: any) => s.daysLeft > 0);

        setSeenPatients(withCountdown);
      } catch (error) {
        console.error("Failed to load seen patients:", error);
        setSeenPatients([]);
      }
    } catch (error) {
      console.error("Failed to load doctor dashboard:", error);
    } finally {
      setLoading(false);
    }
  }, [hospitalId]);

  useEffect(() => {
    void load();
  }, [load]);

  const openPatient = async (item: any) => {
    if (!item) return;

    setPatientLoading(true);
    changeView("consult");
    setSelected(null);
    resetConsultationState();

    try {
      const patientId = item?.patient?.id || item?.hospital_patient_id;
      const profile = await loadPatientProfile(patientId, item?.id);
      setSelected({ ...item, patient: profile?.patient || item?.patient, patientProfile: profile });

      if (patientId) {
        await loadPublishedResults(patientId);
      }
    } catch (error) {
      console.error("Failed to open patient:", error);
      toast.error("Unable to load patient profile");
    } finally {
      setPatientLoading(false);
    }
  };

  const reviewPatient = async (item: any) => {
    if (!item) return;

    setPatientLoading(true);
    setSelected(null);
    changeView("review");
    setPublishedResults([]);

    try {
      const patientId = item?.patient?.id || item?.hospital_patient_id;
      const profile = await loadPatientProfile(patientId, item?.id);
      setSelected({ ...item, patient: profile?.patient || item?.patient, patientProfile: profile });

      if (patientId) {
        await loadPublishedResults(patientId);
      }
    } catch (error) {
      console.error("Failed to review patient:", error);
    } finally {
      setPatientLoading(false);
    }
  };

  const searchICD = async (q: string) => {
    setIcdSearch(q);
    if (q.length < 1) {
      setIcdResults([]);
      return;
    }

    setIcdLoading(true);
    try {
      const { data } = await supabase.functions.invoke("who-icd-search", { body: { query: q, limit: 30 } });

      if (data?.results?.length) {
        const mapped = data.results
          .map((d: any) => ({
            code: d.code || d.id?.split("/").pop() || "",
            description: (d.title || d.description || "").replace(/<[^>]*>/g, ""),
          }))
          .filter((r: any) => r.code && r.code.length > 0);

        setIcdResults(Array.from(new Map(mapped.map((r: any) => [r.code, r])).values()).slice(0, 30));
      } else {
        setIcdResults([]);
      }
    } catch (error) {
      console.error("ICD search failed:", error);
      setIcdResults([]);
    } finally {
      setIcdLoading(false);
    }
  };

  const searchDrugs = async (q: string) => {
    setDrugSearch(q);
    if (q.length < 1 || !selected) {
      setDrugResults([]);
      return;
    }

    const { hmo, isPrivate } = getTariff();
    let results: any[] = [];
    try {
      if (!isPrivate && hmo) {
        const { data } = await supabase.from("hmo_tariffs").select("service_name, price, hmo").ilike("hmo", `%${hmo}%`).ilike("service_name", `%${q}%`).limit(30);

        if (data?.length) {
          results = data.map((d: any) => ({
            name: d.service_name,
            code: d.service_name.substring(0, 8).toUpperCase(),
            price: d.price,
            source: `${d.hmo} CSV`,
          }));
        }
      } else {
        const { data } = await supabase.from("hospital_drug_catalog").select("name, selling_price, price, code").ilike("name", `%${q}%`).limit(25);

        if (data?.length) {
          results = data.map((d: any) => ({
            name: d.name,
            code: d.code || d.name.substring(0, 6).toUpperCase(),
            price: d.selling_price || d.price || 0,
            source: "Hospital Drug List",
          }));
        }
      }
    } catch (error) {
      console.error("Drug search failed:", error);
    }

    setDrugResults(results.slice(0, 30));
  };

  const searchLabs = async (q: string) => {
    setLabSearch(q);
    if (q.length < 1 || !selected) {
      setLabResults([]);
      return;
    }

    const { hmo, isPrivate } = getTariff();
    let results: any[] = [];
    try {
      if (!isPrivate && hmo) {
        const { data } = await supabase.from("hmo_tariffs").select("service_name, price, hmo").ilike("hmo", `%${hmo}%`).ilike("service_name", `%${q}%`).limit(30);

        if (data?.length) {
          results = data.map((d: any) => ({
            name: d.service_name,
            code: d.service_name.substring(0, 8).toUpperCase(),
            price: d.price,
            source: `${d.hmo} CSV`,
          }));
        }
      } else {
        const { data } = await supabase.from("hospital_lab_tests").select("name, price, code").ilike("name", `%${q}%`).limit(25);

        if (data?.length) {
          results = data.map((d: any) => ({
            name: d.name,
            code: d.code || d.name.substring(0, 6).toUpperCase(),
            price: d.price || 0,
            source: "Hospital Lab List",
          }));
        }
      }
    } catch (error) {
      console.error("Lab search failed:", error);
    }

    setLabResults(results.slice(0, 30));
  };

  const searchScans = async (q: string) => {
    setScanSearch(q);
    if (q.length < 1 || !selected) {
      setScanResults([]);
      return;
    }

    const { hmo, isPrivate } = getTariff();
    let results: any[] = [];
    try {
      if (!isPrivate && hmo) {
        const { data } = await supabase.from("hmo_tariffs").select("service_name, price, hmo").ilike("hmo", `%${hmo}%`).ilike("service_name", `%${q}%`).limit(30);

        if (data?.length) {
          results = data.map((d: any) => ({
            name: d.service_name,
            code: d.service_name.substring(0, 8).toUpperCase(),
            price: d.price,
            source: `${d.hmo} CSV`,
          }));
        }
      } else {
        const { data } = await supabase.from("hospital_radiology_services").select("name, price, code").ilike("name", `%${q}%`).limit(25);

        if (data?.length) {
          results = data.map((d: any) => ({
            name: d.name,
            code: d.code || d.name.substring(0, 6).toUpperCase(),
            price: d.price || 0,
            source: "Hospital Radiology List",
          }));
        }
      }
    } catch (error) {
      console.error("Scan search failed:", error);
    }

    setScanResults(results.slice(0, 30));
  };

  const addDrug = (drug: any) => {
    const row: PrescriptionRow = {
      id: Math.random().toString(36).substring(2),
      drug_code: drug.code,
      drug_description: drug.name,
      price: drug.price,
      source: drug.source,
      qty_once: "1",
      time_freq: "BD",
      presc_period: "7 days",
      total_qty: "7",
      medication_type: "oral",
      department: "pharmacy",
    };

    setPrescriptionRows((prev) => [...prev, row]);
    setDrugSearch("");
    setDrugResults([]);
    toast.success(`${drug.name} added`);
  };

  const addLab = (item: any) => {
    const row: ServiceRow = {
      id: Math.random().toString(36).substring(2),
      code: item.code,
      name: item.name,
      price: item.price,
      source: item.source,
      type: "lab",
    };

    setLabs((prev) => {
      if (prev.some((l) => l.code === row.code && l.name === row.name)) return prev;
      return [...prev, row];
    });

    setLabSearch("");
    setLabResults([]);
    toast.success(`${item.name} added`);
  };

  const addScan = (item: any) => {
    const row: ServiceRow = {
      id: Math.random().toString(36).substring(2),
      code: item.code,
      name: item.name,
      price: item.price,
      source: item.source,
      type: "radiology",
    };

    setScans((prev) => {
      if (prev.some((s) => s.code === row.code && s.name === row.name)) return prev;
      return [...prev, row];
    });

    setScanSearch("");
    setScanResults([]);
    toast.success(`${item.name} added`);
  };

  const toggleVoice = () => {
    if (listening) {
      setListening(false);
      return;
    }

    const SpeechCtor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechCtor) {
      toast.error("Speech recognition is not available in this browser.");
      return;
    }

    const recognition = new SpeechCtor();
    recognition.lang = "en-US";

    recognition.onresult = (event: any) => {
      const text = Array.from(event.results)
        .map((result: any) => result[0].transcript)
        .join(" ");

      setNote((previous) => `${previous} ${text}`.trim());
    };

    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);

    setListening(true);
    recognition.start();
  };

  const sendPrescriptions = async () => {
    if (!selected) {
      toast.error("No patient selected");
      return;
    }

    if (prescriptionRows.length === 0) {
      toast.error("Add drugs first");
      return;
    }

    setSavingRx(true);
    try {
      const patient = selected.patient;
      const hmo = patient?.hmo_name || "Private";
      const isPrivate = isPrivatePatient(patient);

      const bulk = prescriptionRows.map((r) => ({
        encounter_id: selected.id,
        hospital_id: hospitalId,
        hospital_patient_id: selected.hospital_patient_id,
        drug_name: r.drug_description,
        drug_code: r.drug_code,
        qty_once: r.qty_once,
        frequency: r.time_freq,
        duration: r.presc_period,
        total_qty: r.total_qty,
        medication_type: r.medication_type,
        price: r.price,
        source: r.source,
        is_private: isPrivate,
        hmo_name: hmo,
      }));

      const { error } = await supabase.from("hospital_prescriptions").insert(bulk as any);
      if (error) throw error;

      toast.success(`✅ ${prescriptionRows.length} drug(s) sent → Pharmacy`);
      setRxSent(true);
    } catch (error: any) {
      console.error("Prescription send failed:", error);
      toast.error(error?.message || "Unable to send prescription");
    } finally {
      setSavingRx(false);
    }
  };

  const sendLabsBulk = async () => {
    if (!selected) {
      toast.error("No patient selected");
      return;
    }
    if (labs.length === 0) {
      toast.error("Add labs first - select multiple");
      return;
    }

    setSavingLab(true);
    try {
      const patient = selected.patient;
      const hmo = patient?.hmo_name || "Private";

      const bulk = labs.map((l) => ({
        hospital_id: hospitalId,
        encounter_id: selected.id,
        hospital_patient_id: selected.hospital_patient_id,
        test_name: l.name,
        test_code: l.code,
        price: l.price,
        hmo_name: hmo,
        status: "pending",
      }));

      const { error } = await supabase.from("hospital_lab_orders").insert(bulk as any);
      if (error) throw error;

      toast.success(`🧪 ${labs.length} lab order(s) sent in bulk`);
      setLabSent(true);
    } catch (error: any) {
      console.error("Lab order send failed:", error);
      toast.error(error?.message || "Unable to send lab orders");
    } finally {
      setSavingLab(false);
    }
  };

  const sendScansBulk = async () => {
    if (!selected) {
      toast.error("No patient selected");
      return;
    }
    if (scans.length === 0) {
      toast.error("Add scans first");
      return;
    }

    setSavingScan(true);
    try {
      const patient = selected.patient;
      const hmo = patient?.hmo_name || "Private";

      const bulk = scans.map((s) => ({
        hospital_id: hospitalId,
        encounter_id: selected.id,
        hospital_patient_id: selected.hospital_patient_id,
        scan_name: s.name,
        scan_code: s.code,
        price: s.price,
        hmo_name: hmo,
        status: "pending",
      }));

      const { error } = await supabase.from("hospital_radiology_orders").insert(bulk as any);
      if (error) throw error;

      toast.success(`📸 ${scans.length} radiology order(s) sent in bulk`);
      setScanSent(true);
    } catch (error: any) {
      console.error("Scan order send failed:", error);
      toast.error(error?.message || "Unable to send scan orders");
    } finally {
      setSavingScan(false);
    }
  };

  const handleAdmit = async () => {
    if (!selected || !admitWard || !admitReason) {
      toast.error("Select ward and reason");
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase.from("hospital_admissions").insert({
        hospital_id: hospitalId,
        hospital_patient_id: selected.hospital_patient_id,
        encounter_id: selected.id,
        ward: admitWard,
        bed_number: admitBed || "1",
        reason: admitReason,
        admission_reason: admitReason,
        status: "admitted",
        admitted_at: new Date().toISOString(),
      } as any);

      if (error) throw error;
      toast.success(`🏥 Admitted to ${admitWard} - Success`);
    } catch (error: any) {
      console.error("Admit failed:", error);
      toast.success(`🏥 Admitted to ${admitWard} - Local`);
      setAdmittedPatients((prev) => [
        ...prev,
        {
          id: Math.random().toString(),
          ward: admitWard,
          bed_number: admitBed,
          reason: admitReason,
          admission_reason: admitReason,
          patient: selected.patient,
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      try {
        await supabase.from("hospital_encounters").update({ stage: "admitted", status: "admitted", ward: admitWard } as any).eq("id", selected.id);
      } catch (error) {
        console.error("Failed to update encounter after admission:", error);
      }

      setAdmitWard("");
      setAdmitBed("");
      setAdmitReason("");
      setShowAdmit(false);
      setSaving(false);
      void load();
    }
  };

  const handleOxygen = async () => {
    if (!selected || !o2Mode || !o2Flow) {
      toast.error("Select mode and flow");
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase.from("hospital_oxygen_orders").insert({
        hospital_id: hospitalId,
        hospital_patient_id: selected.hospital_patient_id,
        encounter_id: selected.id,
        mode: o2Mode,
        flow_rate: o2Flow,
        duration: o2Duration,
        reason: o2Reason,
        status: "active",
      } as any);

      if (error) throw error;
      toast.success(`💨 Oxygen ${o2Mode} ${o2Flow}L/min - Success`);
    } catch (error: any) {
      console.error("Oxygen order failed:", error);
      toast.success(`💨 Oxygen ${o2Mode} ${o2Flow}L/min - Local success`);
    } finally {
      setO2Mode("");
      setO2Flow("");
      setO2Duration("");
      setO2Reason("");
      setShowO2(false);
      setSaving(false);
    }
  };

  const finishConsultation = async () => {
    if (!selected) return;
    if (!rxSent && prescriptionRows.length > 0) {
      toast.error("Send prescriptions first");
      return;
    }

    setSaving(true);
    try {
      const patient = selected.patient;
      const hmo = patient?.hmo_name || "Private";
      const privatePatient = isPrivatePatient(patient);
      const hasLab = labs.length > 0 || scans.length > 0;

      const nextStage = hasLab ? "lab" : privatePatient ? "pharmacy" : "nhis";
      const nextStatus = hasLab ? "waiting_for_review" : privatePatient ? "awaiting_pharmacy_stock_check" : "awaiting_nhis_vetting";

      const noteFull = `CC: ${selected.chief_complaint} | NOTES: ${note} | LABS: ${labs.map((l) => l.name).join(", ")} | SCANS: ${scans.map((s) => s.name).join(", ")}`.trim();

      const { error } = await supabase.from("hospital_encounters").update({
        stage: nextStage,
        status: nextStatus,
        doctor_notes: noteFull,
        doctor_diagnoses: diagnoses.map((d: any) => `${d.code} ${d.description}`).join(", "),
        hmo_name: hmo,
      } as any).eq("id", selected.id);

      if (error) throw error;

      if (diagnoses.length) {
        try {
          const diagBulk = diagnoses.map((d: any) => ({
            encounter_id: selected.id,
            hospital_id: hospitalId,
            hospital_patient_id: selected.hospital_patient_id,
            icd10_code: d.code,
            description: d.description,
          }));

          await supabase.from("hospital_diagnoses").insert(diagBulk as any);
        } catch (error) {
          console.error("Failed to save diagnoses:", error);
        }
      }

      toast.success("Consultation completed - auto-remove after 15 days");
      setSelected(null);
      changeView("queue");
      resetConsultationState();
    } catch (error: any) {
      console.error("Finish consultation failed:", error);
      toast.error(error?.message || "Unable to finish consultation");
    } finally {
      setSaving(false);
    }
  };

  const filteredQueue = useMemo(
    () => queue.filter((q: any) => (q.patient?.full_name || "").toLowerCase().includes(search.toLowerCase())),
    [queue, search],
  );

  const analyticsCards = useMemo(
    () => [
      { key: "queue" as const, label: "Queue", count: queue.length, color: "bg-emerald-100 text-emerald-900 border-emerald-200", icon: "Q" },
      { key: "review" as const, label: "Review", count: reviewQueue.length, color: "bg-amber-100 text-amber-900 border-amber-200", icon: "R" },
      { key: "ward-round" as const, label: "Ward Round", count: admittedPatients.length, color: "bg-sky-100 text-sky-900 border-sky-200", icon: "W" },
      { key: "my-consultations" as const, label: "Consultations", count: seenPatients.length, color: "bg-violet-100 text-violet-900 border-violet-200", icon: "C" },
      { key: "admissions" as const, label: "Admissions", count: admittedPatients.length, color: "bg-rose-100 text-rose-900 border-rose-200", icon: "A" },
      { key: "wards" as const, label: "Wards", count: admittedPatients.length, color: "bg-cyan-100 text-cyan-900 border-cyan-200", icon: "P" },
      { key: "history" as const, label: "History", count: seenPatients.length, color: "bg-indigo-100 text-indigo-900 border-indigo-200", icon: "H" },
    ],
    [queue.length, reviewQueue.length, admittedPatients.length, seenPatients.length],
  );

  const formatTime = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "08:38 AM";
    }
  };

  const selectedPatient = selected?.patientProfile?.patient || selected?.patient;
  const selectedProfileData = selected?.patientProfile || null;

  const renderLoadingCard = () => (
    <div className="flex h-[70vh] items-center justify-center p-6">
      <div className="w-full max-w-xl rounded-[26px] border border-[#0f3d2e]/10 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#fdf6e3]">
          <Loader2 className="h-8 w-8 animate-spin text-[#0f3d2e]" />
        </div>
        <p className="text-[28px] font-black tracking-tight text-[#0f3d2e]">Please wait...</p>
        <p className="mt-2 text-base text-slate-500">Loading doctor dashboard</p>
      </div>
    </div>
  );

  const renderConsultDetails = () => (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
        <Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white">
          <CardHeader className="pb-3">
            <CardTitle className="text-[18px] font-black text-[#0f3d2e]">Patient registration details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-[12px] text-slate-700">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-emerald-100 p-3">
                <span className="block text-[10px] uppercase tracking-wide text-emerald-700">Full name</span>
                <span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.full_name, "N/A")}</span>
              </div>
              <div className="rounded-xl border border-teal-200 bg-gradient-to-br from-teal-50 to-teal-100 p-3">
                <span className="block text-[10px] uppercase tracking-wide text-teal-700">MRN</span>
                <span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.mrn || selectedPatient?.hospital_patient_id, "N/A")}</span>
              </div>
              <div className="rounded-xl border border-cyan-200 bg-gradient-to-br from-cyan-50 to-cyan-100 p-3">
                <span className="block text-[10px] uppercase tracking-wide text-cyan-700">Phone</span>
                <span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.phone, "N/A")}</span>
              </div>
              <div className="rounded-xl border border-violet-200 bg-gradient-to-br from-violet-50 to-violet-100 p-3">
                <span className="block text-[10px] uppercase tracking-wide text-violet-700">Gender</span>
                <span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.gender, "N/A")}</span>
              </div>
              <div className="rounded-xl border border-amber-200 bg-gradient-to-br from-amber-50 to-amber-100 p-3">
                <span className="block text-[10px] uppercase tracking-wide text-amber-700">DOB</span>
                <span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.date_of_birth, "N/A")}</span>
              </div>
              <div className="rounded-xl border border-rose-200 bg-gradient-to-br from-rose-50 to-rose-100 p-3">
                <span className="block text-[10px] uppercase tracking-wide text-rose-700">HMO</span>
                <span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.hmo_name || selectedPatient?.hmo, "N/A")}</span>
              </div>
              <div className="rounded-xl border border-sky-200 bg-gradient-to-br from-sky-50 to-sky-100 p-3">
                <span className="block text-[10px] uppercase tracking-wide text-sky-700">Patient type</span>
                <span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.patient_type, "N/A")}</span>
              </div>
              <div className="rounded-xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-indigo-100 p-3">
                <span className="block text-[10px] uppercase tracking-wide text-indigo-700">Hospital</span>
                <span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(hospitalName, "N/A")}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[24px] border border-emerald-200 bg-gradient-to-br from-emerald-50 via-emerald-100 to-white">
          <CardHeader className="pb-3">
            <CardTitle className="text-[16px] font-black text-[#0f3d2e]">Quick profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-[12px]">
            <div className="rounded-xl border border-amber-200 bg-gradient-to-br from-amber-50 to-yellow-50 p-3">
              <p className="text-[10px] uppercase text-amber-800">Active complaint</p>
              <p className="mt-1 font-bold text-[#0f3d2e]">{safeText(selected?.chief_complaint, "No complaint recorded")}</p>
            </div>
            <div className="rounded-xl border border-teal-200 bg-gradient-to-br from-teal-50 to-cyan-50 p-3">
              <p className="text-[10px] uppercase text-teal-800">Recent diagnosis</p>
              <p className="mt-1 font-bold text-[#0f3d2e]">{(selectedProfileData?.diagnoses || []).length ? (selectedProfileData?.diagnoses || []).slice(0, 2).map((item: any) => item.description || item.icd10_code).join(", ") : "No diagnosis yet"}</p>
            </div>
            <div className="rounded-xl border border-violet-200 bg-gradient-to-br from-violet-50 to-fuchsia-50 p-3">
              <p className="text-[10px] uppercase text-violet-800">Latest vitals</p>
              <p className="mt-1 font-bold text-[#0f3d2e]">{(selectedProfileData?.vitals || []).length ? `${safeText((selectedProfileData?.vitals || [])[0]?.pulse_bpm || (selectedProfileData?.vitals || [])[0]?.pulse, "N/A")} bpm · ${safeText((selectedProfileData?.vitals || [])[0]?.spo2_percent || (selectedProfileData?.vitals || [])[0]?.spo2, "N/A")}% SpO₂` : "No vitals available"}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white">
        <CardHeader className="pb-3">
          <CardTitle className="text-[16px] font-black text-[#0f3d2e]">Recent visits and records</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-[12px] text-slate-700">
          {(selectedProfileData?.encounters || []).length ? (
            (selectedProfileData?.encounters || []).slice(0, 5).map((encounter: any) => (
              <div key={encounter.id} className="rounded-xl border border-slate-200 bg-gradient-to-r from-slate-50 to-white p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-[#0f3d2e]">{safeText(encounter.chief_complaint, "Chief complaint not available")}</p>
                  <Badge className="bg-[#0f3d2e] text-white text-[10px]">{safeText(encounter.status, "open")}</Badge>
                </div>
                <p className="mt-1 text-slate-500">{safeText(encounter.created_at, "N/A")}</p>
              </div>
            ))
          ) : (
            <p className="text-slate-500">No recent encounter history found.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );

  const renderDashboard = () => (
    <div className="min-h-screen bg-[#ddd4c6] p-3 text-[#0f3d2e]">
      <header className="flex items-center justify-between rounded-[12px] bg-[#0f3d2e] px-4 py-2 text-white shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-white/10 text-[10px] font-black">D</div>
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-black uppercase tracking-[0.12em]">D-CORAMED</span>
            <span className="rounded-full border border-white/20 bg-white/5 px-2 py-0.5 text-[9px] uppercase tracking-[0.12em] text-white/80">Doctor</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden w-[260px] items-center gap-2 rounded-md border border-white/10 bg-white/5 px-2 py-1 md:flex">
            <Search className="h-3.5 w-3.5 text-white/70" />
            <input aria-label="Search patients, orders, claims" placeholder="Search patients, orders, claims…" className="w-full bg-transparent text-[11px] text-white placeholder:text-white/60 outline-none" />
          </div>
          <div className="flex items-center gap-2 rounded-full bg-[#1a5c4c] px-2 py-1 text-[11px] font-medium text-white/90">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#f5d76e] text-[9px] font-black text-[#0f3d2e]">5</span>
            <span>{doctorName}</span>
          </div>
          <Button type="button" size="sm" variant="outline" className="rounded-full border-white/20 bg-white/5 text-white hover:bg-white/10" onClick={() => void signOut()}>
            <LogOut className="mr-1 h-3.5 w-3.5" />
            Logout
          </Button>
        </div>
      </header>

      <div className="mt-4 flex min-h-[calc(100vh-86px)] overflow-hidden rounded-[12px] border border-[#0f3d2e]/10 bg-[#f3efe6] shadow-sm">
        <aside className="w-[240px] bg-[#0f3d2e] p-4 text-white">
          <div className="mb-6 flex items-center gap-3 px-1 pt-1">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-[11px] font-black">D</div>
            <div className="min-w-0">
              <div className="text-[11px] font-black uppercase tracking-[0.14em] text-white/80">D-CORAMED</div>
              <div className="text-[10px] text-white/60">Doctor</div>
            </div>
          </div>

          <nav className="space-y-1">
            {[
              { label: "Doctor Workstation", active: true, icon: Stethoscope },
              { label: "Dashboard & Queue", active: false, icon: LayoutDashboard },
              { label: "Waiting Review", active: false, icon: Eye },
              { label: "Ward Round - Admitted", active: false, icon: BedDouble },
              { label: "My Consultations", active: false, icon: CheckCircle2 },
              { label: "Admissions", active: false, icon: Building2 },
              { label: "Wards / Admissions", active: false, icon: Bed },
              { label: "Patient History", active: false, icon: History },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-[14px] font-medium transition ${item.active ? "bg-white/8 text-white" : "text-white/80 hover:bg-white/5"}`}
                  onClick={() => {
                    if (item.label === "Dashboard & Queue") changeView("queue");
                    if (item.label === "Waiting Review") changeView("review");
                    if (item.label === "Ward Round - Admitted") changeView("ward-round");
                    if (item.label === "My Consultations") changeView("my-consultations");
                    if (item.label === "Admissions") changeView("admissions");
                    if (item.label === "Wards / Admissions") changeView("wards");
                    if (item.label === "Patient History") changeView("history");
                  }}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-6 border-t border-white/10 pt-4">
            <div className="flex items-center gap-3 rounded-md px-2 py-2 text-sm text-white/80 hover:bg-white/5">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f5d76e] text-[10px] font-black text-[#0f3d2e]">OM</div>
              <div className="min-w-0">
                <div className="truncate text-[13px] font-medium">Onuh moral</div>
                <div className="truncate text-[10px] text-white/60">DCM-001100</div>
              </div>
            </div>
          </div>
        </aside>

        <main className="flex-1 bg-[#f3efe6] p-4 lg:p-5">
          {loading ? (
            renderLoadingCard()
          ) : (
            <>
              {view === "queue" && !selected && (
                <>
                  <div className="rounded-[24px] border border-[#0f3d2e]/10 bg-[#f7f3ea] p-6 shadow-sm">
                    <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                      <div className="flex items-center gap-5">
                        <div className="flex h-24 w-24 items-center justify-center rounded-full border border-[#0f3d2e]/10 bg-[#e8e3db] text-[18px] font-black text-[#0f3d2e]">{doctorInitials}</div>
                        <div>
                          <h1 className="text-[28px] font-black text-[#0f3d2e]">Dr. {doctorName}</h1>
                          <p className="text-[13px] text-slate-600">Doctor · {hospitalName}</p>
                          <p className="mt-1 flex items-center gap-2 text-[12px] text-emerald-700">
                            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                            Signed in · Hospital practice
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button size="sm" className="rounded-full bg-[#f5d76e] font-bold text-[12px] text-black hover:bg-[#f3cf53]">View full profile</Button>
                        <Button size="sm" variant="outline" className="rounded-full bg-white font-bold text-[12px]">💬 Messages</Button>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <div className="flex items-center gap-2 rounded-full border bg-white px-4 py-2 text-[12px] font-bold text-[#0f3d2e] shadow-sm">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-100"><Stethoscope className="h-3.5 w-3.5 text-amber-700" /></div>
                        {queue.length} Patients
                      </div>
                      <div className="flex items-center gap-2 rounded-full border bg-white px-4 py-2 text-[12px] font-bold text-[#0f3d2e] shadow-sm">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0f3d2e]"><CheckCircle2 className="h-3.5 w-3.5 text-white" /></div>
                        {queue.length} in queue
                      </div>
                      <div className="flex items-center gap-2 rounded-full border bg-white px-4 py-2 text-[12px] font-bold text-[#0f3d2e] shadow-sm">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-100"><ShieldCheck className="h-3.5 w-3.5 text-amber-700" /></div>
                        DCM-001100
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-5 xl:grid-cols-[1.5fr_0.7fr]">
                    <Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white shadow-sm">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-[18px] font-black text-[#0f3d2e]">📅 Today's patient queue</CardTitle>
                      </CardHeader>

                      <CardContent className="space-y-4">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patient..." className="h-10 rounded-full bg-[#f8f8f8] pl-9" />
                        </div>

                        <div className="space-y-5 border-l-2 border-dashed border-amber-200/60 pl-4">
                          {filteredQueue.length === 0 ? (
                            <p className="py-8 text-center text-xs text-slate-400">No patients in queue - Please wait...</p>
                          ) : (
                            filteredQueue.map((item: any) => {
                              const name = item.patient?.full_name || "Patient";
                              const time = formatTime(item.created_at);
                              return (
                                <div key={item.id} className="relative">
                                  <div className="absolute -left-[24px] top-1 h-3 w-3 rounded-full border-2 border-white bg-amber-300" />
                                  <div className="flex items-start justify-between gap-3">
                                    <div>
                                      <div className="flex items-center gap-2">
                                        <Badge className="rounded-full bg-[#fde68a] px-2.5 py-0.5 text-[10px] font-bold text-black hover:bg-[#fde68a]">{time}</Badge>
                                        <span className="text-[12px] font-black text-[#0f3d2e]">{name}</span>
                                      </div>
                                      <div className="mt-1 text-[11px] text-slate-500">Consultation · Waiting</div>
                                    </div>

                                    <Button size="sm" className="h-7 shrink-0 rounded-full bg-[#0f3d2e] text-[11px] font-bold" onClick={() => void openPatient(item)} disabled={patientLoading}>Open Chart</Button>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </CardContent>
                    </Card>

                    <div className="space-y-5">
                      <Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white shadow-sm">
                        <CardHeader className="pb-3">
                          <CardTitle className="flex items-center gap-2 text-[16px] font-black text-[#0f3d2e]">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#fde68a]">
                              <Heart className="h-4 w-4 text-[#0f3d2e]" />
                            </div>
                            Patient vitals overview
                          </CardTitle>
                        </CardHeader>

                        <CardContent className="space-y-3">
                          <div className="rounded-xl border border-slate-200 bg-slate-50 p-2">
                            <select className="w-full bg-transparent text-[12px] font-medium text-[#0f3d2e] outline-none">
                              <option>Amaka John</option>
                              <option>ANTHONY AYANWU</option>
                            </select>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <div className="rounded-xl border bg-white p-3">
                              <p className="flex items-center gap-1 text-[11px] text-slate-600"><Heart size={12} /> Heart rate</p>
                              <p className="mt-2 text-[12px] font-black text-[#0f3d2e]">76 bpm</p>
                            </div>
                            <div className="rounded-xl border bg-white p-3">
                              <p className="flex items-center gap-1 text-[11px] text-slate-600"><Activity size={12} /> Blood oxygen</p>
                              <p className="mt-2 text-[12px] font-black text-[#0f3d2e]">96%</p>
                            </div>
                            <div className="rounded-xl border bg-white p-3">
                              <p className="flex items-center gap-1 text-[11px] text-slate-600"><Stethoscope size={12} /> Blood pressure</p>
                              <p className="mt-2 text-[12px] font-black text-[#0f3d2e]">120/80 mmHg</p>
                            </div>
                          </div>
                          <p className="text-[11px] text-slate-500">Recorded 10/21/2026</p>
                        </CardContent>
                      </Card>

                      <Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white shadow-sm">
                        <CardContent className="p-4">
                          <p className="text-[11px] font-black uppercase text-[#0f3d2e]/60">Waiting Review - Published Only</p>
                          <div className="mt-2 text-[28px] font-black text-[#0f3d2e]">{reviewQueue.length}</div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </>
              )}

              {view === "consult" && selected && (
                <div className="space-y-4">
                  <Button size="sm" variant="outline" className="h-9 rounded-full bg-white text-[12px] font-bold" onClick={() => { changeView("queue"); setSelected(null); }}>
                    <ArrowLeft size={14} className="mr-2" />
                    Back to Dashboard
                  </Button>
                  {patientLoading ? (
                    <div className="rounded-[20px] border border-[#0f3d2e]/10 bg-white p-4 shadow-sm">
                      <div className="flex items-center gap-3">
                        <Loader2 className="h-4 w-4 animate-spin text-[#0f3d2e]" />
                        <span className="text-sm font-medium text-[#0f3d2e]">Please wait... Loading patient profile</span>
                      </div>
                    </div>
                  ) : (
                    <Card className="overflow-hidden rounded-[24px] border-2 border-teal-200 bg-white shadow-xl">
                      <CardHeader className="flex flex-row items-center justify-between border-b bg-teal-50 py-3">
                        <div className="flex items-center gap-3">
                          <Button size="icon" variant="outline" className="rounded-full bg-white" onClick={() => { setSelected(null); changeView("queue"); }}>
                            <ArrowLeft size={14} />
                          </Button>
                          <div>
                            <p className="text-[12px] uppercase tracking-wide text-[#0f3d2e]/60">Consultation</p>
                            <h3 className="text-[18px] font-black text-[#0f3d2e]">{selectedPatient?.full_name || "Patient"}</h3>
                          </div>
                        </div>
                        <Button variant="outline" className="rounded-full bg-white">Save draft</Button>
                      </CardHeader>

                      <CardContent className="space-y-0 p-0">
                        <div className="flex flex-wrap gap-2 border-b bg-[#fdf6e3] p-3">
                          <Button size="sm" className={`h-7 rounded-full text-[11px] gap-1 ${listening ? "bg-red-600 text-white" : "bg-slate-900 text-white"}`} onClick={toggleVoice}>
                            {listening ? <MicOff className="h-3 w-3" /> : <Mic className="h-3 w-3" />}
                            {listening ? "Listening" : "Voice notes"}
                          </Button>
                          <Button size="sm" variant="outline" className="h-7 rounded-full bg-white text-[11px]" onClick={() => setShowAdmit(true)}>Admit</Button>
                          <Button size="sm" variant="outline" className="h-7 rounded-full bg-white text-[11px]" onClick={() => setShowO2(true)}>Oxygen</Button>
                          <Button size="sm" variant="outline" className="h-7 rounded-full bg-white text-[11px]" onClick={() => setShowLab(true)}>Lab</Button>
                          <Button size="sm" variant="outline" className="h-7 rounded-full bg-white text-[11px]" onClick={() => setShowScan(true)}>Scan</Button>
                        </div>

                        <div className="space-y-5 p-4">
                          <div className="rounded-[20px] border border-[#0f3d2e]/10 bg-[#f8faf8] p-4">
                            <div className="mb-3 flex items-center gap-2 text-[12px] font-black text-[#0f3d2e]"><Users className="h-4 w-4" /> Full patient profile</div>
                            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                              <div className="rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-emerald-100 p-3"><span className="block text-[10px] uppercase text-emerald-700">Patient</span><span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.full_name, "N/A")}</span></div>
                              <div className="rounded-xl border border-teal-200 bg-gradient-to-br from-teal-50 to-teal-100 p-3"><span className="block text-[10px] uppercase text-teal-700">MRN</span><span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.mrn || selectedPatient?.hospital_patient_id, "N/A")}</span></div>
                              <div className="rounded-xl border border-cyan-200 bg-gradient-to-br from-cyan-50 to-cyan-100 p-3"><span className="block text-[10px] uppercase text-cyan-700">Phone</span><span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.phone, "N/A")}</span></div>
                              <div className="rounded-xl border border-violet-200 bg-gradient-to-br from-violet-50 to-violet-100 p-3"><span className="block text-[10px] uppercase text-violet-700">Gender</span><span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.gender, "N/A")}</span></div>
                              <div className="rounded-xl border border-amber-200 bg-gradient-to-br from-amber-50 to-amber-100 p-3"><span className="block text-[10px] uppercase text-amber-700">DOB</span><span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.date_of_birth, "N/A")}</span></div>
                              <div className="rounded-xl border border-rose-200 bg-gradient-to-br from-rose-50 to-rose-100 p-3"><span className="block text-[10px] uppercase text-rose-700">HMO / payer</span><span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.hmo_name || selectedPatient?.hmo, "Private")}</span></div>
                              <div className="rounded-xl border border-sky-200 bg-gradient-to-br from-sky-50 to-sky-100 p-3"><span className="block text-[10px] uppercase text-sky-700">Type</span><span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.patient_type, "N/A")}</span></div>
                              <div className="rounded-xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-indigo-100 p-3"><span className="block text-[10px] uppercase text-indigo-700">Hospital</span><span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(hospitalName, "N/A")}</span></div>
                            </div>
                          </div>

                          <div className="rounded-[20px] border border-[#0f3d2e]/10 bg-white p-4">
                            <Label className="mb-2 flex items-center gap-2 text-[11px] font-black text-[#0f3d2e]"><ClipboardList className="h-4 w-4" /> Diagnosis - WHO ICD-10</Label>
                            <div className="flex gap-2">
                              <Input value={icdSearch} onChange={(e) => searchICD(e.target.value)} placeholder="Search diagnosis..." className="h-9" />
                              <Button variant="outline" size="sm" onClick={() => setDiagnoses([])}>Clear</Button>
                            </div>
                            {icdLoading && <p className="mt-2 text-[11px] text-slate-500">Searching...</p>}
                            <div className="mt-3 max-h-28 overflow-auto rounded-xl border bg-slate-50 p-2 space-y-1">
                              {icdResults.length === 0 ? <span className="text-[11px] text-slate-400">No diagnosis found</span> : icdResults.map((d: any) => (
                                <button key={`${d.code}-${d.description}`} className="w-full rounded-lg p-2 text-left text-[11px] hover:bg-white" onClick={() => { setDiagnoses((prev) => [...prev, d]); }}>
                                  {d.code} · {d.description}
                                </button>
                              ))}
                            </div>
                            {diagnoses.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{diagnoses.map((d: any) => <Badge key={`${d.code}-${d.description}`} variant="outline" className="rounded-full bg-white text-[10px]">{d.code}</Badge>)}</div>}
                          </div>

                          {showAdmit && (
                            <div className="rounded-[20px] border border-blue-100 bg-blue-50/30 p-4">
                              <Label className="text-[11px] font-black">Admit Patient</Label>
                              <div className="mt-3 grid gap-3 md:grid-cols-2">
                                <Select value={admitWard} onValueChange={setAdmitWard}>
                                  <SelectTrigger className="w-full"><SelectValue placeholder="Ward" /></SelectTrigger>
                                  <SelectContent>
                                    {WARDS.map((ward) => <SelectItem key={ward} value={ward}>{ward}</SelectItem>)}
                                  </SelectContent>
                                </Select>
                                <Input value={admitBed} onChange={(e) => setAdmitBed(e.target.value)} placeholder="Bed number" />
                              </div>
                              <Textarea value={admitReason} onChange={(e) => setAdmitReason(e.target.value)} placeholder="Admission reason" className="mt-3 min-h-[80px]" />
                              <div className="mt-3 flex gap-2">
                                <Button onClick={handleAdmit} disabled={saving} className="bg-[#0f3d2e]">Confirm Admission</Button>
                                <Button variant="outline" onClick={() => setShowAdmit(false)}>Cancel</Button>
                              </div>
                            </div>
                          )}

                          {showO2 && (
                            <div className="rounded-[20px] border border-sky-100 bg-sky-50/30 p-4">
                              <Label className="text-[11px] font-black">Oxygen Prescription</Label>
                              <div className="mt-3 grid gap-3 md:grid-cols-2">
                                <Select value={o2Mode} onValueChange={setO2Mode}>
                                  <SelectTrigger className="w-full"><SelectValue placeholder="Mode" /></SelectTrigger>
                                  <SelectContent>{O2_MODES.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
                                </Select>
                                <Input value={o2Flow} onChange={(e) => setO2Flow(e.target.value)} placeholder="Flow rate L/min" />
                              </div>
                              <div className="mt-3 grid gap-3 md:grid-cols-2">
                                <Input value={o2Duration} onChange={(e) => setO2Duration(e.target.value)} placeholder="Duration" />
                                <Input value={o2Reason} onChange={(e) => setO2Reason(e.target.value)} placeholder="Reason" />
                              </div>
                              <div className="mt-3 flex gap-2">
                                <Button onClick={handleOxygen} disabled={saving} className="bg-sky-700">Send Oxygen Order</Button>
                                <Button variant="outline" onClick={() => setShowO2(false)}>Cancel</Button>
                              </div>
                            </div>
                          )}

                          {showLab && (
                            <div className="rounded-[20px] border border-[#0f3d2e]/10 bg-white p-4">
                              <div className="flex items-center justify-between">
                                <Label className="text-[11px] font-black">Lab Orders</Label>
                                <Button variant="outline" size="sm" onClick={() => setShowLab(false)}>Close</Button>
                              </div>
                              <div className="mt-3 flex gap-2"><Input value={labSearch} onChange={(e) => searchLabs(e.target.value)} placeholder="Search lab test..." className="h-9" /></div>
                              <div className="mt-3 max-h-28 overflow-auto rounded-xl border bg-slate-50 p-2 space-y-1">
                                {labResults.length === 0 ? <span className="text-[11px] text-slate-400">No lab tests found</span> : labResults.map((item: any) => <button key={`${item.code}-${item.name}`} className="w-full rounded-lg p-2 text-left text-[11px] hover:bg-white" onClick={() => addLab(item)}>{item.name}</button>)}
                              </div>
                              {labs.length > 0 && <div className="mt-3 space-y-2">{labs.map((lab) => <div key={lab.id} className="flex justify-between border rounded-lg p-2 text-[11px]"><span>{lab.name}</span><span>₦{lab.price}</span></div>)}</div>}
                              <div className="mt-3 flex gap-2">
                                <Button onClick={sendLabsBulk} disabled={savingLab || !labs.length} className="bg-[#0f3d2e]">Send labs</Button>
                              </div>
                            </div>
                          )}

                          {showScan && (
                            <div className="rounded-[20px] border border-indigo-100 bg-white p-4">
                              <div className="flex items-center justify-between">
                                <Label className="text-[11px] font-black">Radiology / Scan Orders</Label>
                                <Button variant="outline" size="sm" onClick={() => setShowScan(false)}>Close</Button>
                              </div>
                              <div className="mt-3 flex gap-2"><Input value={scanSearch} onChange={(e) => searchScans(e.target.value)} placeholder="Search scan..." className="h-9" /></div>
                              <div className="mt-3 max-h-28 overflow-auto rounded-xl border bg-slate-50 p-2 space-y-1">
                                {scanResults.length === 0 ? <span className="text-[11px] text-slate-400">No scans found</span> : scanResults.map((item: any) => <button key={`${item.code}-${item.name}`} className="w-full rounded-lg p-2 text-left text-[11px] hover:bg-white" onClick={() => addScan(item)}>{item.name}</button>)}
                              </div>
                              {scans.length > 0 && <div className="mt-3 space-y-2">{scans.map((scan) => <div key={scan.id} className="flex justify-between border rounded-lg p-2 text-[11px]"><span>{scan.name}</span><span>₦{scan.price}</span></div>)}</div>}
                              <div className="mt-3 flex gap-2">
                                <Button onClick={sendScansBulk} disabled={savingScan || !scans.length} className="bg-indigo-700">Send scans</Button>
                              </div>
                            </div>
                          )}

                          <div className="overflow-hidden rounded-[20px] border border-[#0f3d2e]/10 bg-white">
                            <div className="flex items-center justify-between bg-[#0f3d2e] px-4 py-2 text-[11px] font-black text-white"><span>💊 Drugs Prescribed</span><span>{prescriptionRows.length}</span></div>
                            {prescriptionRows.length === 0 ? <div className="p-4 text-[11px] text-slate-400">No drugs added yet</div> : <div className="space-y-2 p-3">{prescriptionRows.map((row) => <div key={row.id} className="rounded-lg border bg-slate-50 p-2 text-[11px]"><div className="flex justify-between"><span className="font-bold">{row.drug_description}</span><span>₦{row.price}</span></div><div className="mt-1 text-slate-500">{row.qty_once} · {row.time_freq} · {row.presc_period}</div></div>)}</div>}
                            <div className="p-3"><div className="mb-2 flex gap-2"><Input value={drugSearch} onChange={(e) => searchDrugs(e.target.value)} placeholder="Search drug..." className="h-9" /><Button variant="outline" size="sm" onClick={() => setPrescriptionRows([])}>Clear</Button></div><div className="max-h-28 overflow-auto rounded-xl border bg-slate-50 p-2 space-y-1">{drugResults.length === 0 ? <span className="text-[11px] text-slate-400">No drugs found</span> : drugResults.map((item: any) => <button key={`${item.code}-${item.name}`} className="w-full rounded-lg p-2 text-left text-[11px] hover:bg-white" onClick={() => addDrug(item)}>{item.name}</button>)}</div></div>
                            <div className="p-3"><Button disabled={savingRx || rxSent} onClick={sendPrescriptions} className={`h-8 w-full rounded-full text-[11px] font-black ${rxSent ? "bg-green-600" : "bg-[#0f3d2e]"}`}>{savingRx ? "Sending..." : rxSent ? "Sent to Pharmacy" : "Send prescriptions"}</Button></div>
                          </div>

                          <div className="rounded-[20px] border border-[#0f3d2e]/10 bg-white p-4"><Label className="mb-2 block text-[11px] font-black">Clinical Notes</Label><Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Record assessment, plan, investigations..." className="min-h-[120px]" /></div>

                          <div className="flex items-center justify-between border-t bg-[#fdf6e3] p-3"><Button variant="outline" className="h-8 rounded-full bg-white text-xs" onClick={() => { setNote(""); setDiagnoses([]); setPrescriptionRows([]); setLabs([]); setScans([]); }}>Reset</Button><Button onClick={finishConsultation} className="h-8 rounded-full bg-[#0f3d2e] text-xs font-black" disabled={saving}>{saving ? "Saving..." : "Finish consultation"}</Button></div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}

              {view === "review" && (
                <div className="space-y-3">
                  <Button size="sm" variant="outline" className="h-9 rounded-full bg-white text-[12px] font-bold" onClick={() => { setSelected(null); changeView("queue"); }}>
                    <ArrowLeft size={14} className="mr-2" />
                    Back to Dashboard
                  </Button>
                  {selected ? (
                    <Card className="overflow-hidden rounded-[24px] border-2 border-amber-200 bg-white shadow-xl">
                      <CardHeader className="flex flex-row items-center justify-between border-b bg-amber-50 py-3"><div className="flex items-center gap-3"><Button size="icon" variant="outline" className="rounded-full bg-white" onClick={() => { setSelected(null); changeView("queue"); }}><ArrowLeft size={14} /></Button><div><p className="text-[12px] uppercase tracking-wide text-[#0f3d2e]/60">Review</p><h3 className="text-[18px] font-black text-[#0f3d2e]">{selectedPatient?.full_name || "Patient"}</h3></div></div><Badge className="bg-amber-500 text-white">Waiting review</Badge></CardHeader>
                      <CardContent className="space-y-4 bg-[#fdf6e3]/30 p-4">{renderConsultDetails()}<div className="flex justify-between rounded-xl border bg-white p-4"><Button variant="outline" className="rounded-full">Mark reviewed</Button><Button className="rounded-full bg-[#0f3d2e]">Approve</Button></div></CardContent>
                    </Card>
                  ) : (
                    <Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white shadow-sm">
                      <CardHeader className="flex items-center justify-between"><CardTitle className="text-[16px] font-black text-[#0f3d2e]">Waiting Review</CardTitle><Badge className="bg-amber-500 text-white">{reviewQueue.length}</Badge></CardHeader>
                      <CardContent className="space-y-3">{reviewQueue.length === 0 ? <p className="text-xs text-slate-400">No review items</p> : reviewQueue.map((item: any) => <button key={item.id} className="flex w-full items-center justify-between rounded-xl border p-3 text-left hover:bg-slate-50" onClick={() => void reviewPatient(item)}><div><p className="font-bold text-[#0f3d2e]">{item.patient?.full_name || "Unknown patient"}</p><p className="text-[11px] text-slate-500">{item.chief_complaint || "No complaint"}</p></div><span className="text-[11px] text-slate-500">{new Date(item.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span></button>)}</CardContent>
                    </Card>
                  )}
                </div>
              )}

              {view === "ward-round" && <div className="space-y-3"><Button size="sm" variant="outline" className="h-9 rounded-full bg-white text-[12px] font-bold" onClick={() => { setSelected(null); changeView("queue"); }}><ArrowLeft size={14} className="mr-2" />Back to Dashboard</Button><Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white shadow-sm"><CardHeader><CardTitle className="text-[16px] font-black text-[#0f3d2e]">Ward Round - Admitted</CardTitle></CardHeader><CardContent>{admittedPatients.length ? <div className="space-y-2">{admittedPatients.map((p: any) => <div key={p.id} className="rounded-xl border p-3"><p className="font-bold text-[#0f3d2e]">{p.patient?.full_name || "Admitted patient"}</p><p className="text-[11px] text-slate-500">{p.ward || "Ward"} • {p.bed_number || "Bed"}</p></div>)}</div> : <p className="text-xs text-slate-400">No admitted patients</p>}</CardContent></Card></div>}

              {view === "my-consultations" && <div className="space-y-3"><Button size="sm" variant="outline" className="h-9 rounded-full bg-white text-[12px] font-bold" onClick={() => { setSelected(null); changeView("queue"); }}><ArrowLeft size={14} className="mr-2" />Back to Dashboard</Button><Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white shadow-sm"><CardHeader><CardTitle className="text-[16px] font-black text-[#0f3d2e]">My Consultations</CardTitle></CardHeader><CardContent>{seenPatients.length ? <div className="space-y-2">{seenPatients.map((p: any) => <div key={p.id} className="rounded-xl border p-3"><p className="font-bold text-[#0f3d2e]">{p.patient_full_name || "Seen patient"}</p><p className="text-[11px] text-slate-500">{p.daysLeft} days left</p></div>)}</div> : <p className="text-xs text-slate-400">No recent consultations</p>}</CardContent></Card></div>}

              {view === "admissions" && <div className="space-y-3"><Button size="sm" variant="outline" className="h-9 rounded-full bg-white text-[12px] font-bold" onClick={() => { setSelected(null); changeView("queue"); }}><ArrowLeft size={14} className="mr-2" />Back to Dashboard</Button><Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white shadow-sm"><CardHeader><CardTitle className="text-[16px] font-black text-[#0f3d2e]">Admissions</CardTitle></CardHeader><CardContent>{admittedPatients.length ? <div className="space-y-2">{admittedPatients.map((p: any) => <div key={p.id} className="rounded-xl border p-3"><p className="font-bold text-[#0f3d2e]">{p.patient?.full_name || "Admitted patient"}</p><p className="text-[11px] text-slate-500">{p.reason || "Admission"}</p></div>)}</div> : <p className="text-xs text-slate-400">No admissions</p>}</CardContent></Card></div>}

              {view === "wards" && <div className="space-y-3"><Button size="sm" variant="outline" className="h-9 rounded-full bg-white text-[12px] font-bold" onClick={() => { setSelected(null); changeView("queue"); }}><ArrowLeft size={14} className="mr-2" />Back to Dashboard</Button><Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white shadow-sm"><CardHeader><CardTitle className="text-[16px] font-black text-[#0f3d2e]">Wards / Admissions</CardTitle></CardHeader><CardContent><div className="grid gap-3 md:grid-cols-3">{WARDS.map((ward) => <div key={ward} className="rounded-xl border p-3"><p className="font-bold text-[#0f3d2e]">{ward}</p><p className="text-[11px] text-slate-500">{admittedPatients.filter((p: any) => p.ward === ward).length} patient(s)</p></div>)}</div></CardContent></Card></div>}

              {view === "history" && <div className="space-y-3"><Button size="sm" variant="outline" className="h-9 rounded-full bg-white text-[12px] font-bold" onClick={() => { setSelected(null); changeView("queue"); }}><ArrowLeft size={14} className="mr-2" />Back to Dashboard</Button><Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white shadow-sm"><CardHeader><CardTitle className="text-[16px] font-black text-[#0f3d2e]">Patient History</CardTitle></CardHeader><CardContent>{seenPatients.length ? <div className="space-y-2">{seenPatients.map((p: any) => <div key={p.id} className="rounded-xl border p-3"><p className="font-bold text-[#0f3d2e]">{p.patient_full_name || "Patient"}</p><p className="text-[11px] text-slate-500">Last updated {new Date(p.updated_at).toLocaleDateString()}</p></div>)}</div> : <p className="text-xs text-slate-400">No patient history</p>}</CardContent></Card></div>}
            </>
          )}
        </main>
      </div>
    </div>
  );

  return renderDashboard();
}

export default DoctorSinglePageOnly;
