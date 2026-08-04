import { createFileRoute } from "@tanstack/react-router";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, application/csp-report, application/reports+json",
};

/** Hard cap on the report body we will parse. Anything larger is dropped. */
const MAX_BODY_BYTES = 16_000;
/** Per-source burst ceiling, best-effort within a single worker instance. */
const RATE_LIMIT = { windowMs: 60_000, max: 30 };
const hits = new Map<string, { count: number; resetAt: number }>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || now > entry.resetAt) {
    hits.set(key, { count: 1, resetAt: now + RATE_LIMIT.windowMs });
    if (hits.size > 5_000) {
      for (const [k, v] of hits) if (now > v.resetAt) hits.delete(k);
    }
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT.max;
}

const str = (v: unknown, max: number) => (v == null ? "" : String(v).slice(0, max));

/** Normalises both the legacy `csp-report` body and the Reporting API array. */
function normalise(parsed: unknown): Record<string, unknown>[] {
  if (Array.isArray(parsed)) {
    return parsed
      .filter((r) => r && typeof r === "object")
      .map((r: any) => (r.type === "csp-violation" || r.body ? r.body ?? r : r));
  }
  if (parsed && typeof parsed === "object") {
    const o = parsed as any;
    return [o["csp-report"] ?? o.body ?? o];
  }
  return [];
}

/**
 * Content-Security-Policy violation sink. Browsers POST here automatically via
 * the `report-uri` / `report-to` directive, so the endpoint is unauthenticated
 * by design and treats every field as hostile: the body is size-capped, the
 * source is rate limited, nothing is echoed back, and repeats of the same
 * violation fold into one alert with an occurrence counter.
 */
export const Route = createFileRoute("/api/public/csp-report")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS }),
      POST: async ({ request }) => {
        // Always 204: a reporting endpoint must never leak processing detail.
        const done = new Response(null, { status: 204, headers: CORS });
        try {
          const ip =
            request.headers.get("cf-connecting-ip") ??
            request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
            "unknown";
          if (rateLimited(ip)) return done;

          const declared = Number(request.headers.get("content-length") ?? 0);
          if (declared > MAX_BODY_BYTES) return done;
          const raw = await request.text();
          if (raw.length > MAX_BODY_BYTES) return done;

          let parsed: unknown;
          try { parsed = JSON.parse(raw); } catch { return done; }

          const reports = normalise(parsed).slice(0, 5);
          if (!reports.length) return done;

          const { logAdminAlert, alertFingerprint } = await import("@/lib/admin-alerts.server");
          const userAgent = str(request.headers.get("user-agent"), 200);
          const referer = str(request.headers.get("referer"), 300);

          for (const r of reports as any[]) {
            const directive = str(r["violated-directive"] ?? r["effective-directive"] ?? r.effectiveDirective, 120) || "unknown";
            const blocked = str(r["blocked-uri"] ?? r.blockedURL, 300) || "inline";
            const documentUri = str(r["document-uri"] ?? r.documentURL, 300);
            const disposition = str(r.disposition, 40) || "enforce";

            // Group by what was blocked and where — not by visitor, so one bad
            // asset produces one alert no matter how many people hit it.
            let blockedOrigin = blocked;
            try { blockedOrigin = new URL(blocked).origin; } catch { /* inline/eval/data keywords */ }
            let documentPath = documentUri;
            try { documentPath = new URL(documentUri).pathname; } catch { /* already a path */ }

            const fingerprint = await alertFingerprint("csp", directive, blockedOrigin, documentPath, disposition);

            // Browser extensions inject scripts we do not control; log them for
            // completeness but never as an actionable warning.
            const isExtension = /^(chrome|moz|safari|chrome-extension|moz-extension|webkit)-?/iu.test(blocked);
            const isReportOnly = disposition === "report" || disposition === "reporting";

            await logAdminAlert({
              kind: "csp_violation",
              severity: isExtension || isReportOnly ? "info" : "warning",
              title: `CSP ${isReportOnly ? "report-only " : ""}violation: ${directive}`,
              message: `Blocked ${blocked} on ${documentPath || "unknown page"}`,
              fingerprint,
              context: {
                directive,
                effective_directive: str(r["effective-directive"] ?? r.effectiveDirective, 120),
                blocked_uri: blocked,
                blocked_origin: blockedOrigin,
                document_uri: documentUri,
                document_path: documentPath,
                referrer: str(r.referrer, 300) || referer,
                source_file: str(r["source-file"] ?? r.sourceFile, 300),
                line_number: Number(r["line-number"] ?? r.lineNumber ?? 0) || null,
                column_number: Number(r["column-number"] ?? r.columnNumber ?? 0) || null,
                script_sample: str(r["script-sample"] ?? r.sample, 200),
                status_code: Number(r["status-code"] ?? r.statusCode ?? 0) || null,
                original_policy: str(r["original-policy"] ?? r.originalPolicy, 600),
                disposition,
                user_agent: userAgent,
                report_ip: ip,
                reported_at: new Date().toISOString(),
              },
            });
          }
        } catch {
          // Never surface internals to an unauthenticated reporter.
        }
        return done;
      },
    },
  },
});
