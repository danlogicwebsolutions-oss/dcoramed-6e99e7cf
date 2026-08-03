#!/usr/bin/env node
/**
 * Dependency vulnerability guard.
 *
 * Runs `bun audit --json` (falls back to `npm audit --json`) and fails the
 * build when any advisory at or above THRESHOLD is present, or when one of
 * the explicitly pinned packages regresses below its known-good version.
 *
 * Used by CI (.github/workflows/dependency-scan.yml) to block merges.
 */
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

const SEVERITY_ORDER = ["info", "low", "moderate", "high", "critical"];
const THRESHOLD = process.env.AUDIT_THRESHOLD ?? "moderate";

/** Packages we have already remediated — CI must not let them regress. */
export const PINNED = {
  "js-yaml": "5.2.3",
  "@tanstack/react-start": "1.168.34",
  "@tanstack/react-router": "1.170.18",
};

function run(cmd) {
  try {
    return execSync(cmd, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  } catch (e) {
    // audit tools exit non-zero when advisories exist; the JSON is still on stdout
    return e.stdout?.toString() ?? "";
  }
}

function parseAdvisories(raw) {
  const found = [];
  for (const line of raw.split("\n").map((l) => l.trim()).filter(Boolean)) {
    let json;
    try { json = JSON.parse(line); } catch { continue; }
    // npm audit shape
    if (json.vulnerabilities && !Array.isArray(json.vulnerabilities)) {
      for (const [name, v] of Object.entries(json.vulnerabilities)) {
        if (v?.severity) found.push({ name, severity: v.severity, title: v.via?.[0]?.title ?? "" });
      }
    }
    // bun audit shape
    if (Array.isArray(json.advisories)) {
      for (const a of json.advisories) found.push({ name: a.module_name ?? a.name, severity: a.severity, title: a.title ?? "" });
    }
  }
  return found;
}

function resolvedVersions() {
  const lock = (() => { try { return readFileSync("bun.lock", "utf8"); } catch { return ""; } })();
  const out = {};
  for (const name of Object.keys(PINNED)) {
    const m = lock.match(new RegExp(`"${name.replace(/[/@]/g, "\\$&")}@([0-9][^"]*)"`));
    if (m) out[name] = m[1];
  }
  return out;
}

const raw = run("bun audit --json") || run("npm audit --json");
const advisories = parseAdvisories(raw);
const blocking = advisories.filter(
  (a) => SEVERITY_ORDER.indexOf(a.severity) >= SEVERITY_ORDER.indexOf(THRESHOLD),
);

const versions = resolvedVersions();
const regressions = Object.entries(PINNED).filter(([name, min]) => {
  const actual = versions[name];
  if (!actual) return false;
  const cmp = (a, b) => a.split(".").map(Number).reduce((acc, n, i) => acc || n - Number(b.split(".")[i] ?? 0), 0);
  return cmp(actual, min) < 0;
});

console.log("Resolved pinned versions:", JSON.stringify(versions, null, 2));

if (blocking.length === 0 && regressions.length === 0) {
  console.log(`✅ No advisories at or above "${THRESHOLD}" and no pinned-package regressions.`);
  process.exit(0);
}

for (const a of blocking) console.error(`❌ ${a.severity.toUpperCase()} ${a.name}: ${a.title}`);
for (const [name, min] of regressions) console.error(`❌ ${name} resolved to ${versions[name]}, below remediated ${min}`);
console.error("\nDependency guard failed — merge blocked. Update the package and regenerate bun.lock.");
process.exit(1);