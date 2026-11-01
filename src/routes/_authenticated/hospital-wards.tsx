import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { BedDouble, Minus, Plus, RefreshCw, Save } from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-wards")({
  head: () => ({
    meta: [
      { title: "Bed Management — Wards" },
      { name: "description", content: "Ward bed spaces set by the hospital administrator, with live occupied and available beds for admitting patients." },
      { property: "og:title", content: "Bed Management — Wards" },
      { property: "og:description", content: "See how many beds remain in each ward and where to admit a patient." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: WardsPage,
});

type Ward = { id: string; ward_name: string; ward_type: string | null; total_beds: number; occupied_beds: number };

function WardsPage() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id ?? null;
  const isAdmin = ctx.jobRole === "hospital_admin";
  const [wards, setWards] = useState<Ward[]>([]);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [name, setName] = useState("");
  const [beds, setBeds] = useState("");

  const load = useCallback(async () => {
    if (!hospitalId) return;
    const { data, error } = await supabase.from("hospital_wards").select("id, ward_name, ward_type, total_beds, occupied_beds").eq("hospital_id", hospitalId).order("ward_name");
    if (error) return toast.error("Could not load wards");
    setWards((data ?? []) as Ward[]);
  }, [hospitalId]);
  useEffect(() => { void load(); }, [load]);

  const update = async (id: string, patch: Partial<Ward>) => {
    const { error } = await supabase.from("hospital_wards").update(patch).eq("id", id);
    if (error) return toast.error(error.message);
    void load();
  };
  const addWard = async () => {
    const total = Number(beds);
    if (!name.trim() || !Number.isInteger(total) || total < 0) return toast.error("Enter a ward name and bed number");
    const { error } = await supabase.from("hospital_wards").insert({ hospital_id: hospitalId, ward_name: name.trim(), total_beds: total, occupied_beds: 0 });
    if (error) return toast.error(error.message);
    setName(""); setBeds(""); toast.success("Ward added"); void load();
  };

  const total = wards.reduce((s, w) => s + (w.total_beds ?? 0), 0);
  const used = wards.reduce((s, w) => s + (w.occupied_beds ?? 0), 0);

  return (
    <HospitalPortalShell ctx={ctx} title="Bed management" description={isAdmin ? "Set up your wards and bed numbers. Doctors and nurses see the remaining beds here." : "Remaining bed spaces per ward — choose where to admit a patient."} allowed={["doctor", "nurse"]} module="wards_dashboard">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          {[["Total beds", total], ["Occupied", used], ["Available", total - used]].map(([l, v]) => (
            <div key={l} className="rounded-2xl border bg-card p-5 shadow-sm">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">{l}</p>
              <p className="mt-1 text-3xl font-bold text-foreground">{v}</p>
            </div>
          ))}
        </div>

        {isAdmin ? (
          <div className="flex flex-wrap items-end gap-2 rounded-2xl border bg-card p-4 shadow-sm">
            <div className="flex-1 min-w-48"><p className="mb-1 text-xs text-muted-foreground">Ward name</p><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Male General" /></div>
            <div className="w-32"><p className="mb-1 text-xs text-muted-foreground">Bed spaces</p><Input type="number" min={0} value={beds} onChange={(e) => setBeds(e.target.value)} /></div>
            <Button onClick={() => void addWard()}><Plus className="mr-1 h-4 w-4" />Add ward</Button>
          </div>
        ) : null}

        <div className="flex justify-end"><Button variant="outline" size="sm" onClick={() => void load()}><RefreshCw className="mr-1 h-4 w-4" />Refresh</Button></div>

        {wards.length === 0 ? (
          <div className="rounded-2xl border border-dashed bg-card p-10 text-center text-sm text-muted-foreground">
            <BedDouble className="mx-auto mb-2 h-8 w-8 text-primary" />
            {isAdmin ? "No wards yet. Add your first ward above." : "No beds set up yet. The hospital administrator needs to add wards and bed numbers."}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {wards.map((w) => {
              const free = Math.max(0, w.total_beds - w.occupied_beds);
              const pct = w.total_beds ? Math.round((w.occupied_beds / w.total_beds) * 100) : 0;
              return (
                <div key={w.id} className="rounded-2xl border bg-card p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-foreground">{w.ward_name}</p>
                    <Badge variant={free === 0 ? "destructive" : "secondary"} className="rounded-full">{free === 0 ? "Full" : `${free} free`}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{w.occupied_beds}/{w.total_beds} beds occupied</p>
                  <div className="mt-2 h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-primary" style={{ width: `${pct}%` }} /></div>
                  <div className="mt-4 flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Occupied</span>
                    <Button size="icon" variant="outline" className="h-8 w-8" disabled={w.occupied_beds <= 0} onClick={() => void update(w.id, { occupied_beds: w.occupied_beds - 1 })} aria-label="Discharge one"><Minus className="h-4 w-4" /></Button>
                    <Button size="icon" variant="outline" className="h-8 w-8" disabled={free === 0} onClick={() => void update(w.id, { occupied_beds: w.occupied_beds + 1 })} aria-label="Admit one"><Plus className="h-4 w-4" /></Button>
                  </div>
                  {isAdmin ? (
                    <div className="mt-3 flex items-center gap-2">
                      <Input type="number" min={0} className="h-8 w-24" value={draft[w.id] ?? String(w.total_beds)} onChange={(e) => setDraft({ ...draft, [w.id]: e.target.value })} />
                      <Button size="sm" variant="secondary" onClick={() => void update(w.id, { total_beds: Number(draft[w.id] ?? w.total_beds) })}><Save className="mr-1 h-4 w-4" />Save beds</Button>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </HospitalPortalShell>
  );
}
