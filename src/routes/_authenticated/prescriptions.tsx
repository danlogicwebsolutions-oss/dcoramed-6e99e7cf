import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pill, ShieldAlert, CalendarClock, Printer } from "lucide-react";
import { downloadPrescriptionsPdf, type PrescriberIdentity } from "@/lib/pdf";
import { useServerFn } from "@tanstack/react-start";
import { logMedicalAccess } from "@/lib/access-log.functions";
import { DeliveryTracker } from "@/components/delivery-tracker";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/prescriptions")({
  head: () => ({ meta: [{ title: "Prescriptions — D-Coramed" }] }),
  component: Prescriptions,
});

function Prescriptions() {
  const [rows, setRows] = useState<any[]>([]);
  const [prescribers, setPrescribers] = useState<PrescriberIdentity[]>([]);
  const { user, primaryRole } = useAuth();
  const logAccess = useServerFn(logMedicalAccess);
  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("prescriptions")
        .select("*, providers(id, full_name, mdcn_folio, signature_url, user_id), patients(full_name)")
        .order("created_at", { ascending: false });
      setRows(data ?? []);
      logAccess({ data: { resource: "prescriptions", purpose: "Opened prescription list" } }).catch(() => {});
      void loadPrescribers(data ?? []);
    })();
  }, []);

  async function loadPrescribers(list: any[]) {
    const unique = new Map<string, any>();
    for (const r of list) if (r.providers?.id) unique.set(r.providers.id, r.providers);
    if (!unique.size) return;
    const userIds = [...unique.values()].map((p) => p.user_id).filter(Boolean);
    const numbers = new Map<string, string>();
    if (userIds.length) {
      const { data: profs } = await supabase.from("profiles").select("id, profile_number").in("id", userIds);
      for (const p of profs ?? []) if (p.profile_number) numbers.set(p.id, p.profile_number);
    }
    const out: PrescriberIdentity[] = [];
    for (const p of unique.values()) {
      out.push({
        name: p.full_name ?? "—",
        folio: p.mdcn_folio ?? null,
        profileNumber: p.user_id ? numbers.get(p.user_id) ?? null : null,
        signatureDataUrl: await signatureDataUrl(p.signature_url),
      });
    }
    setPrescribers(out);
  }

  /** Signature files live in the private `credentials` bucket. */
  async function signatureDataUrl(path: string | null): Promise<string | null> {
    if (!path) return null;
    try {
      // Stored as `${bucket}/${path}` — strip the leading bucket segment.
      const key = path.startsWith("credentials/") ? path.slice("credentials/".length) : path;
      const { data } = await supabase.storage.from("credentials").createSignedUrl(key, 120);
      if (!data?.signedUrl) return null;
      const blob = await (await fetch(data.signedUrl)).blob();
      return await new Promise<string | null>((resolve) => {
        const fr = new FileReader();
        fr.onload = () => resolve(typeof fr.result === "string" ? fr.result : null);
        fr.onerror = () => resolve(null);
        fr.readAsDataURL(blob);
      });
    } catch { return null; }
  }
  return (
    <div className="premium-backdrop min-h-screen">
     <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="glass-panel rounded-2xl p-6 flex items-center gap-4">
        <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground grid place-items-center shadow-clinical">
          <Pill className="h-6 w-6" />
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-[0.25em] text-accent font-semibold">Clinical</div>
          <h1 className="text-2xl md:text-3xl font-bold gradient-text">Prescriptions</h1>
        </div>
        {rows.length > 0 && (
          <Button
            className="ml-auto gap-2"
            onClick={() =>
              downloadPrescriptionsPdf(
                rows[0]?.patients?.full_name ?? "Patient",
                rows,
                [],
                prescribers,
              )
            }
          >
            <Printer className="h-4 w-4" /> All prescriptions (one PDF)
          </Button>
        )}
      </div>
      {user?.id && primaryRole === "patient" && <DeliveryTracker userId={user.id} />}
      {rows.length === 0 ? <div className="glass-panel rounded-2xl p-8 text-sm text-muted-foreground text-center">No prescriptions yet.</div> : (
        <div className="space-y-3">
          {rows.map((r) => (
            <div key={r.id} className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-primary">{r.medication}</div>
                  <div className="text-xs text-muted-foreground">{r.dosage} · {r.frequency} · {r.duration}</div>
                </div>
                <div className="flex items-center gap-2">
                  {r.valid_until && new Date(r.valid_until).getTime() < Date.now()
                    ? <Badge variant="destructive" className="gap-1"><CalendarClock className="h-3 w-3" /> Expired</Badge>
                    : r.valid_until && <Badge variant="outline" className="gap-1"><CalendarClock className="h-3 w-3" /> Valid to {new Date(r.valid_until).toLocaleDateString()}</Badge>}
                  <Badge variant={r.status === "active" ? "default" : "outline"}>{r.status}</Badge>
                </div>
              </div>
              {r.instructions && <p className="text-sm mt-2">{r.instructions}</p>}
              {r.is_controlled && (
                <div className="mt-2 flex items-center gap-1 text-xs text-destructive"><ShieldAlert className="h-3 w-3" /> Controlled</div>
              )}
              <div className="mt-3 text-xs text-muted-foreground">
                By {r.providers?.full_name ?? "—"}
                {r.providers?.mdcn_folio ? ` (MDCN ${r.providers.mdcn_folio})` : ""}
                {r.providers?.user_id && prescribers.find((p) => p.name === r.providers?.full_name)?.profileNumber
                  ? ` · ${prescribers.find((p) => p.name === r.providers?.full_name)?.profileNumber}`
                  : ""}
                {" · "}For {r.patients?.full_name ?? "—"} · {new Date(r.created_at).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      )}
     </div>
    </div>
  );
}
