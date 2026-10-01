import { useEffect, useState } from "react";
import { Megaphone } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Row = { id: string; message: string; kind: string };
const ICON: Record<string, string> = { birthday: "🎂", urgent: "⚠️", update: "📢", notice: "•" };

/** Smooth scrolling news bar of live hospital announcements (RLS decides staff vs patient visibility). */
export function AnnouncementTicker({ hospitalId, audience }: { hospitalId: string | null | undefined; audience: "staff" | "patients" }) {
  const [rows, setRows] = useState<Row[]>([]);
  useEffect(() => {
    if (!hospitalId) return;
    let alive = true;
    const load = async () => {
      const now = new Date().toISOString();
      const { data } = await supabase
        .from("hospital_announcements")
        .select("id, message, kind")
        .eq("hospital_id", hospitalId)
        .in("audience", [audience, "all"])
        .lte("starts_at", now)
        .or(`ends_at.is.null,ends_at.gt.${now}`)
        .order("starts_at", { ascending: false })
        .limit(10);
      const { data: sys } = await supabase
        .from("system_announcements")
        .select("id, message, kind")
        .lte("starts_at", now)
        .or(`ends_at.is.null,ends_at.gt.${now}`)
        .order("starts_at", { ascending: false })
        .limit(5);
      const sysRows = (sys ?? []).map((r) => ({ ...r, message: `D-CORAMED: ${r.message}`, kind: r.kind === "maintenance" ? "urgent" : r.kind }));
      if (alive) setRows([...sysRows, ...((data ?? []) as Row[])]);
    };
    void load();
    const t = setInterval(load, 60_000);
    // Instant refresh the moment the admin posts or sends
    const ch = supabase
      .channel(`ticker-${hospitalId}-${audience}-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "hospital_announcements", filter: `hospital_id=eq.${hospitalId}` }, () => void load())
      .subscribe();
    return () => { alive = false; clearInterval(t); void supabase.removeChannel(ch); };
  }, [hospitalId, audience]);

  if (!rows.length) return null;
  const text = rows.map((r) => `${ICON[r.kind] ?? "•"} ${r.message}`).join("     ·     ");
  return (
    <div role="region" aria-label="Hospital announcements" className="group mb-4 flex items-center gap-2 overflow-hidden rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-sm">
      <Megaphone className="h-4 w-4 shrink-0 text-primary" aria-hidden />
      <div className="relative flex-1 overflow-hidden">
        <p className="sr-only">{text}</p>
        <div aria-hidden className="ticker-track flex w-max gap-16 whitespace-nowrap group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          <span>{text}</span><span>{text}</span>
        </div>
      </div>
    </div>
  );
}

/** Patient-side: shows the news bar for each hospital the signed-in patient is registered with. */
export function PatientAnnouncementTicker() {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    void (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      const { data } = await supabase.from("hospital_patients").select("hospital_id").eq("user_id", u.user.id);
      setIds([...new Set((data ?? []).map((r) => r.hospital_id))]);
    })();
  }, []);
  return <>{ids.map((id) => <AnnouncementTicker key={id} hospitalId={id} audience="patients" />)}</>;
}
