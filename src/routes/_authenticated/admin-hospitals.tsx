// @ts-nocheck -- Super Admin Master Control: hospitals + independent providers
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
import { Globe2, Building2, Users, Banknote, Megaphone, UserCheck, RefreshCw, Plus } from "lucide-react";
import { ServerTopology } from "@/components/hospital/server-topology";

export const Route = createFileRoute("/_authenticated/admin-hospitals")({
  head: () => ({
    meta: [
      { title: "Super Admin Master Control — D-Coramed" },
      { name: "description", content: "Manage every hospital and independent provider on D-Coramed: activate or suspend, server mode, system analytics and global broadcasts." },
      { property: "og:title", content: "Super Admin Master Control — D-Coramed" },
      { property: "og:description", content: "Platform-wide hospital and provider management and broadcasts." },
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

export interface Provider {
  id: string; full_name: string; email: string | null; phone: string | null;
  specialty: string | null; license_number: string | null;
  is_active: boolean; is_approved: boolean; created_at: string;
}

const MODULES = [
  ["has_private_emr", "Private EMR"], ["has_hmo_emr", "HMO / NHIS"], ["has_telemedicine", "Telemedicine"],
  ["has_oxygen_management", "Oxygen"], ["has_injection_portal", "Injection & IV"], ["has_accounting_suite", "Accounting"],
] as const;

const TABS = [
  { id: "hospitals", label: "Hospitals" },
  { id: "providers", label: "Independent Providers" },
  { id: "analytics", label: "Analytics" },
  { id: "broadcasts", label: "Broadcasts" },
  { id: "activity", label: "Activity" },
] as const;

type Overview = Awaited<ReturnType<typeof getSuperAdminOverview>>;
type SysAnn = { id: string; message: string; kind: string; starts_at: string; ends_at: string | null };
const naira = (k: number) => `₦${(k / 100).toLocaleString("en-NG")}`;

function providerStatus(p: Provider) {
  if (!p.is_approved) return "Pending";
  if (!p.is_active) return "Suspended";
  return "Active";
}

function MasterControl() {
  const fetchOverview = useServerFn(getSuperAdminOverview);
  const [hospitals, setHospitals] = useState<TenantHospital[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [providersMissing, setProvidersMissing] = useState(false);
  const [ov, setOv] = useState<Overview | null>(null);
  const [anns, setAnns] = useState<SysAnn[]>([]);
  const [tab, setTab] = useState("hospitals");
  const [q, setQ] = useState("");
  const [pq, setPq] = useState("");
  const [hospStatus, setHospStatus] = useState("ALL");
  const [hospMode, setHospMode] = useState("ALL");
  const [provStatus, setProvStatus] = useState("ALL");
  const [msg, setMsg] = useState("");
  const [kind, setKind] = useState("notice");
  const [hours, setHours] = useState("24");
  const [showAddHosp, setShowAddHosp] = useState(false);
  const [showAddProv, setShowAddProv] = useState(false);
  const [nhName, setNhName] = useState("");
  const [nhEmail, setNhEmail] = useState("");
  const [nhPhone, setNhPhone] = useState("");
  const [nhMode, setNhMode] = useState("cloud");
  const [nhUrl, setNhUrl] = useState("");
  const [npName, setNpName] = useState("");
  const [npEmail, setNpEmail] = useState("");
  const [npPhone, setNpPhone] = useState("");
  const [npSpecialty, setNpSpecialty] = useState("");
  const [npLicense, setNpLicense] = useState("");

  const load = useCallback(async () => {
    const HOSP_COLS = "id, name, email, phone, is_active, db_mode, local_server_url, created_at, has_private_emr, has_hmo_emr, has_telemedicine, has_oxygen_management, has_injection_portal, has_accounting_suite";
    const HOSP_MIN = "id, name, email, phone, is_active, db_mode, local_server_url, created_at";
    let hospRes = await supabase.from("hospitals").select(HOSP_COLS).order("created_at", { ascending: false });
    if (hospRes.error) {
      hospRes = await supabase.from("hospitals").select(HOSP_MIN).order("created_at", { ascending: false });
    }
    setHospitals((hospRes.data ?? []) as TenantHospital[]);
    const provRes = await supabase.from("independent_providers").select("id, full_name, email, phone, specialty, license_number, is_active, is_approved, created_at").order("created_at", { ascending: false });
    if (provRes.error) {
      setProvidersMissing(true);
      setProviders([]);
    } else {
      setProvidersMissing(false);
      setProviders((provRes.data ?? []) as Provider[]);
    }
    const annRes = await supabase.from("system_announcements").select("id, message, kind, starts_at, ends_at").order("created_at", { ascending: false }).limit(20);
    setAnns((annRes.data ?? []) as SysAnn[]);
    try {
      setOv(await fetchOverview());
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not load analytics");
    }
  }, [fetchOverview]);
  useEffect(() => { void load(); }, [load]);

  async function updateHospital(id: string, patch: Partial<TenantHospital>) {
    const { error } = await supabase.from("hospitals").update(patch).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Hospital updated");
    await load();
  }

  async function addHospital() {
    if (!nhName.trim()) { toast.error("Enter the hospital name"); return; }
    const { error } = await supabase.from("hospitals").insert({
      name: nhName.trim(),
      email: nhEmail.trim() || null,
      phone: nhPhone.trim() || null,
      is_active: true,
      db_mode: nhMode,
      local_server_url: nhMode === "local" ? (nhUrl.trim() || null) : null,
    });
    if (error) { toast.error(error.message); return; }
    setNhName(""); setNhEmail(""); setNhPhone(""); setNhMode("cloud"); setNhUrl("");
    setShowAddHosp(false);
    toast.success("Hospital added");
    await load();
  }

  async function updateProvider(id: string, patch: Partial<Provider>) {
    const { error } = await supabase.from("independent_providers").update(patch).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Provider updated");
    await load();
  }

  async function addProvider() {
    if (!npName.trim()) { toast.error("Enter the provider name"); return; }
    const { error } = await supabase.from("independent_providers").insert({
      full_name: npName.trim(),
      email: npEmail.trim() || null,
      phone: npPhone.trim() || null,
      specialty: npSpecialty.trim() || null,
      license_number: npLicense.trim() || null,
      is_active: true,
      is_approved: false,
    });
    if (error) { toast.error(error.message); return; }
    setNpName(""); setNpEmail(""); setNpPhone(""); setNpSpecialty(""); setNpLicense("");
    setShowAddProv(false);
    toast.success("Provider added — awaiting approval");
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

  const filteredHospitals = hospitals.filter((h) => {
    if (hospStatus === "ACTIVE" && !h.is_active) return false;
    if (hospStatus === "SUSPENDED" && h.is_active) return false;
    if (hospMode !== "ALL" && h.db_mode !== hospMode) return false;
    return h.name.toLowerCase().includes(q.toLowerCase());
  });

  const filteredProviders = providers.filter((p) => {
    const st = providerStatus(p);
    if (provStatus !== "ALL" && st.toUpperCase() !== provStatus) return false;
    const hay = `${p.full_name} ${p.email ?? ""} ${p.specialty ?? ""}`.toLowerCase();
    return hay.includes(pq.toLowerCase());
  });

  const pendingProviders = providers.filter((p) => !p.is_approved).length;
  const approvedProviders = providers.filter((p) => p.is_approved && p.is_active).length;
  const suspendedProviders = providers.filter((p) => p.is_approved && !p.is_active).length;

  const stats = [
    { label: "Hospitals onboarded", value: ov ? `${ov.totalHospitals} (${ov.activeHospitals} active)` : "…", icon: Building2 },
    { label: "Independent providers", value: providers.length ? `${providers.length} (${approvedProviders} approved, ${pendingProviders} pending)` : "…", icon: UserCheck },
    { label: "Registered patients", value: ov ? ov.totalPatients.toLocaleString() : "…", icon: Users },
    { label: "Revenue today (all hospitals)", value: ov ? naira(ov.revenueTodayKobo) : "…", icon: Banknote },
  ];

  return (
    <PageShell icon={Globe2} eyebrow="Super admin" title="Master control panel" description="Every hospital and independent provider on D-CORAMED in one place.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}><CardContent className="flex items-center gap-3 p-4">
            <s.icon className="h-8 w-8 text-primary" /><div><p className="text-xs text-muted-foreground">{s.label}</p><p className="text-xl font-bold">{s.value}</p></div>
          </CardContent></Card>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Button key={t.id} size="sm" variant={tab === t.id ? "default" : "outline"} onClick={() => setTab(t.id)}>{t.label}</Button>
        ))}
        <Button size="sm" variant="ghost" className="ml-auto" onClick={() => void load()}><RefreshCw className="mr-1 h-4 w-4" /> Refresh</Button>
      </div>

      {tab === "hospitals" && (
        <div className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-base">Hospitals</CardTitle>
              <div className="flex flex-wrap items-center gap-2">
                <Input className="w-56" placeholder="Search hospitals…" value={q} onChange={(e) => setQ(e.target.value)} />
                <select aria-label="Hospital status filter" className="h-9 rounded-md border bg-background px-2 text-sm" value={hospStatus} onChange={(e) => setHospStatus(e.target.value)}>
                  <option value="ALL">All statuses</option><option value="ACTIVE">Active only</option><option value="SUSPENDED">Suspended only</option>
                </select>
                <select aria-label="Server mode filter" className="h-9 rounded-md border bg-background px-2 text-sm" value={hospMode} onChange={(e) => setHospMode(e.target.value)}>
                  <option value="ALL">All servers</option><option value="cloud">Cloud</option><option value="local">Local server</option>
                </select>
                <Button size="sm" onClick={() => setShowAddHosp(true)}><Plus className="mr-1 h-4 w-4" /> Add hospital</Button>
              </div>
            </CardHeader>
            {showAddHosp && (
              <CardContent className="space-y-3 border-t pt-4">
                <p className="text-sm font-semibold">Add a new hospital</p>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  <Input placeholder="Hospital name *" value={nhName} onChange={(e) => setNhName(e.target.value)} aria-label="New hospital name" />
                  <Input placeholder="Email" value={nhEmail} onChange={(e) => setNhEmail(e.target.value)} aria-label="New hospital email" />
                  <Input placeholder="Phone" value={nhPhone} onChange={(e) => setNhPhone(e.target.value)} aria-label="New hospital phone" />
                  <select aria-label="New hospital server mode" className="h-9 rounded-md border bg-background px-2 text-sm" value={nhMode} onChange={(e) => setNhMode(e.target.value)}>
                    <option value="cloud">Cloud</option><option value="local">Local server</option>
                  </select>
                  {nhMode === "local" ? <Input placeholder="http://192.168.1.100:8000" value={nhUrl} onChange={(e) => setNhUrl(e.target.value)} aria-label="New hospital server address" /> : null}
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={addHospital}>Save hospital</Button>
                  <Button size="sm" variant="ghost" onClick={() => setShowAddHosp(false)}>Cancel</Button>
                </div>
              </CardContent>
            )}
            <CardContent className="overflow-x-auto p-0">
              <Table>
                <TableHeader><TableRow><TableHead>Hospital</TableHead><TableHead>Contact</TableHead><TableHead>Patients</TableHead><TableHead>Today</TableHead><TableHead>Server</TableHead><TableHead>Modules (tap to switch)</TableHead><TableHead>Status</TableHead><TableHead /></TableRow></TableHeader>
                <TableBody>
                  {filteredHospitals.map((h) => <HospitalRow key={h.id} h={h} patients={ov?.patientsBy[h.id] ?? 0} revenue={ov?.revenueBy[h.id] ?? 0} onUpdate={updateHospital} />)}
                  {filteredHospitals.length === 0 ? <TableRow><TableCell colSpan={8} className="text-muted-foreground">No hospitals found.</TableCell></TableRow> : null}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          <ServerTopology hospitals={hospitals} />
        </div>
      )}

      {tab === "providers" && (
        <div className="space-y-4">
          {providersMissing ? (
            <Card><CardContent className="p-4 text-sm">Independent providers table not found. Run the SQL in the setup note below to create it, then press Refresh.</CardContent></Card>
          ) : null}
          <Card>
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-base">Independent Providers</CardTitle>
              <div className="flex flex-wrap items-center gap-2">
                <Input className="w-56" placeholder="Search providers…" value={pq} onChange={(e) => setPq(e.target.value)} />
                <select aria-label="Provider status filter" className="h-9 rounded-md border bg-background px-2 text-sm" value={provStatus} onChange={(e) => setProvStatus(e.target.value)}>
                  <option value="ALL">All statuses</option><option value="PENDING">Pending approval</option><option value="ACTIVE">Active only</option><option value="SUSPENDED">Suspended only</option>
                </select>
                <Button size="sm" onClick={() => setShowAddProv(true)}><Plus className="mr-1 h-4 w-4" /> Add provider</Button>
              </div>
            </CardHeader>
            {showAddProv && (
              <CardContent className="space-y-3 border-t pt-4">
                <p className="text-sm font-semibold">Add a new independent provider</p>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  <Input placeholder="Full name *" value={npName} onChange={(e) => setNpName(e.target.value)} aria-label="New provider name" />
                  <Input placeholder="Specialty (e.g. General Practice)" value={npSpecialty} onChange={(e) => setNpSpecialty(e.target.value)} aria-label="New provider specialty" />
                  <Input placeholder="Email" value={npEmail} onChange={(e) => setNpEmail(e.target.value)} aria-label="New provider email" />
                  <Input placeholder="Phone" value={npPhone} onChange={(e) => setNpPhone(e.target.value)} aria-label="New provider phone" />
                  <Input placeholder="License number" value={npLicense} onChange={(e) => setNpLicense(e.target.value)} aria-label="New provider license" />
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={addProvider}>Save provider</Button>
                  <Button size="sm" variant="ghost" onClick={() => setShowAddProv(false)}>Cancel</Button>
                </div>
              </CardContent>
            )}
            <CardContent className="overflow-x-auto p-0">
              <Table>
                <TableHeader><TableRow><TableHead>Provider</TableHead><TableHead>Specialty</TableHead><TableHead>Contact</TableHead><TableHead>License</TableHead><TableHead>Joined</TableHead><TableHead>Status</TableHead><TableHead /></TableRow></TableHeader>
                <TableBody>
                  {filteredProviders.map((p) => <ProviderRow key={p.id} p={p} onUpdate={updateProvider} />)}
                  {filteredProviders.length === 0 ? <TableRow><TableCell colSpan={7} className="text-muted-foreground">No providers found.</TableCell></TableRow> : null}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "analytics" && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Approved providers</p><p className="text-xl font-bold">{approvedProviders}</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Pending approval</p><p className="text-xl font-bold">{pendingProviders}</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Suspended providers</p><p className="text-xl font-bold">{suspendedProviders}</p></CardContent></Card>
          </div>
          <Card>
            <CardHeader><CardTitle className="text-base">Hospital performance</CardTitle></CardHeader>
            <CardContent className="overflow-x-auto p-0">
              <Table>
                <TableHeader><TableRow><TableHead>Hospital</TableHead><TableHead>Patients</TableHead><TableHead>Revenue today</TableHead><TableHead>Modules on</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                <TableBody>
                  {hospitals.map((h) => {
                    const onCount = MODULES.filter(([k]) => h[k]).length;
                    return (
                      <TableRow key={h.id}>
                        <TableCell className="font-medium">{h.name}</TableCell>
                        <TableCell>{ov?.patientsBy[h.id] ?? 0}</TableCell>
                        <TableCell>{naira(ov?.revenueBy[h.id] ?? 0)}</TableCell>
                        <TableCell>{onCount} / {MODULES.length}</TableCell>
                        <TableCell><Badge variant={h.is_active ? "default" : "destructive"}>{h.is_active ? "Active" : "Suspended"}</Badge></TableCell>
                      </TableRow>
                    );
                  })}
                  {hospitals.length === 0 ? <TableRow><TableCell colSpan={5} className="text-muted-foreground">No hospitals yet.</TableCell></TableRow> : null}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "broadcasts" && (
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
      )}

      {tab === "activity" && (
        <Card>
          <CardHeader><CardTitle className="text-base">Recent system activity</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Time</TableHead><TableHead>Action</TableHead><TableHead>Record</TableHead></TableRow></TableHeader>
              <TableBody>
                {(ov?.logs ?? []).map((l) => (
                  <TableRow key={l.id}><TableCell className="whitespace-nowrap">{l.at ? new Date(l.at).toLocaleString("en-NG") : ""}</TableCell><TableCell>{l.action}</TableCell><TableCell>{l.table}</TableCell></TableRow>
                ))}
                {(ov?.logs ?? []).length === 0 ? <TableRow><TableCell colSpan={3} className="text-muted-foreground">No activity yet.</TableCell></TableRow> : null}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </PageShell>
  );
}

function HospitalRow({ h, patients, revenue, onUpdate }: { h: TenantHospital; patients: number; revenue: number; onUpdate: (id: string, p: Partial<TenantHospital>) => Promise<void> }) {
  const [edit, setEdit] = useState(false);
  const [name, setName] = useState(h.name);
  const [mode, setMode] = useState(h.db_mode);
  const [url, setUrl] = useState(h.local_server_url ?? "");
  function openEdit() {
    setName(h.name);
    setMode(h.db_mode);
    setUrl(h.local_server_url ?? "");
    setEdit(true);
  }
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
            <button key={k} type="button" aria-pressed={h[k]} title={h[k] ? `${label} is ON — tap to switch off` : `${label} is OFF — tap to switch on`} onClick={() => onUpdate(h.id, { [k]: !h[k] })}
              className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${h[k] ? "border-primary bg-primary text-primary-foreground" : "bg-muted text-muted-foreground line-through"}`}>
              {label}
            </button>
          ))}
        </div>
      </TableCell>
      <TableCell><Badge variant={h.is_active ? "default" : "destructive"}>{h.is_active ? "Active" : "Suspended"}</Badge></TableCell>
      <TableCell className="whitespace-nowrap">
        <div className="flex gap-1">
          <Button size="sm" variant="outline" onClick={openEdit}>Edit</Button>
          <Button size="sm" variant={h.is_active ? "destructive" : "default"} onClick={() => onUpdate(h.id, { is_active: !h.is_active })}>{h.is_active ? "Suspend" : "Activate"}</Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

function ProviderRow({ p, onUpdate }: { p: Provider; onUpdate: (id: string, patch: Partial<Provider>) => Promise<void> }) {
  const [edit, setEdit] = useState(false);
  const [name, setName] = useState(p.full_name);
  const [specialty, setSpecialty] = useState(p.specialty ?? "");
  const [email, setEmail] = useState(p.email ?? "");
  const [phone, setPhone] = useState(p.phone ?? "");
  const [license, setLicense] = useState(p.license_number ?? "");
  const st = providerStatus(p);
  function openEdit() {
    setName(p.full_name);
    setSpecialty(p.specialty ?? "");
    setEmail(p.email ?? "");
    setPhone(p.phone ?? "");
    setLicense(p.license_number ?? "");
    setEdit(true);
  }
  if (edit) {
    return (
      <TableRow>
        <TableCell colSpan={7}>
          <div className="flex flex-wrap items-center gap-2">
            <Input className="w-52" value={name} onChange={(e) => setName(e.target.value)} aria-label="Provider name" />
            <Input className="w-52" value={specialty} onChange={(e) => setSpecialty(e.target.value)} aria-label="Provider specialty" />
            <Input className="w-52" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Provider email" />
            <Input className="w-40" value={phone} onChange={(e) => setPhone(e.target.value)} aria-label="Provider phone" />
            <Input className="w-40" value={license} onChange={(e) => setLicense(e.target.value)} aria-label="Provider license" />
            <Button size="sm" onClick={async () => { await onUpdate(p.id, { full_name: name.trim(), specialty: specialty.trim() || null, email: email.trim() || null, phone: phone.trim() || null, license_number: license.trim() || null }); setEdit(false); }}>Save</Button>
            <Button size="sm" variant="ghost" onClick={() => setEdit(false)}>Cancel</Button>
          </div>
        </TableCell>
      </TableRow>
    );
  }
  return (
    <TableRow>
      <TableCell className="font-medium">{p.full_name}</TableCell>
      <TableCell className="text-xs">{p.specialty || "—"}</TableCell>
      <TableCell className="text-xs">{[p.email, p.phone].filter(Boolean).join(" · ") || "—"}</TableCell>
      <TableCell className="text-xs">{p.license_number || "—"}</TableCell>
      <TableCell className="text-xs whitespace-nowrap">{p.created_at ? new Date(p.created_at).toLocaleDateString("en-NG") : "—"}</TableCell>
      <TableCell><Badge variant={st === "Suspended" ? "destructive" : st === "Pending" ? "outline" : "default"}>{st}</Badge></TableCell>
      <TableCell className="whitespace-nowrap">
        <div className="flex gap-1">
          <Button size="sm" variant="outline" onClick={openEdit}>Edit</Button>
          {st === "Pending" ? <Button size="sm" onClick={() => onUpdate(p.id, { is_approved: true, is_active: true })}>Approve</Button> : null}
          {st === "Active" ? <Button size="sm" variant="destructive" onClick={() => onUpdate(p.id, { is_active: false })}>Suspend</Button> : null}
          {st === "Suspended" ? <Button size="sm" onClick={() => onUpdate(p.id, { is_active: true })}>Activate</Button> : null}
        </div>
      </TableCell>
    </TableRow>
  );
}
