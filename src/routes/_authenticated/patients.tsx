import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, ChevronDown, ChevronRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/patients")({
  head: () => ({ meta: [{ title: "My Patients — D-Coramed" }, { name: "robots", content: "noindex" }] }),
  component: PatientsPage,
});

type Patient = { id: string; full_name: string | null; email: string | null; last_visit: string | null };
type EHR = { id: string; kind: string; title: string; content: any; created_at: string };

function PatientsPage() {
  const { user } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [records, setRecords] = useState<Record<string, EHR[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (!user) return;
      const { data: prov } = await supabase.from("providers").select("id").eq("user_id", user.id).maybeSingle();
      if (!prov) { setLoading(false); return; }
      const { data: bookings } = await supabase
        .from("bookings")
        .select("scheduled_at, patient:patient_id(id,full_name,email)")
        .eq("provider_id", prov.id)
        .order("scheduled_at", { ascending: false });
      const seen = new Map<string, Patient>();
      for (const b of (bookings ?? []) as any[]) {
        const p = b.patient; if (!p || seen.has(p.id)) continue;
        seen.set(p.id, { id: p.id, full_name: p.full_name, email: p.email, last_visit: b.scheduled_at });
      }
      setPatients([...seen.values()]);
      setLoading(false);
    })();
  }, [user?.id]);

  async function toggle(pid: string) {
    if (openId === pid) { setOpenId(null); return; }
    setOpenId(pid);
    if (!records[pid]) {
      const { data } = await supabase.from("ehr_records").select("*").eq("patient_id", pid).order("created_at", { ascending: false });
      setRecords((prev) => ({ ...prev, [pid]: (data as EHR[]) ?? [] }));
    }
  }

  if (loading) return <div className="p-6 text-muted-foreground">Loading…</div>;

  return (
    <div className="mx-auto max-w-4xl p-6 space-y-4">
      <div className="flex items-center gap-2">
        <Users className="h-5 w-5 text-primary" />
        <h1 className="text-2xl font-semibold text-primary">My patients</h1>
        <Badge variant="outline" className="ml-2"><ShieldCheck className="h-3 w-3 mr-1" /> RLS-scoped</Badge>
      </div>
      {patients.length === 0 ? (
        <Card><CardContent className="p-6 text-sm text-muted-foreground">No patient bookings yet.</CardContent></Card>
      ) : patients.map((p) => (
        <Card key={p.id}>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">{p.full_name ?? p.email}</CardTitle>
              <div className="text-xs text-muted-foreground">
                Last visit: {p.last_visit ? new Date(p.last_visit).toLocaleDateString() : "—"}
              </div>
            </div>
            <Button size="sm" variant="ghost" onClick={() => toggle(p.id)}>
              {openId === p.id ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              Records
            </Button>
          </CardHeader>
          {openId === p.id && (
            <CardContent className="space-y-2 border-t border-border pt-3">
              {(records[p.id] ?? []).length === 0 ? (
                <div className="text-xs text-muted-foreground">No records visible to you for this patient.</div>
              ) : records[p.id].map((r) => (
                <div key={r.id} className="text-sm border border-border rounded-md p-2">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">{r.title}</span>
                    <Badge variant="secondary">{r.kind}</Badge>
                  </div>
                  {r.content?.body && <div className="text-xs text-muted-foreground mt-1 whitespace-pre-wrap">{r.content.body}</div>}
                  <div className="text-[10px] text-muted-foreground mt-1">{new Date(r.created_at).toLocaleString()}</div>
                </div>
              ))}
            </CardContent>
          )}
        </Card>
      ))}
    </div>
  );
}