#!/usr/bin/env node
/**
 * Build-and-smoke test: boots the production build and asserts the key
 * public routes render. Used after any dependency update.
 */
import { spawn } from "node:child_process";

const PORT = process.env.SMOKE_PORT ?? "4173";
const ROUTES = ["/", "/auth", "/privacy-and-terms-and-compliance", "/robots.txt"];

const server = spawn("npx", ["vite", "preview", "--port", PORT, "--strictPort"], {
  stdio: ["ignore", "pipe", "pipe"],
  env: process.env,
});
server.stdout.on("data", (d) => process.stdout.write(`[preview] ${d}`));
server.stderr.on("data", (d) => process.stderr.write(`[preview] ${d}`));

async function waitForServer(timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`http://localhost:${PORT}/`);
      if (res.ok) return true;
    } catch { /* retry */ }
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
}

let failed = false;
try {
  if (!(await waitForServer())) throw new Error("preview server never became ready");
  for (const route of ROUTES) {
    const res = await fetch(`http://localhost:${PORT}${route}`);
    const body = await res.text();
    const ok = res.ok && body.length > 0;
    console.log(`${ok ? "✅" : "❌"} ${route} → ${res.status} (${body.length} bytes)`);
    if (!ok) failed = true;
  }
} catch (e) {
  console.error("❌ Smoke test error:", e.message);
  failed = true;
} finally {
  server.kill("SIGTERM");
}

console.log(failed ? "\n❌ Smoke test failed." : "\n✅ Smoke test passed.");
process.exit(failed ? 1 : 0);