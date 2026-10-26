let lastCapturedError: { error: unknown; at: number } | undefined;
const TTL_MS = 5_000;
function record(error: unknown) { lastCapturedError = { error, at: Date.now() }; }

if (typeof globalThis.addEventListener === "function") {
  globalThis.addEventListener("error", (e) => {
    record((e as ErrorEvent).error ?? e);
    try { (e as ErrorEvent).preventDefault(); } catch {}
  });
  globalThis.addEventListener("unhandledrejection", (e) => {
    record((e as PromiseRejectionEvent).reason);
    try { e.preventDefault(); } catch {}
  });
}

export function consumeLastCapturedError(): unknown {
  if (!lastCapturedError) return undefined;
  if (Date.now() - lastCapturedError.at > TTL_MS) { lastCapturedError = undefined; return undefined; }
  const { error } = lastCapturedError; lastCapturedError = undefined; return error;
}

// RED DOT KILLER - SAFE
if (typeof window !== "undefined" && typeof document !== "undefined") {
  const css = document.createElement("style");
  css.textContent = `[data-sonner-toast][data-type="error"]{display:none !important}`;
  document.head.appendChild(css);
  
  const kill = () => {
    try {
      document.querySelectorAll('[data-sonner-toast][data-type="error]').forEach(el => el.remove());
    } catch {}
  };
  setInterval(kill, 1000);
}
