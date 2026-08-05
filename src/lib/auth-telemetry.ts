/**
 * Client-side, fire-and-forget wrapper around the auth telemetry recorder.
 * Never throws and never blocks a sign-in / sign-out path.
 */
import { recordAuthEvent } from "@/lib/auth-telemetry.functions";

type Event = Parameters<typeof recordAuthEvent>[0] extends { data: infer D } ? D : never;

export function trackAuth(payload: {
  event: Event extends { event: infer E } ? E : string;
  outcome?: string;
  userId?: string;
  hasSub?: boolean;
  subjectMatches?: boolean;
  detail?: string;
}) {
  try {
    const route = typeof window !== "undefined" ? window.location.pathname : undefined;
    void (recordAuthEvent as unknown as (a: { data: unknown }) => Promise<unknown>)({
      data: { ...payload, route },
    }).catch(() => {});
  } catch {
    /* telemetry must never break auth */
  }
}
