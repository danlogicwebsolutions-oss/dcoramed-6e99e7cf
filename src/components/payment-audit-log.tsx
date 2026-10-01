import { csvSafe } from "@/lib/csv-safe";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Receipt, Download, Search } from "lucide-react";

type AuditRow = {
  id: string;
  created_at: string;
  event_type: string;
  paystack_reference: string | null;
  previous_status: string | null;
  new_status: string | null;
  amount_kobo: number | null;
  actor: string | null;
  booking_id: string | null;
};

const ALL = "__all__";

export function PaymentAuditLog() {
  const [rows, setRows] = useState<AuditRow[]>([]);
  const [providerByBooking, setProviderByBooking] = useState<Record<string, string>>({});
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState(ALL);
  const [provider, setProvider] = useState(ALL);

  useEffect(() => {
    (async () => {
      const { data: audit } = await supabase
        .from("payment_audit_log")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500);
      const list = (audit ?? []) as AuditRow[];
      setRows(list);

      const bookingIds = [...new Set(list.map((r) => r.booking_id).filter(Boolean))] as string[];
      if (bookingIds.length === 0) return;
      const { data: bookings } = await supabase
        .from("bookings")
        .select("id, providers(full_name)")
        .in("id", bookingIds);
      const map: Record<string, string> = {};
      for (const b of (bookings ?? []) as any[]) {
        map[b.id] = b.providers?.full_name ?? "Unknown provider";
      }
      setProviderByBooking(map);
    })();
  }, []);

  const statuses = useMemo(
    () => [...new Set(rows.map((r) => r.new_status).filter(Boolean))] as string[],
    [rows],
  );
  const providers = useMemo(
    () => [...new Set(Object.values(providerByBooking))].sort(),
    [providerByBooking],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      const providerName = r.booking_id ? providerByBooking[r.booking_id] ?? "" : "";
      if (status !== ALL && r.new_status !== status) return false;
      if (provider !== ALL && providerName !== provider) return false;
      if (!q) return true;
      return [r.paystack_reference, r.event_type, r.actor, providerName, r.booking_id]
        .some((v) => (v ?? "").toLowerCase().includes(q));
    });
  }, [rows, query, status, provider, providerByBooking]);

  function exportCsv() {
    const header = [
      "created_at", "event_type", "paystack_reference", "provider",
      "previous_status", "new_status", "amount_ngn", "actor", "booking_id",
    ];
    const lines = filtered.map((r) => [
      new Date(r.created_at).toISOString(),
      r.event_type,
      r.paystack_reference ?? "",
      (r.booking_id ? providerByBooking[r.booking_id] : "") ?? "",
      r.previous_status ?? "",
      r.new_status ?? "",
      r.amount_kobo != null ? (r.amount_kobo / 100).toFixed(2) : "",
      r.actor ?? "",
      r.booking_id ?? "",
    ]);
    const csv = [header, ...lines]
      .map((cols) => cols.map((c) => csvSafe(c)).join(","))
      .join("\r\n");
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `dcoramed-payment-audit-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="glass-panel rounded-2xl p-6">
      <h2 className="font-semibold text-primary mb-4 flex items-center gap-2">
        <Receipt className="h-5 w-5 text-accent" /> Payment Audit Log
        <Badge variant="secondary">{filtered.length} of {rows.length}</Badge>
        <Button size="sm" variant="outline" className="ml-auto" onClick={exportCsv} disabled={filtered.length === 0}>
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </h2>

      <div className="grid gap-3 md:grid-cols-3 mb-4">
        <div>
          <Label htmlFor="audit-search" className="text-xs">Search reference, actor or event</Label>
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input id="audit-search" value={query} onChange={(e) => setQuery(e.target.value)}
                   placeholder="PSK_ref, charge.success…" className="pl-8" />
          </div>
        </div>
        <div>
          <Label htmlFor="audit-status" className="text-xs">Status</Label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger id="audit-status" aria-label="Filter by status"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All statuses</SelectItem>
              {statuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="audit-provider" className="text-xs">Provider</Label>
          <Select value={provider} onValueChange={setProvider}>
            <SelectTrigger id="audit-provider" aria-label="Filter by provider"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All providers</SelectItem>
              {providers.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground">No payment events match these filters.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="text-left text-muted-foreground border-b border-border">
              <tr>
                <th className="py-2 pr-3">When</th>
                <th className="py-2 pr-3">Event</th>
                <th className="py-2 pr-3">Paystack Ref</th>
                <th className="py-2 pr-3">Provider</th>
                <th className="py-2 pr-3">Prev</th>
                <th className="py-2 pr-3">New</th>
                <th className="py-2 pr-3">Amount</th>
                <th className="py-2 pr-3">Actor</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="border-b border-border/50">
                  <td className="py-2 pr-3 whitespace-nowrap">{new Date(r.created_at).toLocaleString()}</td>
                  <td className="py-2 pr-3">{r.event_type}</td>
                  <td className="py-2 pr-3 font-mono">{r.paystack_reference ?? "—"}</td>
                  <td className="py-2 pr-3">{(r.booking_id && providerByBooking[r.booking_id]) || "—"}</td>
                  <td className="py-2 pr-3">{r.previous_status ?? "—"}</td>
                  <td className="py-2 pr-3">
                    <Badge variant={r.new_status === "successful" ? "default" : "secondary"}>{r.new_status ?? "—"}</Badge>
                  </td>
                  <td className="py-2 pr-3">{r.amount_kobo != null ? `₦${(r.amount_kobo / 100).toLocaleString()}` : "—"}</td>
                  <td className="py-2 pr-3">{r.actor ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}