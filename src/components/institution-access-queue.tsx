import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Building2, Loader2, ShieldCheck } from "lucide-react";
import {
  listInstitutionAccessRequests,
  decideInstitutionAccess,
} from "@/lib/institution-access.functions";

const LABEL: Record<string, string> = {
  pharmacy_admin: "Pharmacy",
  lab_admin: "Laboratory",
  hmo_admin: "HMO",
};

/**
 * Platform-admin queue for institutional portal access. Pharmacy, lab and HMO
 * accounts hold no platform-wide data access until approved here.
 */
export function InstitutionAccessQueue() {
  const list = useServerFn(listInstitutionAccessRequests);
  const decide = useServerFn(decideInstitutionAccess);
  const [rows, setRows] = useState<any[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = async () => {
    try {
      setRows((await list({ data: undefined as any })) as any[]);
    } catch {
      setRows([]);
    }
  };
  useEffect(() => {
    void load();
  }, []);

  const act = async (id: string, decision: "approved" | "rejected") => {
    setBusy(id);
    try {
      await decide({ data: { id, decision } });
      toast.success(decision === "approved" ? "Institution access granted" : "Request rejected");
      await load();
    } catch (e: any) {
      toast.error(e?.message ?? "Could not update this request");
    } finally {
      setBusy(null);
    }
  };

  const pending = (rows ?? []).filter((r) => r.status === "pending");

  return (
    <div className="rounded-2xl border border-border bg-card/60 p-6 backdrop-blur">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-5 w-5 text-accent" />
        <h2 className="font-semibold text-primary">Institution access requests</h2>
        <Badge variant="secondary" className="ml-auto">{pending.length} pending</Badge>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        Pharmacy, laboratory and HMO sign-ups receive no patient data until you verify the
        organisation and approve them here.
      </p>

      {rows === null ? (
        <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading requests…
        </div>
      ) : rows.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">No institutional requests yet.</p>
      ) : (
        <div className="mt-4 space-y-3">
          {rows.map((r) => (
            <div key={r.id} className="rounded-xl border border-border p-4 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <Building2 className="h-4 w-4 text-accent" />
                <span className="font-semibold text-primary">
                  {r.organisation_name || r.full_name || "Unnamed account"}
                </span>
                <Badge variant="outline">{LABEL[r.requested_role] ?? r.requested_role}</Badge>
                <Badge variant={r.status === "approved" ? "default" : "secondary"}>{r.status}</Badge>
                {r.profile_number ? (
                  <span className="text-xs text-muted-foreground">{r.profile_number}</span>
                ) : null}
              </div>
              {r.status === "pending" ? (
                <div className="mt-3 flex gap-2">
                  <Button size="sm" disabled={busy === r.id} onClick={() => act(r.id, "approved")}>
                    Approve access
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy === r.id}
                    onClick={() => act(r.id, "rejected")}
                  >
                    Reject
                  </Button>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}