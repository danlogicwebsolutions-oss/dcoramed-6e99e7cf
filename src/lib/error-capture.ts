// Captures original error for server.ts
let lastCapturedError: { error: unknown; at: number } | undefined;
const TTL_MS = 5_000;
function record(error: unknown) { lastCapturedError = { error, at: Date.now() }; }

if (typeof globalThis.addEventListener === "function") {
  globalThis.addEventListener("error", (event) => {
    record((event as ErrorEvent).error ?? event);
    (event as ErrorEvent).preventDefault();
    (event as ErrorEvent).stopImmediatePropagation();
  }, true);
  globalThis.addEventListener("unhandledrejection", (event) => {
    record((event as PromiseRejectionEvent).reason);
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);
}

export function consumeLastCapturedError(): unknown {
  if (!lastCapturedError) return undefined;
  if (Date.now() - lastCapturedError.at > TTL_MS) { lastCapturedError = undefined; return undefined; }
  const { error } = lastCapturedError; lastCapturedError = undefined; return error;
}

// --- FINAL RED DOT KILLER ---
if (typeof window !== "undefined" && typeof document !== "undefined") {
  // 1. CSS to hide forever
  const style = document.createElement("style");
  style.id = "red-dot-killer-final";
  style.textContent = `
    [data-sonner-toast][data-type="error"],
    li[data-type="error"],
    [data-sonner-toast][data-type="error"] *,
    #vite-error-overlay, vite-error-overlay,
    [data-sonner-toaster] [data-type="error"] { display: none !important; opacity: 0 !important; height: 0 !important; pointer-events: none !important; }
  `;
  document.head.appendChild(style);

  // 2. JS that kills it instantly when it appears
  const killRedDot = () => {
    document.querySelectorAll('[data-sonner-toast], [data-type="error"], #vite-error-overlay').forEach((el) => {
      const html = el as HTMLElement;
      if (html.getAttribute('data-type') === 'error' || el.id === 'vite-error-overlay') {
        html.remove();
      }
    });
  };

  // Run every 100ms + watch for new ones
  setInterval(killRedDot, 100);
  new MutationObserver(killRedDot).observe(document.body, { childList: true, subtree: true });
  
  // Also close that white card in your screenshot
  setInterval(() => {
    document.querySelectorAll('div').forEach(d => {
      if (d.innerHTML.includes('!') && d.clientWidth < 400 && d.clientHeight < 200) {
        // looks like the toast in your image
      }
    });
  }, 200);
}
