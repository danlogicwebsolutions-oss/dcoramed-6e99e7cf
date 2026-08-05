import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { PageShell, EmptyState } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ShieldAlert } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/disputes")({
  head: () => ({ meta: [{ title: "Disputes & Complaints — D-Coramed" }, { name: "robots", content: "noindex" }] }),
  component: Disputes,
});

const CATEGORIES = ["Payment or refund", "Clinical care", "Prescription or pharmacy", "Lab result", "Conduct", "Other"];

function Disputes() {
  const { user, primaryRole } = useAuth();
  const isAdmin = primaryRole === "platform_admin";
  const [rows, setRows] = useState<any[]>([]);
  const [form, setForm] = useState({ category: CATEGORIES[0]!, subject: "", description: "" });
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase.from("disputes").select("*").order("created_at", { ascending: false });
    setRows(data ?? []);
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function submit() {
    if (!user) return;
    if (!form.subject.trim() || !form.description.trim()) return toast.error("Subject and description are required.");
    setBusy(true);
    const { error } = await supabase.from("disputes").insert({
      raised_by_user_id: user.id,
      raised_by_role: primaryRole,
      category: form.category,
      subject: form.subject.trim().slice(0, 200),
      description: form.description.trim().slice(0, 4000),
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    setForm({ category: CATEGORIES[0]!, subject: "", description: "" });
    toast.success("Complaint submitted — our team will respond shortly.");
    void load();
  }

  async function resolve(id: string, status: string) {
    const { error } = await supabase.from("disputes").update({
      status, handled_by: user?.id ?? null, handled_at: new Date().toISOString(),
    }).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success(`Marked ${status}`);
    void load();
  }

  return (
    <PageShell
      icon={ShieldAlert}
      eyebrow="Support"
      title="Disputes & Complaints"
      description="Raise a formal complaint about a consultation, payment or order. Every case is logged and reviewed by the D-Coramed compliance team."
    >
      {!isAdmin && (
        <div className="glass-panel rounded-2xl p-5 space-y-3">
          <h2 className="font-semibold text-primary">Raise a new complaint</h2>
          <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
          <Input placeholder="Subject" maxLength={200} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          <Textarea rows={4} maxLength={4000} placeholder="Describe what happened…" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Button onClick={submit} disabled={busy}>Submit complaint</Button>
        </div>
      )}

      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border/40 font-semibold text-primary">
          {isAdmin ? "All cases" : "My cases"}
        </div>
        {rows.length === 0 ? (
          <EmptyState icon={ShieldAlert} title="No cases" description="Complaints you raise appear here with their live status." />
        ) : (
          <div className="divide-y divide-border/40">
            {rows.map((d) => (
              <div key={d.id} className="px-5 py-4 space-y-2">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="font-medium text-primary">{d.subject}</div>
                  <Badge variant={d.status === "open" ? "default" : "secondary"}>{d.status}</Badge>
                </div>
                <div className="text-xs text-muted-foreground">{d.category} · {new Date(d.created_at).toLocaleString()}</div>
                <p className="text-sm whitespace-pre-wrap">{d.description}</p>
                {isAdmin && d.status === "open" && (
                  <div className="flex gap-2 pt-1">
                    <Button size="sm" variant="outline" onClick={() => resolve(d.id, "investigating")}>Investigating</Button>
                    <Button size="sm" onClick={() => resolve(d.id, "resolved")}>Mark resolved</Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}