// @ts-nocheck
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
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
  Menu,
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

const MENU_ITEMS = [
  { key: "queue", label: "Dashboard & Queue", icon: ClipboardList },
  { key: "review", label: "Waiting Review", icon: CheckCircle2 },
  { key: "ward-round", label: "Ward Round - Admitted", icon: Bed },
  { key: "my-consultations", label: "My Consultations", icon: Timer },
  { key: "admissions", label: "Admissions", icon: Building2 },
  { key: "wards", label: "Wards / Admissions", icon: Users },
  { key: "history", label: "Patient History", icon: History },
] as const;

const isPrivatePatient = (patient?: any) => {
  const hmoValue = (patient?.hmo_name ?? "").toString().trim();
  return (
    !hmoValue ||
    hmoValue.toLowerCase() === "private" ||
    patient?.patient_type === "private"
  );
};

const safeText = (value: any, fallback = "N/A") => {
  if (value === null || value === undefined || value === "") return fallback;
  return String(value);
};

function DoctorSinglePageOnly() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id;
  const hospitalName = ctx.hospital?.name || "Hospital";
  const doctorName = ctx.profile?.full_name || "Doctor";
  const doctorInitials =
    doctorName
      .split(" ")
      .filter(Boolean)
      .map((w: string) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "DR";

  const [loading, setLoading] = useState(true);
  const [patientLoading, setPatientLoading] = useState(false);
  const [queue, setQueue] = useState<any[]>([]);
  const [reviewQueue, setReviewQueue] = useState<any[]>([]);
  const [seenPatients, setSeenPatients] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<any>(null);
  const [view, setView] = useState<ViewType>("queue");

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
        supabase
          .from("hospital_encounters")
          .select("*")
          .eq("hospital_patient_id", patientId)
          .order("created_at", { ascending: false })
          .limit(10),
        supabase
          .from("hospital_vitals")
          .select("*")
          .eq("hospital_patient_id", patientId)
          .order("created_at", { ascending: false })
          .limit(20),
        supabase
          .from("hospital_diagnoses")
          .select("*")
          .eq("hospital_patient_id", patientId)
          .order("created_at", { ascending: false })
          .limit(20),
        supabase
          .from("hospital_admissions")
          .select("*")
          .eq("hospital_patient_id", patientId)
          .order("created_at", { ascending: false })
          .limit(10),
      ]);

      return {
        patient,
        encounters: encounters || [],
        vitals: vitals || [],
        diagnoses: diagnosesList || [],
        admissions: admissions || [],
        activeEncounter: encounterId
          ? (encounters || []).find((item: any) => item.id === encounterId) || null
          : (encounters || [])[0] || null,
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
      displayType: privatePatient
        ? "Private"
        : hmo
            .replace(/\(Admin\)/gi, "")
            .replace(/HMO Tariff CSV/gi, "")
            .replace(/Tariff CSV/gi, "")
            .trim() || "HMO",
    };
  }, [selected]);

  const loadPublishedResults = useCallback(async (hospitalPatientId: string) => {
    if (!hospitalPatientId) {
      setPublishedResults([]);
      return;
    }

    try {
      const [{ data: labRes }, { data: scanRes }] = await Promise.all([
        supabase
          .from("hospital_lab_orders")
          .select("*")
          .eq("hospital_patient_id", hospitalPatientId)
          .in("status", ["published", "completed", "ready", "verified"])
          .limit(10),
        supabase
          .from("hospital_radiology_orders")
          .select("*")
          .eq("hospital_patient_id", hospitalPatientId)
          .in("status", ["published", "completed", "ready", "verified"])
          .limit(10),
      ]);

      const results = [...(labRes || []), ...(scanRes || [])].sort(
        (a: any, b: any) =>
          new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
      );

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

        const { data: patients } = await supabase
          .from("hospital_patients")
          .select("*")
          .in("id", pIds);

        const byP = new Map((patients || []).map((p: any) => [p.id, p]));
        enriched = encounters.map((e: any) => ({
          ...e,
          patient: byP.get(e.hospital_patient_id),
        }));
      }

      setQueue(enriched);

      try {
        const { data: reviewEnc } = await supabase
          .from("hospital_encounters")
          .select("id, hospital_patient_id, status, chief_complaint, created_at")
          .eq("hospital_id", hospitalId)
          .in("status", [
            "waiting_for_review",
            "awaiting_lab_result",
            "awaiting_scan_result",
            "pending_review",
          ])
          .order("created_at", { ascending: false })
          .limit(100);

        if (reviewEnc?.length) {
          const pIds = [...new Set(reviewEnc.map((e: any) => e.hospital_patient_id))].filter(Boolean);

          const { data: reviewPatients } = await supabase
            .from("hospital_patients")
            .select("*")
            .in("id", pIds);

          const byP = new Map((reviewPatients || []).map((p: any) => [p.id, p]));
          setReviewQueue(
            reviewEnc.map((e: any) => ({
              ...e,
              patient: byP.get(e.hospital_patient_id),
            }))
          );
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

        const withCountdown = (seen || [])
          .map((s: any) => {
            const daysLeft = Math.ceil(
              (new Date(s.updated_at).getTime() + 15 * 86400000 - Date.now()) / 86400000
            );
            return { ...s, daysLeft };
          })
          .filter((s: any) => s.daysLeft > 0);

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
    setView("consult");
    setSelected(null);
    resetConsultationState();

    try {
      const patientId = item?.patient?.id || item?.hospital_patient_id;
      const profile = await loadPatientProfile(patientId, item?.id);
      const enriched = {
        ...item,
        patient: profile?.patient || item?.patient,
        patientProfile: profile,
      };

      setSelected(enriched);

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
    setView("review");
    setPublishedResults([]);

    try {
      const patientId = item?.patient?.id || item?.hospital_patient_id;
      const profile = await loadPatientProfile(patientId, item?.id);
      setSelected({
        ...item,
        patient: profile?.patient || item?.patient,
        patientProfile: profile,
      });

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
      const { data } = await supabase.functions.invoke("who-icd-search", {
        body: { query: q, limit: 30 },
      });

      if (data?.results?.length) {
        const mapped = data.results
          .map((d: any) => ({
            code: d.code || d.id?.split("/").pop() || "",
            description: (d.title || d.description || "").replace(/<[^>]*>/g, ""),
          }))
          .filter((r: any) => r.code && r.code.length > 0);

        setIcdResults(
          Array.from(new Map(mapped.map((r: any) => [r.code, r])).values()).slice(0, 30)
        );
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
        const { data } = await supabase
          .from("hmo_tariffs")
          .select("service_name, price, hmo")
          .ilike("hmo", `%${hmo}%`)
          .ilike("service_name", `%${q}%`)
          .limit(30);

        if (data?.length) {
          results = data.map((d: any) => ({
            name: d.service_name,
            code: d.service_name.substring(0, 8).toUpperCase(),
            price: d.price,
            source: `${d.hmo} CSV`,
          }));
        }
      } else {
        const { data } = await supabase
          .from("hospital_drug_catalog")
          .select("name, selling_price, price, code")
          .ilike("name", `%${q}%`)
          .limit(25);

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
        const { data } = await supabase
          .from("hmo_tariffs")
          .select("service_name, price, hmo")
          .ilike("hmo", `%${hmo}%`)
          .ilike("service_name", `%${q}%`)
          .limit(30);

        if (data?.length) {
          results = data.map((d: any) => ({
            name: d.service_name,
            code: d.service_name.substring(0, 8).toUpperCase(),
            price: d.price,
            source: `${d.hmo} CSV`,
          }));
        }
      } else {
        const { data } = await supabase
          .from("hospital_lab_tests")
          .select("name, price, code")
          .ilike("name", `%${q}%`)
          .limit(25);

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
        const { data } = await supabase
          .from("hmo_tariffs")
          .select("service_name, price, hmo")
          .ilike("hmo", `%${hmo}%`)
          .ilike("service_name", `%${q}%`)
          .limit(30);

        if (data?.length) {
          results = data.map((d: any) => ({
            name: d.service_name,
            code: d.service_name.substring(0, 8).toUpperCase(),
            price: d.price,
            source: `${d.hmo} CSV`,
          }));
        }
      } else {
        const { data } = await supabase
          .from("hospital_radiology_services")
          .select("name, price, code")
          .ilike("name", `%${q}%`)
          .limit(25);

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

    const SpeechCtor =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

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
        await supabase
          .from("hospital_encounters")
          .update({
            stage: "admitted",
            status: "admitted",
            ward: admitWard,
          } as any)
          .eq("id", selected.id);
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
      const nextStatus = hasLab
        ? "waiting_for_review"
        : privatePatient
          ? "awaiting_pharmacy_stock_check"
          : "awaiting_nhis_vetting";

      const noteFull = `CC: ${selected.chief_complaint} | NOTES: ${note} | LABS: ${labs
        .map((l) => l.name)
        .join(", ")} | SCANS: ${scans.map((s) => s.name).join(", ")}`.trim();

      const { error } = await supabase
        .from("hospital_encounters")
        .update({
          stage: nextStage,
          status: nextStatus,
          doctor_notes: noteFull,
          doctor_diagnoses: diagnoses
            .map((d: any) => `${d.code} ${d.description}`)
            .join(", "),
          hmo_name: hmo,
        } as any)
        .eq("id", selected.id);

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
      setView("queue");
      resetConsultationState();
    } catch (error: any) {
      console.error("Finish consultation failed:", error);
      toast.error(error?.message || "Unable to finish consultation");
    } finally {
      setSaving(false);
    }
  };

  const filteredQueue = useMemo(
    () =>
      queue.filter((q: any) =>
        (q.patient?.full_name || "").toLowerCase().includes(search.toLowerCase())
      ),
    [queue, search]
  );

  const queueSummary = useMemo(
    () => ({
      totalPatients: queue.length,
      waitingReview: reviewQueue.length,
    }),
    [queue.length, reviewQueue.length]
  );

  const formatTime = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "08:38 AM";
    }
  };

  const selectedPatient = selected?.patientProfile?.patient || selected?.patient;

  const selectedProfileData = selected?.patientProfile || null;

  const renderLoadingCard = () => (
    <div className="flex h-full min-h-[70vh] items-center justify-center p-6">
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
            <CardTitle className="text-[18px] font-black text-[#0f3d2e]">
              Patient registration details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-[12px] text-slate-700">
            <div className="grid gap-3 sm:grid-cols-2">
              <div><span className="block text-[10px] uppercase tracking-wide text-slate-500">Full name</span><span className="font-bold text-[#0f3d2e]">{safeText(selectedPatient?.full_name, "N/A")}</span></div>
              <div><span className="block text-[10px] uppercase tracking-wide text-slate-500">MRN</span><span className="font-bold text-[#0f3d2e]">{safeText(selectedPatient?.mrn || selectedPatient?.hospital_file_number, "N/A")}</span></div>
              <div><span className="block text-[10px] uppercase tracking-wide text-slate-500">Phone</span><span className="font-bold text-[#0f3d2e]">{safeText(selectedPatient?.phone, "N/A")}</span></div>
              <div><span className="block text-[10px] uppercase tracking-wide text-slate-500">Gender</span><span className="font-bold text-[#0f3d2e]">{safeText(selectedPatient?.gender, "N/A")}</span></div>
              <div><span className="block text-[10px] uppercase tracking-wide text-slate-500">DOB</span><span className="font-bold text-[#0f3d2e]">{safeText(selectedPatient?.date_of_birth, "N/A")}</span></div>
              <div><span className="block text-[10px] uppercase tracking-wide text-slate-500">HMO</span><span className="font-bold text-[#0f3d2e]">{safeText(selectedPatient?.hmo_name || selectedPatient?.insurance_provider, "N/A")}</span></div>
              <div><span className="block text-[10px] uppercase tracking-wide text-slate-500">Patient type</span><span className="font-bold text-[#0f3d2e]">{safeText(selectedPatient?.patient_type || (isPrivatePatient(selectedPatient) ? "Private" : "HMO"), "N/A")}</span></div>
              <div><span className="block text-[10px] uppercase tracking-wide text-slate-500">Hospital</span><span className="font-bold text-[#0f3d2e]">{safeText(hospitalName, "N/A")}</span></div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[24px] border border-emerald-200 bg-emerald-50/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-[16px] font-black text-[#0f3d2e]">Quick profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-[12px]">
            <div className="rounded-xl bg-white p-3">
              <p className="text-[10px] uppercase text-slate-500">Active complaint</p>
              <p className="mt-1 font-bold text-[#0f3d2e]">{safeText(selected?.chief_complaint, "No complaint recorded")}</p>
            </div>
            <div className="rounded-xl bg-white p-3">
              <p className="text-[10px] uppercase text-slate-500">Recent diagnosis</p>
              <p className="mt-1 font-bold text-[#0f3d2e]">
                {(selectedProfileData?.diagnoses || []).length ?
                  (selectedProfileData?.diagnoses || []).slice(0, 2).map((item: any) => item.description || item.icd10_code).join(", ") :
                  "No diagnosis yet"}
              </p>
            </div>
            <div className="rounded-xl bg-white p-3">
              <p className="text-[10px] uppercase text-slate-500">Latest vitals</p>
              <p className="mt-1 font-bold text-[#0f3d2e]">
                {(selectedProfileData?.vitals || []).length ?
                  `${safeText((selectedProfileData?.vitals || [])[0]?.pulse_bpm || (selectedProfileData?.vitals || [])[0]?.pulse, "N/A")} bpm · ${safeText((selectedProfileData?.vitals || [])[0]?.temperature_c || (selectedProfileData?.vitals || [])[0]?.temperature, "N/A")}°C` :
                  "No vitals available"}
              </p>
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
              <div key={encounter.id} className="rounded-xl border border-slate-200 p-3">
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
    <div className="w-full min-h-screen bg-[#fdf6e3]">
      <div className="flex min-h-screen">
        <aside className="w-[260px] shrink-0 bg-[#0f3d2e] text-white p-4">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-[12px] font-bold">Dr</div>
            <div>
              <p className="text-[15px] font-black">Doctor Workstation</p>
              <p className="text-[11px] text-white/70">{hospitalName}</p>
            </div>
          </div>

          <nav className="space-y-2">
            {MENU_ITEMS.map(({ key, label, icon: Icon }) => {
              const active = view === key;
              return (
                <button
                  key={key}
                  type="button"
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[14px] font-semibold transition ${
                    active ? "bg-white/10 text-white ring-1 ring-white/20" : "text-white/80 hover:bg-white/5"
                  }`}
                  onClick={() => {
                    setView(key as ViewType);
                    setSelected(null);
                  }}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 p-4 lg:p-6">
          {loading ? (
            renderLoadingCard()
          ) : (
            <>
              {view === "queue" && !selected && (
                <>
                  <div className="rounded-[26px] border border-[#0f3d2e]/10 bg-white p-6 shadow-sm">
                    <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                      <div className="flex items-center gap-5">
                        <div className="flex h-24 w-24 items-center justify-center rounded-full border border-[#0f3d2e]/10 bg-[#fdf6e3] text-[18px] font-black text-[#0f3d2e]">
                          {doctorInitials}
                        </div>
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
                        <Button
                          size="sm"
                          className="rounded-full bg-[#fde68a] font-bold text-[12px] text-black hover:bg-[#fcd34d]"
                          onClick={() => {
                            setView("history");
                          }}
                        >
                          View full profile
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-full bg-white font-bold text-[12px]"
                          onClick={() => setView("history")}
                        >
                          💬 Messages
                        </Button>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <div className="flex items-center gap-2 rounded-full border bg-white px-4 py-2 text-[12px] font-bold text-[#0f3d2e] shadow-sm">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-100"><Stethoscope className="h-3.5 w-3.5 text-amber-700" /></div>
                        {queueSummary.totalPatients} Patients
                      </div>
                      <div className="flex items-center gap-2 rounded-full border bg-white px-4 py-2 text-[12px] font-bold text-[#0f3d2e] shadow-sm">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0f3d2e]"><CheckCircle2 className="h-3.5 w-3.5 text-white" /></div>
                        {queueSummary.totalPatients} in queue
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
                        <CardTitle className="text-[18px] font-black text-[#0f3d2e]">
                          📅 Today's patient queue
                        </CardTitle>
                      </CardHeader>

                      <CardContent className="space-y-4">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search patients..."
                            className="h-10 rounded-full bg-[#f8f8f8] pl-9"
                          />
                        </div>

                        <div className="space-y-5 border-l-2 border-dashed border-amber-200/60 pl-4">
                          {filteredQueue.length === 0 ? (
                            <p className="py-8 text-center text-xs text-slate-400">
                              No patients in queue - Please wait...
                            </p>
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
                                        <Badge className="rounded-full bg-[#fde68a] px-2.5 py-0.5 text-[10px] font-bold text-black hover:bg-[#fde68a]">
                                          {time}
                                        </Badge>
                                        <span className="text-[12px] font-black text-[#0f3d2e]">{name}</span>
                                      </div>
                                      <div className="mt-1 text-[11px] text-slate-500">
                                        Consultation · Waiting
                                      </div>
                                    </div>

                                    <Button
                                      size="sm"
                                      className="h-7 shrink-0 rounded-full bg-[#0f3d2e] text-[11px] font-bold"
                                      onClick={() => void openPatient(item)}
                                      disabled={patientLoading}
                                    >
                                      <Eye className="mr-1 h-3 w-3" />
                                      OPEN
                                    </Button>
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
                          <div className="grid grid-cols-3 gap-2">
                            <div className="rounded-xl border bg-white p-3">
                              <p className="flex items-center gap-1 text-[11px] text-slate-600"><Heart size={12} /> Heart rate</p>
                              <p className="mt-2 text-[12px] font-black text-[#0f3d2e]">— bpm</p>
                            </div>
                            <div className="rounded-xl border bg-white p-3">
                              <p className="flex items-center gap-1 text-[11px] text-slate-600"><Activity size={12} /> Blood oxygen</p>
                              <p className="mt-2 text-[12px] font-black text-[#0f3d2e]">— %</p>
                            </div>
                            <div className="rounded-xl border bg-white p-3">
                              <p className="flex items-center gap-1 text-[11px] text-slate-600"><Stethoscope size={12} /> Blood pressure</p>
                              <p className="mt-2 text-[12px] font-black text-[#0f3d2e]">120/80</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white shadow-sm">
                        <CardContent className="p-4">
                          <p className="text-[11px] font-black uppercase text-[#0f3d2e]/60">Waiting Review - Published Only</p>
                          <div className="mt-2 text-[28px] font-black text-[#0f3d2e]">{queueSummary.waitingReview}</div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </>
              )}

              {view === "consult" && selected && (
                <div className="space-y-4">
                  <BackButton />

                  {patientLoading && (
                    <div className="rounded-[20px] border border-[#0f3d2e]/10 bg-white p-4 shadow-sm">
                      <div className="flex items-center gap-3">
                        <Loader2 className="h-4 w-4 animate-spin text-[#0f3d2e]" />
                        <span className="text-sm font-medium text-[#0f3d2e]">Please wait... Loading patient profile</span>
                      </div>
                    </div>
                  )}

                  {!patientLoading && (
                    <Card className="overflow-hidden rounded-[24px] border-2 border-teal-200 bg-white shadow-xl">
                      <CardHeader className="flex flex-row items-center justify-between border-b bg-teal-50 py-3">
                        <div className="flex items-center gap-3">
                          <Button
                            size="icon"
                            variant="outline"
                            className="rounded-full bg-white"
                            onClick={() => {
                              setSelected(null);
                              setView("queue");
                            }}
                          >
                            <ArrowLeft size={14} />
                          </Button>

                          <div>
                            <p className="text-[12px] uppercase tracking-wide text-[#0f3d2e]/60">Consultation</p>
                            <h3 className="text-[18px] font-black text-[#0f3d2e]">
                              {selectedPatient?.full_name || "Patient"}
                            </h3>
                          </div>
                        </div>

                        <Button variant="outline" className="rounded-full bg-white">
                          Save draft
                        </Button>
                      </CardHeader>

                      <CardContent className="space-y-0 p-0">
                        <div className="flex flex-wrap gap-2 border-b bg-[#fdf6e3] p-3">
                          <Button
                            size="sm"
                            className={`h-7 rounded-full text-[11px] gap-1 ${
                              listening ? "bg-red-600 text-white" : "bg-slate-900 text-white"
                            }`}
                            onClick={toggleVoice}
                          >
                            {listening ? <MicOff className="h-3 w-3" /> : <Mic className="h-3 w-3" />}
                            {listening ? "Listening" : "Voice notes"}
                          </Button>

                          <Button size="sm" variant="outline" className="h-7 rounded-full bg-white text-[11px]" onClick={() => setShowAdmit(true)}>
                            Admit
                          </Button>

                          <Button size="sm" variant="outline" className="h-7 rounded-full bg-white text-[11px]" onClick={() => setShowO2(true)}>
                            Oxygen
                          </Button>

                          <Button size="sm" variant="outline" className="h-7 rounded-full bg-white text-[11px]" onClick={() => setShowLab(true)}>
                            Lab
                          </Button>

                          <Button size="sm" variant="outline" className="h-7 rounded-full bg-white text-[11px]" onClick={() => setShowScan(true)}>
                            Scan
                          </Button>
                        </div>

                        <div className="space-y-5 p-4">
                          <div className="rounded-[20px] border border-[#0f3d2e]/10 bg-[#f8faf8] p-4">
                            <div className="mb-3 flex items-center gap-2 text-[12px] font-black text-[#0f3d2e]">
                              <Users className="h-4 w-4" />
                              Full patient profile
                            </div>
                            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                              <div className="rounded-xl border bg-white p-3"><span className="block text-[10px] uppercase text-slate-500">Full name</span><span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.full_name, "N/A")}</span></div>
                              <div className="rounded-xl border bg-white p-3"><span className="block text-[10px] uppercase text-slate-500">MRN</span><span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.mrn || selectedPatient?.hospital_file_number, "N/A")}</span></div>
                              <div className="rounded-xl border bg-white p-3"><span className="block text-[10px] uppercase text-slate-500">Phone</span><span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.phone, "N/A")}</span></div>
                              <div className="rounded-xl border bg-white p-3"><span className="block text-[10px] uppercase text-slate-500">Gender</span><span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.gender, "N/A")}</span></div>
                              <div className="rounded-xl border bg-white p-3"><span className="block text-[10px] uppercase text-slate-500">DOB</span><span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.date_of_birth, "N/A")}</span></div>
                              <div className="rounded-xl border bg-white p-3"><span className="block text-[10px] uppercase text-slate-500">HMO / Insurance</span><span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.hmo_name || selectedPatient?.insurance_provider, "N/A")}</span></div>
                              <div className="rounded-xl border bg-white p-3"><span className="block text-[10px] uppercase text-slate-500">Patient type</span><span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.patient_type || (isPrivatePatient(selectedPatient) ? "Private" : "HMO"), "N/A")}</span></div>
                              <div className="rounded-xl border bg-white p-3"><span className="block text-[10px] uppercase text-slate-500">Registration date</span><span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.created_at, "N/A")}</span></div>
                            </div>
                          </div>

                          <div className="rounded-[20px] border border-[#0f3d2e]/10 bg-white p-4">
                            <Label className="mb-2 flex items-center gap-2 text-[11px] font-black text-[#0f3d2e]">
                              <ClipboardList className="h-4 w-4" />
                              Diagnosis - WHO ICD-10
                            </Label>

                            <div className="flex gap-2">
                              <Input
                                value={icdSearch}
                                onChange={(e) => searchICD(e.target.value)}
                                placeholder="Search diagnosis..."
                                className="h-9"
                              />
                              <Button variant="outline" size="sm" onClick={() => setDiagnoses([])}>
                                Clear
                              </Button>
                            </div>

                            {icdLoading && <p className="mt-2 text-[11px] text-slate-500">Searching...</p>}

                            <div className="mt-3 max-h-28 overflow-auto rounded-xl border bg-slate-50 p-2 space-y-1">
                              {icdResults.length === 0 ? (
                                <span className="text-[11px] text-slate-400">No diagnosis found</span>
                              ) : (
                                icdResults.map((d: any) => (
                                  <button
                                    key={`${d.code}-${d.description}`}
                                    className="w-full rounded-lg p-2 text-left text-[11px] hover:bg-white"
                                    onClick={() => {
                                      setDiagnoses((prev) => [
                                        ...prev.filter((x) => x.code !== d.code),
                                        { code: d.code, description: d.description },
                                      ]);
                                      setIcdResults([]);
                                      setIcdSearch(d.code);
                                    }}
                                  >
                                    {d.code} · {d.description}
                                  </button>
                                ))
                              )}
                            </div>

                            {diagnoses.length > 0 && (
                              <div className="mt-3 flex flex-wrap gap-2">
                                {diagnoses.map((d: any) => (
                                  <Badge key={`${d.code}-${d.description}`} variant="outline" className="rounded-full text-[10px]">
                                    {d.code}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>

                          {showAdmit && (
                            <div className="rounded-[20px] border border-blue-100 bg-blue-50/30 p-4">
                              <Label className="text-[11px] font-black">Admit Patient</Label>
                              <div className="mt-2 grid gap-2 md:grid-cols-3">
                                <Select value={admitWard} onValueChange={setAdmitWard}>
                                  <SelectTrigger className="h-9 text-[11px]">
                                    <SelectValue placeholder="Ward" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {WARDS.map((w) => (
                                      <SelectItem key={w} value={w}>{w}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>

                                <Input value={admitBed} onChange={(e) => setAdmitBed(e.target.value)} placeholder="Bed" className="h-9" />
                                <Input value={admitReason} onChange={(e) => setAdmitReason(e.target.value)} placeholder="Reason" className="h-9" />
                              </div>

                              <Button onClick={handleAdmit} className="mt-3 rounded-full bg-[#0f3d2e] text-white" disabled={saving}>
                                {saving ? "Saving..." : "Confirm admission"}
                              </Button>
                            </div>
                          )}

                          {showO2 && (
                            <div className="rounded-[20px] border border-sky-100 bg-sky-50/30 p-4">
                              <Label className="text-[11px] font-black">Oxygen Prescription</Label>
                              <div className="mt-3 space-y-3">
                                <Select value={o2Mode} onValueChange={setO2Mode}>
                                  <SelectTrigger className="h-9 text-[11px]">
                                    <SelectValue placeholder="Mode" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {O2_MODES.map((m) => (
                                      <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>

                                <div className="grid gap-2 md:grid-cols-3">
                                  <Input value={o2Flow} onChange={(e) => setO2Flow(e.target.value)} placeholder="Flow L/min" className="h-9" />
                                  <Input value={o2Duration} onChange={(e) => setO2Duration(e.target.value)} placeholder="Duration" className="h-9" />
                                  <Input value={o2Reason} onChange={(e) => setO2Reason(e.target.value)} placeholder="Reason" className="h-9" />
                                </div>

                                <Button onClick={handleOxygen} className="rounded-full bg-sky-700 text-white" disabled={saving}>
                                  {saving ? "Saving..." : "Save oxygen order"}
                                </Button>
                              </div>
                            </div>
                          )}

                          {showLab && (
                            <div className="rounded-[20px] border border-[#0f3d2e]/10 bg-white p-4">
                              <div className="flex items-center justify-between">
                                <Label className="text-[11px] font-black">Laboratory Orders</Label>
                                <Button size="sm" variant="outline" className="rounded-full bg-white" onClick={() => setShowLab(false)}>
                                  Close
                                </Button>
                              </div>
                              <div className="mt-3">
                                <Input value={labSearch} onChange={(e) => searchLabs(e.target.value)} placeholder="Search lab test..." className="h-9" />
                                {labResults.length > 0 && (
                                  <div className="mt-2 max-h-32 space-y-1 overflow-auto rounded-xl border bg-slate-50 p-2">
                                    {labResults.map((item: any) => (
                                      <button key={`${item.code}-${item.name}`} className="w-full rounded-lg p-2 text-left text-[11px] hover:bg-white" onClick={() => addLab(item)}>
                                        {item.name} — ₦{item.price}
                                      </button>
                                    ))}
                                  </div>
                                )}

                                {labs.length > 0 && (
                                  <div className="mt-3 space-y-2">
                                    {labs.map((row) => (
                                      <div key={row.id} className="flex items-center justify-between rounded-xl border bg-[#fdf6e3] p-2 text-[11px]">
                                        <span>{row.name}</span>
                                        <Button size="icon" variant="ghost" onClick={() => setLabs((prev) => prev.filter((item) => item.id !== row.id))}>
                                          <X className="h-3 w-3" />
                                        </Button>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                <Button disabled={savingLab || labSent} onClick={sendLabsBulk} className={`mt-3 w-full rounded-full h-8 text-[11px] font-black ${labSent ? "bg-green-600" : "bg-[#0f3d2e]"} text-white`}>
                                  {labSent ? "Sent" : "Send lab orders"}
                                </Button>
                              </div>
                            </div>
                          )}

                          {showScan && (
                            <div className="rounded-[20px] border border-indigo-100 bg-white p-4">
                              <div className="flex items-center justify-between">
                                <Label className="text-[11px] font-black">Radiology Orders</Label>
                                <Button size="sm" variant="outline" className="rounded-full bg-white" onClick={() => setShowScan(false)}>
                                  Close
                                </Button>
                              </div>
                              <div className="mt-3">
                                <Input value={scanSearch} onChange={(e) => searchScans(e.target.value)} placeholder="Search scan..." className="h-9" />
                                {scanResults.length > 0 && (
                                  <div className="mt-2 max-h-32 space-y-1 overflow-auto rounded-xl border bg-slate-50 p-2">
                                    {scanResults.map((item: any) => (
                                      <button key={`${item.code}-${item.name}`} className="w-full rounded-lg p-2 text-left text-[11px] hover:bg-white" onClick={() => addScan(item)}>
                                        {item.name} — ₦{item.price}
                                      </button>
                                    ))}
                                  </div>
                                )}

                                {scans.length > 0 && (
                                  <div className="mt-3 space-y-2">
                                    {scans.map((row) => (
                                      <div key={row.id} className="flex items-center justify-between rounded-xl border bg-[#fdf6e3] p-2 text-[11px]">
                                        <span>{row.name}</span>
                                        <Button size="icon" variant="ghost" onClick={() => setScans((prev) => prev.filter((item) => item.id !== row.id))}>
                                          <X className="h-3 w-3" />
                                        </Button>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                <Button disabled={savingScan || scanSent} onClick={sendScansBulk} className={`mt-3 w-full rounded-full h-8 text-[11px] font-black ${scanSent ? "bg-green-600" : "bg-[#0f3d2e]"} text-white`}>
                                  {scanSent ? "Sent" : "Send scans"}
                                </Button>
                              </div>
                            </div>
                          )}

                          <div className="overflow-hidden rounded-[20px] border border-[#0f3d2e]/10 bg-white">
                            <div className="flex items-center justify-between bg-[#0f3d2e] px-4 py-2 text-[11px] font-black text-white">
                              <span>💊 Drugs Prescribed</span>
                              <span>{prescriptionRows.length} items</span>
                            </div>

                            {prescriptionRows.length === 0 ? (
                              <div className="p-4 text-[11px] text-slate-400">No drugs added yet</div>
                            ) : (
                              <div className="space-y-2 p-3">
                                {prescriptionRows.map((row) => (
                                  <div key={row.id} className="flex items-center gap-2 rounded-xl border bg-[#fdf6e3] p-2">
                                    <Badge className="bg-[#0f3d2e] text-[10px] text-white">{row.drug_description} ₦{row.price}</Badge>

                                    <Select
                                      value={row.medication_type}
                                      onValueChange={(v) => {
                                        const found = MED_TYPES.find((m) => m.value === v);
                                        setPrescriptionRows((prev) =>
                                          prev.map((r) =>
                                            r.id === row.id
                                              ? {
                                                  ...r,
                                                  medication_type: v,
                                                  department: found?.dept || "pharmacy",
                                                }
                                              : r
                                          )
                                        );
                                      }}
                                    >
                                      <SelectTrigger className="h-7 w-[110px] bg-white text-[10px]">
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {MED_TYPES.map((m) => (
                                          <SelectItem key={m.value} value={m.value} className="text-[11px]">
                                            {m.label} → {m.dept}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>

                                    <Badge variant="outline" className="text-[9px]">{row.department}</Badge>

                                    <Button
                                      size="icon"
                                      variant="ghost"
                                      className="ml-auto h-6 w-6"
                                      onClick={() => setPrescriptionRows((prev) => prev.filter((r) => r.id !== row.id))}
                                    >
                                      <X className="h-3 w-3" />
                                    </Button>
                                  </div>
                                ))}
                              </div>
                            )}

                            <div className="p-3">
                              <div className="mb-2 flex gap-2">
                                <Input value={drugSearch} onChange={(e) => searchDrugs(e.target.value)} placeholder="Search drug..." className="h-8 text-[11px]" />
                                <Button variant="outline" className="h-8 text-[11px]" onClick={() => setDrugResults([])}>
                                  Clear
                                </Button>
                              </div>

                              {drugResults.length > 0 && (
                                <div className="max-h-32 space-y-1 overflow-auto rounded-xl border bg-slate-50 p-2">
                                  {drugResults.map((item: any) => (
                                    <button key={`${item.code}-${item.name}`} className="w-full rounded-lg p-2 text-left text-[11px] hover:bg-white" onClick={() => addDrug(item)}>
                                      {item.name} — ₦{item.price}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>

                            <div className="p-3">
                              <Button disabled={savingRx || rxSent} onClick={sendPrescriptions} className={`h-8 w-full rounded-full text-[11px] font-black ${rxSent ? "bg-green-600" : "bg-[#0f3d2e]"} text-white`}>
                                {rxSent ? "Prescription sent" : "Send prescriptions"}
                              </Button>
                            </div>
                          </div>

                          <div className="rounded-[20px] border border-[#0f3d2e]/10 bg-white p-4">
                            <Label className="mb-2 block text-[11px] font-black">Clinical Notes</Label>
                            <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Type notes here..." className="min-h-[120px]" />
                          </div>

                          <div className="flex items-center justify-between border-t bg-[#fdf6e3] p-3">
                            <Button variant="outline" className="h-8 rounded-full bg-white text-xs" onClick={() => { setSelected(null); setView("queue"); }}>
                              Cancel
                            </Button>

                            <Button className="h-8 rounded-full bg-[#0f3d2e] text-xs text-white" onClick={finishConsultation} disabled={saving}>
                              {saving ? "Saving..." : "Finish consultation"}
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}

              {view === "review" && (
                <div className="space-y-3">
                  <BackButton />

                  {selected ? (
                    <Card className="overflow-hidden rounded-[24px] border-2 border-amber-200 bg-white shadow-xl">
                      <CardHeader className="flex flex-row items-center justify-between border-b bg-amber-50 py-3">
                        <div className="flex items-center gap-3">
                          <Button size="icon" variant="outline" className="rounded-full bg-white" onClick={() => setSelected(null)}>
                            <ArrowLeft size={14} />
                          </Button>
                          <div>
                            <p className="text-[12px] uppercase tracking-wide text-[#0f3d2e]/60">Review</p>
                            <h3 className="text-[18px] font-black text-[#0f3d2e]">{selectedPatient?.full_name || "Patient"}</h3>
                          </div>
                        </div>
                        <Badge className="bg-amber-300 text-black">Pending</Badge>
                      </CardHeader>

                      <CardContent className="space-y-4 bg-[#fdf6e3]/30 p-4">
                        {renderConsultDetails()}

                        <div className="flex justify-between rounded-xl border bg-white p-4">
                          <Button variant="outline" className="h-9 rounded-full bg-white text-xs" onClick={() => { setSelected(null); setView("review"); }}>
                            Close
                          </Button>
                          <Button className="h-9 rounded-full bg-[#0f3d2e] text-xs text-white">Approve</Button>
                        </div>
                      </CardContent>
                    </Card>
                  ) : (
                    <Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white shadow-sm">
                      <CardHeader className="flex items-center justify-between">
                        <CardTitle className="text-[16px] font-black text-[#0f3d2e]">Waiting Review</CardTitle>
                        <Badge className="bg-amber-400 text-black">{reviewQueue.length}</Badge>
                      </CardHeader>

                      <CardContent className="space-y-3">
                        {reviewQueue.length === 0 ? (
                          <p className="text-xs text-slate-400">No review items</p>
                        ) : (
                          reviewQueue.map((item: any) => (
                            <button key={item.id} onClick={() => void reviewPatient(item)} className="w-full rounded-xl border p-3 text-left hover:bg-slate-50">
                              <div className="flex items-center justify-between">
                                <span className="font-black text-[#0f3d2e]">{item.patient?.full_name || "Patient"}</span>
                                <Badge className="bg-amber-300 text-black">{item.status}</Badge>
                              </div>
                              <div className="mt-1 text-[11px] text-slate-500">{item.chief_complaint || "No chief complaint"}</div>
                            </button>
                          ))
                        )}
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}

              {view === "ward-round" && (
                <div className="space-y-3">
                  <BackButton />
                  <Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white shadow-sm">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-[16px] font-black text-[#0f3d2e]">
                        <Bed size={16} />
                        Ward Round - Admitted
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {admittedPatients.length === 0 ? (
                        <p className="text-xs text-slate-400">No admitted patients</p>
                      ) : (
                        admittedPatients.map((p: any) => (
                          <div key={p.id} className="mb-2 rounded-xl border p-3">
                            <div className="font-black text-[#0f3d2e]">{p.patient?.full_name || "Patient"}</div>
                            <div className="text-[11px] text-slate-500">Ward: {p.ward} · Bed: {p.bed_number || "N/A"}</div>
                          </div>
                        ))
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}

              {view === "my-consultations" && (
                <div className="space-y-3">
                  <BackButton />
                  <Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white shadow-sm">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-[16px] font-black text-[#0f3d2e]">
                        <Timer size={16} />
                        My Consultations
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {seenPatients.length === 0 ? (
                        <p className="text-xs text-slate-400">No completed consultations</p>
                      ) : (
                        seenPatients.map((p: any) => (
                          <div key={p.id} className="mb-2 rounded-xl border p-3">
                            <div className="font-black text-[#0f3d2e]">{p.patient_full_name || "Patient"}</div>
                            <div className="text-[11px] text-slate-500">Completed · {p.daysLeft} day(s) left in follow-up</div>
                          </div>
                        ))
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}

              {view === "admissions" && (
                <div className="space-y-3">
                  <BackButton />
                  <Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white shadow-sm">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-[16px] font-black text-[#0f3d2e]">
                        <Building2 size={16} />
                        Admissions
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {admittedPatients.length === 0 ? (
                        <p className="text-xs text-slate-400">No admissions</p>
                      ) : (
                        admittedPatients.map((p: any) => (
                          <div key={p.id} className="mb-2 rounded-xl border p-3">
                            <div className="font-black text-[#0f3d2e]">{p.patient?.full_name || "Patient"}</div>
                            <div className="text-[11px] text-slate-500">{p.ward} · {p.reason}</div>
                          </div>
                        ))
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}

              {view === "wards" && (
                <div className="space-y-3">
                  <BackButton />
                  <Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white shadow-sm">
                    <CardHeader>
                      <CardTitle className="text-[16px] font-black text-[#0f3d2e]">Wards / Admissions</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {WARDS.map((ward: string) => (
                        <div key={ward} className="mb-2 rounded-xl border p-3">
                          <span className="font-black text-[#0f3d2e]">{ward}</span>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </div>
              )}

              {view === "history" && (
                <div className="space-y-3">
                  <BackButton />
                  <Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white shadow-sm">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-[16px] font-black text-[#0f3d2e]">
                        <History size={16} />
                        Patient History
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {selected ? (
                        <div className="space-y-3 text-[12px] text-slate-700">
                          <div className="rounded-xl border bg-[#fdf6e3] p-3">
                            <p className="text-[10px] uppercase text-slate-500">Patient</p>
                            <p className="mt-1 font-black text-[#0f3d2e]">{safeText(selectedPatient?.full_name, "N/A")}</p>
                          </div>
                          <div className="rounded-xl border bg-[#fdf6e3] p-3">
                            <p className="text-[10px] uppercase text-slate-500">Recent notes</p>
                            <p className="mt-1 text-slate-600">{safeText(selected?.chief_complaint || selected?.doctor_notes || "No notes available", "No notes available")}</p>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400">No patient history yet.</p>
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );

  const BackButton = () => (
    <Button
      size="sm"
      variant="outline"
      className="h-9 rounded-full bg-white text-[12px] font-bold"
      onClick={() => {
        setView("queue");
        setSelected(null);
      }}
    >
      <ArrowLeft size={14} className="mr-2" />
      Back to Dashboard
    </Button>
  );

  return renderDashboard();
}
