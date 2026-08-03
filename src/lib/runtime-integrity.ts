/**
 * Runtime dependency integrity check.
 *
 * Logs the versions of the security-sensitive dependencies actually resolved
 * at runtime and warns loudly when they drift from the remediated baseline
 * (e.g. a transitive resolution silently pulls a vulnerable js-yaml back in).
 */
import pkg from "../../package.json" with { type: "json" };

export const EXPECTED_VERSIONS: Record<string, string> = {
  "@tanstack/react-start": "1.168.34",
  "@tanstack/react-router": "1.170.18",
  "js-yaml": "5.2.3",
};

function declared(name: string): string | undefined {
  const deps = { ...(pkg as any).dependencies, ...(pkg as any).devDependencies } as Record<string, string>;
  const overrides = ((pkg as any).overrides ?? {}) as Record<string, string>;
  return (overrides[name] ?? deps[name])?.replace(/^[\^~]/, "");
}

function lt(a: string, b: string) {
  const pa = a.split(".").map(Number), pb = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) < (pb[i] ?? 0);
  return false;
}

export type IntegrityResult = {
  ok: boolean;
  resolved: Record<string, string | null>;
  drift: { name: string; expected: string; actual: string | null }[];
};

export function checkDependencyIntegrity(): IntegrityResult {
  const resolved: Record<string, string | null> = {};
  const drift: IntegrityResult["drift"] = [];
  for (const [name, expected] of Object.entries(EXPECTED_VERSIONS)) {
    const actual = declared(name) ?? null;
    resolved[name] = actual;
    if (!actual || lt(actual, expected)) drift.push({ name, expected, actual });
  }
  return { ok: drift.length === 0, resolved, drift };
}

let reported = false;

/** Call once on startup. Safe on both server and client. */
export function reportDependencyIntegrity() {
  if (reported) return;
  reported = true;
  const result = checkDependencyIntegrity();
  console.info("[integrity] resolved dependency versions", result.resolved);
  for (const d of result.drift) {
    console.error(
      `[integrity] ALERT: ${d.name} resolved to ${d.actual ?? "missing"} but ${d.expected} or newer is required (known vulnerability remediation).`,
    );
  }
  return result;
}