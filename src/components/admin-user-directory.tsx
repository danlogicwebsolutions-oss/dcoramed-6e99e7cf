import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Users, Loader2, Search } from "lucide-react";

type Row = {
  userId: string;
  name: string;
  email: string;
  profileNumber: string | null;
  phone: string | null;
  role: string;
  status: string | null;
  createdAt: string | null;
};

const GROUPS: Array<{ key: string; label: string; roles: string[] }> = [
  { key: "patients", label: "Patients", roles: ["patient"] },
  { key: "doctors", label: "Doctors", roles: ["doctor"] },
  { key: "nurses", label: "Nurses", roles: ["nurse"] },
  { key: "hospitals", label: "Hospitals", roles: ["hospital_admin"] },
  { key: "pharmacies", label: "Pharmacies", roles: ["pharmacy_admin"] },
  { key: "labs", label: "Labs", roles: ["lab_admin"] },
  { key: "hmos", label: "HMOs", roles: ["hmo_admin"] },
];

/** Platform-admin directory of every registered account, grouped by role. */
export function AdminUserDirectory() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [q, setQ] = useState("");
  const [tab, setTab] = useState("patients");

  useEffect(() => {
    void (async () => {
      const [{ data: roles }, { data: profiles }, { data: patients }, { data: providers }] = await Promise.all([
        supabase.from("user_roles").select("user_id, role, created_at"),
        supabase.from("profiles").select("id, full_name, phone, profile_number, created_at"),
        supabase.from("patients").select("user_id, full_name, email"),
        supabase.from("providers").select("user_id, full_name, email, verification_status, is_active"),
      ]);

      const profileById = new Map((profiles ?? []).map((p: any) => [p.id, p]));
      const patientByUser = new Map((patients ?? []).filter((p: any) => p.user_id).map((p: any) => [p.user_id, p]));
      const providerByUser = new Map((providers ?? []).filter((p: any) => p.user_id).map((p: any) => [p.user_id, p]));

      const list: Row[] = (roles ?? []).map((r: any) => {
        const prof: any = profileById.get(r.user_id);
        const pat: any = patientByUser.get(r.user_id);
        const prov: any = providerByUser.get(r.user_id);
        return {
          userId: r.user_id,
          name: prov?.full_name || pat?.full_name || prof?.full_name || "—",
          email: prov?.email || pat?.email || "—",
          profileNumber: prof?.profile_number ?? null,
          phone: prof?.phone ?? null,
          role: r.role,
          status: prov ? (prov.is_active === false ? "deactivated" : (prov.verification_status ?? null)) : null,
          createdAt: prof?.created_at ?? r.created_at ?? null,
        };
      });
      setRows(list);
    })();
  }, []);

  const filtered = useMemo(() => {
    const group = GROUPS.find((g) => g.key === tab)!;
    const needle = q.trim().toLowerCase();
    return (rows ?? [])
      .filter((r) => group.roles.includes(r.role))
      .filter((r) =>
        !needle ||
        [r.name, r.email, r.profileNumber, r.phone].some((v) => String(v ?? "").toLowerCase().includes(needle)),
      )
      .sort((a, b) => String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? "")));
  }, [rows, tab, q]);

  return (
    <div className="glass-panel rounded-2xl p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold text-primary flex items-center gap-2">
          <Users className="h-4 w-4" /> Registered accounts
        </h2>
        <div className="relative w-full sm:w-72">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, profile no." className="pl-9" />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {GROUPS.map((g) => {
          const count = (rows ?? []).filter((r) => g.roles.includes(r.role)).length;
          return (
            <button
              key={g.key}
              onClick={() => setTab(g.key)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                tab === g.key ? "border-accent/50 bg-accent/15 text-accent" : "border-border text-muted-foreground hover:bg-secondary"
              }`}
            >
              {g.label} <span className="opacity-70">({count})</span>
            </button>
          );
        })}
      </div>

      {rows === null ? (
        <div className="text-sm text-muted-foreground flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading accounts…
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground">No accounts in this category yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[42rem] text-sm">
            <thead className="bg-white/5 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="text-left p-3">Name</th>
                <th className="text-left p-3">Email</th>
                <th className="text-left p-3">Profile no.</th>
                <th className="text-left p-3">Phone</th>
                <th className="text-left p-3">Status</th>
                <th className="text-left p-3">Joined</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={`${r.userId}-${r.role}`} className="border-t border-border/50">
                  <td className="p-3 font-medium text-primary">{r.name}</td>
                  <td className="p-3 text-muted-foreground">{r.email}</td>
                  <td className="p-3 font-mono text-xs">{r.profileNumber ?? "—"}</td>
                  <td className="p-3 text-muted-foreground">{r.phone ?? "—"}</td>
                  <td className="p-3">{r.status ? <Badge variant="outline" className="capitalize">{r.status.replace(/_/g, " ")}</Badge> : "—"}</td>
                  <td className="p-3 text-muted-foreground text-xs">{r.createdAt ? new Date(r.createdAt).toLocaleDateString() : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}