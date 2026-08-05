#!/usr/bin/env node
/**
 * Build-and-smoke test.
 *
 * Two phases:
 *  1. Assert the production build emitted a complete Cloudflare worker bundle.
 *  2. Boot an SSR server and assert every public route renders real HTML.
 *
 * The production preset is `cloudflare-module`, which `vite preview` cannot
 * serve (it needs workerd via wrangler). Phase 2 therefore boots the app's own
 * SSR server, which resolves the same route tree and server functions.
 * Point SMOKE_BASE_URL at any already-running deployment to check that instead.
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";

const PORT = process.env.SMOKE_PORT ?? "4173";
const ROUTES = [
  "/",
  "/about",
  "/services",
  "/faq",
  "/contact",
  "/guides/online-consultation-prep",
  "/auth",
  "/admin-login",
  "/booking",
  "/reset-password",
  "/profile",
  "/privacy",
  "/terms",
  "/privacy-and-terms-and-compliance",
  "/sitemap.xml",
  "/robots.txt",
];

// ---------------------------------------------------------------- phase 1
const ARTIFACTS = [
  "dist/server/index.mjs",
  "dist/server/wrangler.json",
  "dist/client",
  "dist/nitro.json",
];

let failed = false;
const external = process.env.SMOKE_BASE_URL;

if (!external) {
  console.log("— build artifacts —");
  for (const artifact of ARTIFACTS) {
    const ok = existsSync(artifact);
    console.log(`${ok ? "✅" : "❌"} ${artifact}`);
    if (!ok) failed = true;
  }
  if (failed) {
    console.log("\n❌ Smoke test failed: run `bun run build` first.");
    process.exit(1);
  }
}

// ---------------------------------------------------------------- phase 2
const base = external ?? `http://localhost:${PORT}`;

// The production preset is a Cloudflare module worker, which `vite preview`
// cannot serve. Boot the app's SSR server instead — same route tree, same
// server functions, real HTML out.
const server = external
  ? null
  : spawn("npx", ["vite", "dev", "--port", PORT, "--strictPort"], {
      stdio: ["ignore", "pipe", "pipe"],
      env: process.env,
    });
server?.stdout.on("data", (d) => process.stdout.write(`[server] ${d}`));
server?.stderr.on("data", (d) => process.stderr.write(`[server] ${d}`));

async function waitForServer(timeoutMs = 90_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${base}/`);
      if (res.ok) return true;
    } catch { /* retry */ }
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
}

try {
  console.log(`\n— routes (${base}) —`);
  if (!(await waitForServer())) throw new Error("SSR server never became ready");
  for (const route of ROUTES) {
    const res = await fetch(`${base}${route}`, { redirect: "manual" });
    const body = await res.text();
    // A route is healthy when it returns a 2xx with a non-trivial body, or an
    // intentional redirect. Anything else (404/500, blank page) is a failure.
    const redirected = res.status >= 300 && res.status < 400;
    // HTML pages must be substantial; text/xml endpoints just need content.
    const minBytes = /\.(txt|xml)$/.test(route) ? 1 : 500;
    const ok = redirected || (res.ok && body.length >= minBytes);
    console.log(`${ok ? "✅" : "❌"} ${route} → ${res.status} (${body.length} bytes)`);
    if (!ok) failed = true;
  }
} catch (e) {
  console.error("❌ Smoke test error:", e.message);
  failed = true;
} finally {
  server?.kill("SIGTERM");
}

console.log(failed ? "\n❌ Smoke test failed." : "\n✅ Smoke test passed.");
process.exit(failed ? 1 : 0);