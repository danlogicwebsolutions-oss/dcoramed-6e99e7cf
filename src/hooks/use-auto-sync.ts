import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/**
 * Auto-sync: invalidates all queries when:
 * 1. Supabase Realtime fires (bookings, profiles, payments, etc.)
 * 2. Every 30s background poll (fallback)
 * 3. Tab becomes visible again / window regains focus
 * No manual Sync button needed.
 */
export function useAutoSync() {
  const qc = useQueryClient();

  useEffect(() => {
    const refresh = () => qc.invalidateQueries();

    // 1. Realtime - listen to main tables
    const channel = supabase
      .channel("global-autosync")
      .on("postgres_changes", { event: "*", schema: "public", table: "bookings" }, refresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, refresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "payments" }, refresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "appointments" }, refresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "notifications" }, refresh)
      .subscribe();

    // 2. Polling fallback every 30s
    const interval = setInterval(refresh, 30_000);

    // 3. Refetch on focus / visible
    const onFocus = () => refresh();
    const onVisible = () => { if (!document.hidden) refresh(); };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [qc]);
}
