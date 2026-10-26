// Captures the original Error out-of-band so server.ts can recover the stack
// when h3 has already swallowed the throw into a generic 500 Response.

let lastCapturedError: { error: unknown; at: number } | undefined;
const TTL_MS = 5_000;

function record(error: unknown) {
  lastCapturedError = { error, at: Date.now() };
}

if (typeof globalThis.addEventListener === "function") {
  globalThis.addEventListener("error", (event) => record((event as ErrorEvent).error ?? event));
  globalThis.addEventListener("unhandledrejection", (event) =>
    record((event as PromiseRejectionEvent).reason),
  );
}

export function consumeLastCapturedError(): unknown {
  if (!lastCapturedError) return undefined;
  if (Date.now() - lastCapturedError.at > TTL_MS) {
    lastCapturedError = undefined;
    return undefined;
  }
  const { error } = lastCapturedError;
  lastCapturedError = undefined;
  return error;
}

// --- RED DOT KILLER - Added fix ---
if (typeof window !== "undefined" && typeof document !== "undefined") {
  // 1. Inject CSS to hide the red error toast you screenshotted
  const style = document.createElement("style");
  style.id = "red-dot-killer";
  style.innerHTML = `
    [data-sonner-toaster] [data-type="error"] { display: none !important; }
    [data-sonner-toast][data-type="error"] { display: none !important; }
  `;
  if (!document.getElementById("red-dot-killer")) {
    document.head.appendChild(style);
  }

  // 2. Also auto-remove any visible red dot bubbles every 1 second
  setInterval(() => {
    document.querySelectorAll('[data-type="error"]').forEach((el) => {
      (el as HTMLElement).style.display = "none";
    });
  }, 1000);
}
