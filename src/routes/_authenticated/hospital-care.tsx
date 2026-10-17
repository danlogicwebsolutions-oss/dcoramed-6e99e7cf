import { pageMeta } from "@/lib/page-meta";
import { PatientAnnouncementTicker } from "@/components/hospital/announcement-ticker";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  Activity, Building2, CalendarDays, CreditCard, HeartPulse, Receipt, Stethoscope,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import {
  getMyHospitalCare, payMyHospitalInvoice, type PatientHospitalRecord,
} from "@/lib/hospital-patient-portal.functions";

export const Route = createFileRoute("/_authenticated/hospital-care")({
  head: () => pageMeta("My Hospital Care", "Your hospital visits, vitals, treatment progress and bills."),
  component: HospitalCarePage,
});

const NGN = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });
const naira = (kobo: number) => NGN.format(kobo / 100);

const STAGES = [
  { key: "reception", label: "Reception" },
  { key: "triage", label: "Triage" },
  { key: "doctor", label: "Doctor" },
  { key: "diagnostics", label: "Tests" },
  { key: "review", label: "Review" },
  { key: "pharmacy", label: "Pharmacy" },
  { key: "billing", label: "Billing" },
  { key: "completed", label: "Done" },
];

function StageTrail({ stage }: { stage: string }) {
  const current = Math.max(0, STAGES.findIndex((s) => s.key === stage));
  return (
    <ol className="flex flex-wrap gap-1.5" aria-label="Visit progress">
      {STAGES.map((s, i) => (
        <li
          key={s.key}
          className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
            i < current
              ? "bg-primary/15 text-primary"
              : i === current
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground"
          }`}
        >
          {s.label}
        </li>
      ))}
    </ol>
  );
}

function HospitalCarePage() {
  const { user } = useAuth();
  const load = useServerFn(getMyHospitalCare);
  const pay = useServerFn(payMyHospitalInvoice);
  const [records, setRecords] = useState<PatientHospitalRecord[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [reload, setReload] = useState(0);
  const [paying, setPaying] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setLoadError(false);
    setRecords(null);
    load()
      .then((rows) => { if (alive) setRecords(rows as PatientHospitalRecord[]); })
      .catch(() => { if (alive) setLoadError(true); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reload]);

  async function onPay(invoiceId: string) {
    const email = user?.email;
    if (!email) return toast.error("Add an email to your account before paying online.");
    setPaying(invoiceId);
    try {
      const res = await pay({
        data: { invoiceId, email, callbackUrl: `${window.location.origin}/hospital-care` },
      });
      window.location.href = res.authorizationUrl;
    } catch (e: any) {
      toast.error(e?.message ?? "We could not start that payment.");
      setPaying(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6">
      <PatientAnnouncementTicker />
      <header>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">My hospital care</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your visits, vitals, treatment stage and bills at every hospital you attend.
        </p>
      </header>

      {loadError ? (
        <div role="alert" className="space-y-3">
          <p className="text-destructive">Your hospital records could not be loaded. Please try again.</p>
          <Button variant="outline" onClick={() => setReload((value) => value + 1)}>Try again</Button>
        </div>
      ) : !records ? (
        <div className="h-40 animate-pulse rounded-2xl bg-muted/50" />
      ) : records.length === 0 ? (
        <Card>
          <CardContent className="space-y-4 p-8 text-center">
            <Building2 className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              You have no hospital visits yet. Book an appointment and your file opens automatically
              when you arrive at the hospital.
            </p>
            <Button asChild className="rounded-full">
              <Link to="/book-consult">Book an appointment</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        records.map((r) => (
          <Card key={r.hospitalPatientId}>
            <CardHeader>
              <CardTitle className="flex flex-wrap items-center gap-2 text-lg">
                <Building2 className="h-5 w-5 text-primary" aria-hidden="true" />
                {r.hospital.name}
                <Badge variant="secondary">File no. {r.mrn}</Badge>
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                {[r.hospital.address, r.hospital.phone].filter(Boolean).join(" · ") || "Hospital record"}
                {r.bloodGroup ? ` · Blood group ${r.bloodGroup}` : ""}
                {r.allergies ? ` · Allergies: ${r.allergies}` : ""}
              </p>
            </CardHeader>
            <CardContent className="space-y-5">
              {r.encounters.length === 0 ? (
                <p className="text-sm text-muted-foreground">No visits recorded yet.</p>
              ) : (
                r.encounters.map((e) => (
                  <div key={e.id} className="rounded-2xl border border-border p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-semibold">
                        <CalendarDays className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                        {new Date(e.openedAt).toLocaleDateString("en-NG", {
                          day: "numeric", month: "long", year: "numeric",
                        })}
                        {e.number ? <span className="text-muted-foreground">· {e.number}</span> : null}
                      </div>
                      <Badge variant={e.status === "closed" ? "secondary" : "default"}>
                        {e.status === "closed" ? "Completed" : "In progress"}
                      </Badge>
                    </div>

                    {e.chiefComplaint ? (
                      <p className="mt-2 flex gap-2 text-sm text-muted-foreground">
                        <Stethoscope className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        {e.chiefComplaint}
                      </p>
                    ) : null}

                    <div className="mt-3">
                      <StageTrail stage={e.stage} />
                    </div>

                    {e.vitals ? (
                      <div className="mt-4 rounded-xl bg-muted/50 p-3">
                        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          <HeartPulse className="h-4 w-4" aria-hidden="true" /> Vitals taken
                        </p>
                        <dl className="mt-2 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
                          {[
                            ["Blood pressure", e.vitals.systolic && e.vitals.diastolic ? `${e.vitals.systolic}/${e.vitals.diastolic} mmHg` : null],
                            ["Pulse", e.vitals.pulse ? `${e.vitals.pulse} bpm` : null],
                            ["Temperature", e.vitals.temperature ? `${e.vitals.temperature} °C` : null],
                            ["Oxygen", e.vitals.spo2 ? `${e.vitals.spo2}%` : null],
                            ["Weight", e.vitals.weight ? `${e.vitals.weight} kg` : null],
                          ]
                            .filter(([, v]) => v)
                            .map(([k, v]) => (
                              <div key={k as string}>
                                <dt className="text-xs text-muted-foreground">{k}</dt>
                                <dd className="font-medium">{v}</dd>
                              </div>
                            ))}
                        </dl>
                      </div>
                    ) : (
                      <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                        <Activity className="h-4 w-4" aria-hidden="true" /> Vitals will appear here once the nurse records them.
                      </p>
                    )}

                    {e.invoice ? (
                      <div className="mt-4 rounded-xl border border-border p-3">
                        <p className="flex items-center gap-2 text-sm font-semibold">
                          <Receipt className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                          Bill {e.invoice.number ?? ""}
                        </p>
                        <ul className="mt-2 space-y-1 text-sm">
                          {e.invoice.items.map((i, idx) => (
                            <li key={idx} className="flex justify-between gap-4">
                              <span className="text-muted-foreground">
                                {i.description}
                                {i.quantity > 1 ? ` × ${i.quantity}` : ""}
                              </span>
                              <span>{naira(i.unitPriceKobo * i.quantity)}</span>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                          <span className="text-base font-bold">{naira(e.invoice.totalKobo)}</span>
                          {e.invoice.status === "paid" ? (
                            <Badge variant="secondary">
                              Paid{e.invoice.paidAt ? ` · ${new Date(e.invoice.paidAt).toLocaleDateString("en-NG")}` : ""}
                            </Badge>
                          ) : (
                            <Button
                              className="rounded-full"
                              disabled={paying === e.invoice.id || e.invoice.totalKobo < 100 || e.invoice.status === "cancelled"}
                              onClick={() => { if (e.invoice) void onPay(e.invoice.id); }}
                            >
                              <CreditCard className="h-4 w-4" aria-hidden="true" />
                              {paying === e.invoice.id ? "Opening payment…" : "Pay this bill"}
                            </Button>
                          )}
                        </div>
                      </div>
                    ) : null}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
