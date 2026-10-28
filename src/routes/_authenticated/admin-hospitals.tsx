// @ts-nocheck -- schema drift from externally added code; see roadmap
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { getSuperAdminOverview } from "@/lib/super-admin.functions";
import { PageShell } from "@/components/page-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { Globe2, Building2, Users, Banknote, Megaphone } from "lucide-react";
import { ServerTopology } from "@/components/hospital/server-topology";

export const Route = createFileRoute("/_authenticated/admin-hospitals")({
  head: () => ({
    meta: [
      { title: "Super Admin Master Control — D-Coramed" },
      { name: "description", content: "Manage every hospital on D-Coramed: activate or suspend, server mode, system analytics and global broadcasts." },
      { property: "og:title", content: "Super Admin Master Control — D-Coramed" },
      { property: "og:description", content: "Platform-wide hospital management and broadcasts." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MasterControl,
});

export interface TenantHospital {
  id: string; name: string; email: string | null; phone: string | null; is_active: boolean;
  db_mode: string; local_server_url: string | null; created_at: string;
  has_private_emr: boolean; has_hmo_emr: boolean; has_telemedicine: boolean;
  has_oxygen_management: boolean; has_injection_portal: boolean; has_accounting_suite: boolean;
}
const MODULES = [
  ["has_private_emr", "Private EMR"], ["has_hmo_emr", "HMO / NHIS"], ["has_telemedicine", "Telemedicine"],
  ["has_oxygen_management", "Oxygen"], ["has_injection_portal", "Injection & IV"], ["has_accounting_suite", "Accounting"],
] as const;
type Overview = Awaited<ReturnType<typeof getSuperAdminOverview>>;
type SysAnn = { id: string; message: string; kind: string; starts_at: string; ends_at: string | null };
const naira = (k: number) => `₦${(k / 100).toLocaleString("en-NG")}`;

function MasterControl() {
  const fetchOverview = useServerFn(getSuperAdminOverview);
  const [hospitals, setHospitals] = useState<TenantHospital[]>([]);
  const [ov, setOv] = useState<Overview | null>(null);
  const [anns, setAnns] = useState<SysAnn[]>([]);
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState("");
  const [kind, setKind] = useState("notice");
  const [hours, setHours] = useState("24");

  const load = useCallback(async () => {
    const [{ data }, { data: a }] = await Promise.all([
      supabase.from("hospitals").select("id, name, email, phone, is_active, db_mode, local_server_url, created_at, has_private_emr, has_hmo_emr, has_telemedicine, has_oxygen_management, has_injection_portal, has_accounting_suite").order("created_at", { ascending: false }),
      supabase.from("system_announcements").select("id, message, kind, starts_at, ends_at").order("created_at", { ascending: false }).limit(20),
    ]);
    setHospitals((data ?? []) as TenantHospital[]);
    setAnns((a ?? []) as SysAnn[]);
    try { setOv(await fetchOverview()); } catch (e) { toast.error(e instanceof Error ? e.message : "Could not load analytics"); }
  }, [fetchOverview]);
  useEffect(() => { void load(); }, [load]);

  async function update(id: string, patch: Partial<TenantHospital>) {
    const { error } = await supabase.from("hospitals").update(patch).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Hospital updated");
    await load();
  }

  async function broadcast() {
    if (!msg.trim()) { toast.error("Write a message"); return; }
    const h = Number(hours);
    const ends_at = h > 0 ? new Date(Date.now() + h * 3600_000).toISOString() : null;
    const { error } = await supabase.from("system_announcements").insert({ message: msg.trim(), kind, ends_at });
    if (error) { toast.error(error.message); return; }
    setMsg(""); toast.success("Broadcast is live on every hospital's news bar");
    await load();
  }

  async function stop(id: string) {
    const { error } = await supabase.from("system_announcements").update({ ends_at: new Date().toISOString() }).eq("id", id);
    if (error) toast.error(error.message); else await load();
  }

  const list = hospitals.filter((h) => h.name.toLowerCase().includes(q.toLowerCase()));
  const stats = [
    { label: "Hospitals onboarded", value: ov ? `${ov.totalHospitals} (${ov.activeHospitals} active)` : "…", icon: Building2 },
    { label: "Registered patients", value: ov ? ov.totalPatients.toLocaleString() : "…", icon: Users },
    { label: "Revenue today (all hospitals)", value: ov ? naira(ov.revenueTodayKobo) : "…", icon: Banknote },
  ];

  return (
    <PageShell icon={Globe2} eyebrow="Super admin" title="Master control panel" description="Every hospital on D-CORAMED in one place.">
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <Card key={s.label}><CardContent className="flex items-center gap-3 p-4">
            <s.icon className="h-8 w-8 text-primary" /><div><p className="text-xs text-muted-foreground">{s.label}</p><p className="text-xl font-bold">{s.value}</p></div>
          </CardContent></Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base">Hospitals</CardTitle>
          <Input className="max-w-xs" placeholder="Search hospitals…" value={q} onChange={(e) => setQ(e.target.value)} />
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Hospital</TableHead><TableHead>Contact</TableHead><TableHead>Patients</TableHead><TableHead>Today</TableHead><TableHead>Server</TableHead><TableHead>Modules (tap to switch)</TableHead><TableHead>Status</TableHead><TableHead /></TableRow></TableHeader>
            <TableBody>
              {list.map((h) => <HospitalRow key={h.id} h={h} patients={ov?.patientsBy[h.id] ?? 0} revenue={ov?.revenueBy[h.id] ?? 0} onUpdate={update} />)}
              {list.length === 0 ? <TableRow><TableCell colSpan={8} className="text-muted-foreground">No hospitals found.</TableCell></TableRow> : null}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <ServerTopology hospitals={hospitals} />

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Megaphone className="h-4 w-4 text-primary" /> Global broadcast</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          <Textarea rows={2} maxLength={500} placeholder="e.g. Scheduled maintenance tonight 11pm–12am" value={msg} onChange={(e) => setMsg(e.target.value)} />
          <div className="flex flex-wrap items-center gap-2">
            <select aria-label="Type" className="h-9 rounded-md border bg-background px-2" value={kind} onChange={(e) => setKind(e.target.value)}>
              <option value="notice">Notice</option><option value="update">Update</option><option value="maintenance">Maintenance</option><option value="urgent">Urgent</option>
            </select>
            <label className="flex items-center gap-1">Show for <Input className="w-20" inputMode="numeric" value={hours} onChange={(e) => setHours(e.target.value)} /> hours (0 = until stopped)</label>
            <Button size="sm" onClick={broadcast}>Broadcast to all hospitals</Button>
          </div>
          <ul className="divide-y">
            {anns.map((a) => {
              const live = !a.ends_at || new Date(a.ends_at) > new Date();
              return (
                <li key={a.id} className="flex items-center justify-between gap-2 py-2">
                  <span><Badge variant="outline" className="mr-2">{a.kind}</Badge>{a.message}</span>
                  {live ? <Button size="sm" variant="ghost" onClick={() => stop(a.id)}>Stop</Button> : <span className="text-xs text-muted-foreground">Ended</span>}
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Recent system activity</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Time</TableHead><TableHead>Action</TableHead><TableHead>Record</TableHead></TableRow></TableHeader>
            <TableBody>
              {(ov?.logs ?? []).map((l) => (
                <TableRow key={l.id}><TableCell className="whitespace-nowrap">{l.at ? new Date(l.at).toLocaleString("en-NG") : ""}</TableCell><TableCell>{l.action}</TableCell><TableCell>{l.table}</TableCell></TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </PageShell>
  );
}

function HospitalRow({ h, patients, revenue, onUpdate }: { h: TenantHospital; patients: number; revenue: number; onUpdate: (id: string, p: Partial<TenantHospital>) => Promise<void> }) {
  const [edit, setEdit] = useState(false);
  const [name, setName] = useState(h.name);
  const [mode, setMode] = useState(h.db_mode);
  const [url, setUrl] = useState(h.local_server_url ?? "");
  if (edit) {
    return (
      <TableRow>
        <TableCell colSpan={8}>
          <div className="flex flex-wrap items-center gap-2">
            <Input className="w-56" value={name} onChange={(e) => setName(e.target.value)} aria-label="Hospital name" />
            <select aria-label="Server mode" className="h-9 rounded-md border bg-background px-2 text-sm" value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value="cloud">Cloud</option><option value="local">Local server</option>
            </select>
            {mode === "local" ? <Input className="w-72" placeholder="http://192.168.1.100:8000" value={url} onChange={(e) => setUrl(e.target.value)} aria-label="Server address" /> : null}
            <Button size="sm" onClick={async () => { await onUpdate(h.id, { name: name.trim(), db_mode: mode, local_server_url: url.trim() || null }); setEdit(false); }}>Save</Button>
            <Button size="sm" variant="ghost" onClick={() => setEdit(false)}>Cancel</Button>
          </div>
        </TableCell>
      </TableRow>
    );
  }
  return (
    <TableRow>
      <TableCell className="font-medium">{h.name}</TableCell>
      <TableCell className="text-xs">{[h.email, h.phone].filter(Boolean).join(" · ")}</TableCell>
      <TableCell>{patients}</TableCell>
      <TableCell>{naira(revenue)}</TableCell>
      <TableCell className="text-xs">{h.db_mode === "local" ? h.local_server_url ?? "Local (no address)" : "Cloud"}</TableCell>
      <TableCell>
        <div className="flex max-w-xs flex-wrap gap-1">
          {MODULES.map(([k, label]) => (
            <button key={k} type="button" aria-pressed={h[k]} onClick={() => onUpdate(h.id, { [k]: !h[k] })}
              className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${h[k] ? "border-primary bg-primary text-primary-foreground" : "bg-muted text-muted-foreground line-through"}`}>
              {label}
            </button>
          ))}
        </div>
      </TableCell>
      <TableCell><Badge variant={h.is_active ? "default" : "destructive"}>{h.is_active ? "Active" : "Suspended"}</Badge></TableCell>
      <TableCell className="whitespace-nowrap">
        <Button size="sm" variant="outline" onClick={() => setEdit(true)}>Edit</Button>{" "}
        <Button size="sm" variant={h.is_active ? "destructive" : "default"} onClick={() => onUpdate(h.id, { is_active: !h.is_active })}>{h.is_active ? "Suspend" : "Activate"}</Button>
      </TableCell>
    </TableRow>
  );
}
