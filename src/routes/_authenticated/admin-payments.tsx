import { csvSafe } from "@/lib/csv-safe";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageShell } from "@/components/page-shell";
import { PaymentAuditLog } from "@/components/payment-audit-log";
import { WebhookReplay } from "@/components/webhook-replay";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ShieldAlert, Download, Search } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin-payments")({
  head: () => ({
    meta: [
      { title: "Payment & Booking Integrity — D-Coramed Admin" },
      { name: "description", content: "Review every D-Coramed booking payment state change and lifecycle action with filters for suspicious activity." },
      { property: "og:title", content: "Payment & Booking Integrity — D-Coramed Admin" },
      { property: "og:description", content: "Audit booking payment state changes and lifecycle actions across the platform." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPayments,
});

const ALL = "__all__";

type EventRow = {
  id: string;
  created_at: string;
  booking_id: string;
  action: string;
  actor_role: string | null;
  actor_user_id: string | null;
  from_status: string | null;
  to_status: string | null;
  from_payment_status: string | null;
  to_payment_status: string | null;
  note: string | null;
};

function AdminPayments() {
  const [events, setEvents] = useState<EventRow[]>([]);
  const [action, setAction] = useState(ALL);
  const [role, setRole] = useState(ALL);
  const [query, setQuery] = useState("");
  const [suspiciousOnly, setSuspiciousOnly] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("booking_events")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500);
      setEvents((data as EventRow[]) ?? []);
    })();
  }, []);

  const actions = useMemo(() => [...new Set(events.map((e) => e.action))], [events]);
  const roles = useMemo(() => [...new Set(events.map((e) => e.actor_role).filter(Boolean))] as string[], [events]);

  // "Suspicious" = a payment-state change made by a party rather than the
  // payment system or an administrator.
  function isSuspicious(e: EventRow) {
    const changedPayment = e.from_payment_status !== e.to_payment_status && e.to_payment_status !== null;
    return changedPayment && e.actor_role !== "admin" && e.action !== "payment";
  }

  const filtered = events.filter((e) => {
    if (action !== ALL && e.action !== action) return false;
    if (role !== ALL && e.actor_role !== role) return false;
    if (suspiciousOnly && !isSuspicious(e)) return false;
    if (query) {
      const q = query.toLowerCase();
      const hay = `${e.booking_id} ${e.actor_user_id ?? ""} ${e.note ?? ""} ${e.action}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  function exportCsv() {
    const head = ["created_at", "booking_id", "action", "actor_role", "actor_user_id", "from_status", "to_status", "from_payment_status", "to_payment_status", "note"];
    const csv = [
      head.join(","),
      ...filtered.map((e) => head.map((k) => csvSafe((e as any)[k])).join(",")),
    ].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url; a.download = `booking-events-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <PageShell
      icon={ShieldAlert}
      eyebrow="Administration"
      title="Payment & booking integrity"
      description="Every booking payment state change and lifecycle action across the platform, with filters to surface suspicious activity quickly."
    >
      <div className="mb-6">
        <WebhookReplay />
      </div>
      <div className="glass-panel rounded-3xl p-6 space-y-4">
        <h2 className="font-semibold text-primary">Booking lifecycle events</h2>
        <div className="grid md:grid-cols-4 gap-3">
          <div>
            <Label htmlFor="ap-q">Search</Label>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input id="ap-q" className="pl-8" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Booking id, actor, note" />
            </div>
          </div>
          <div>
            <Label htmlFor="ap-action">Action</Label>
            <Select value={action} onValueChange={setAction}>
              <SelectTrigger id="ap-action"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All actions</SelectItem>
                {actions.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="ap-role">Actor role</Label>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger id="ap-role"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All roles</SelectItem>
                {roles.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-end gap-2">
            <Button variant={suspiciousOnly ? "default" : "outline"} onClick={() => setSuspiciousOnly((v) => !v)} className="flex-1">
              Suspicious only
            </Button>
            <Button variant="outline" onClick={exportCsv}><Download className="h-4 w-4" /></Button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="text-muted-foreground">
              <tr className="border-b border-border">
                <th className="text-left py-2 pr-3">When</th>
                <th className="text-left py-2 pr-3">Action</th>
                <th className="text-left py-2 pr-3">Actor</th>
                <th className="text-left py-2 pr-3">Status</th>
                <th className="text-left py-2 pr-3">Payment</th>
                <th className="text-left py-2 pr-3">Booking</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="py-6 text-center text-muted-foreground">No matching events.</td></tr>
              ) : filtered.map((e) => (
                <tr key={e.id} className={`border-b border-border/40 ${isSuspicious(e) ? "bg-destructive/5" : ""}`}>
                  <td className="py-2 pr-3 whitespace-nowrap">{new Date(e.created_at).toLocaleString()}</td>
                  <td className="py-2 pr-3"><Badge variant="outline">{e.action}</Badge></td>
                  <td className="py-2 pr-3">{e.actor_role ?? "—"}</td>
                  <td className="py-2 pr-3">{e.from_status ?? "—"} → {e.to_status ?? "—"}</td>
                  <td className="py-2 pr-3">{e.from_payment_status ?? "—"} → {e.to_payment_status ?? "—"}</td>
                  <td className="py-2 pr-3 font-mono text-[10px]">{e.booking_id.slice(0, 8)}…</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6">
        <PaymentAuditLog />
      </div>
    </PageShell>
  );
}
