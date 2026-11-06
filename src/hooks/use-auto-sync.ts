import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

export function useAutoSync() {
  const qc = useQueryClient();
  useEffect(() => {
    if (typeof window === "undefined") return;
    let channel: any = null;
    let supabase: any = null;
    let cancelled = false;
    const refresh = () => qc.invalidateQueries();
    import("@/integrations/supabase/client").then((mod) => {
      if (cancelled) return;
      supabase = mod.supabase;
      channel = supabase
        .channel("global-autosync")
        .on("postgres_changes", { event: "*", schema: "public", table: "bookings" }, refresh)
        .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, refresh)
        .on("postgres_changes", { event: "*", schema: "public", table: "payments" }, refresh)
        .on("postgres_changes", { event: "*", schema: "public", table: "appointments" }, refresh)
        .on("postgres_changes", { event: "*", schema: "public", table: "notifications" }, refresh)
        .subscribe();
    }).catch(() => {});
    const interval = setInterval(refresh, 30000);
    const onFocus = () => refresh();
    const onVisible = () => { if (!document.hidden) refresh(); };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      if (supabase && channel) supabase.removeChannel(channel);
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [qc]);
}
