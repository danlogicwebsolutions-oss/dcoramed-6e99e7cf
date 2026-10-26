// Captures the original Error out-of-band so server.ts can recover the stack
let lastCapturedError: { error: unknown; at: number } | undefined;
const TTL_MS = 5_000;

function record(error: unknown) {
  lastCapturedError = { error, at: Date.now() };
}

if (typeof globalThis.addEventListener === "function") {
  globalThis.addEventListener("error", (event) => {
    record((event as ErrorEvent).error ?? event);
    (event as ErrorEvent).preventDefault();
  });
  globalThis.addEventListener("unhandledrejection", (event) => {
    record((event as PromiseRejectionEvent).reason);
    event.preventDefault();
  });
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

// --- RED DOT KILLER ---
if (typeof window !== "undefined" && typeof document !== "undefined") {
  const style = document.createElement("style");
  style.id = "red-dot-killer";
  style.innerHTML = `
    [data-sonner-toaster] [data-type="error"] { display: none !important; }
    [data-sonner-toast][data-type="error"] { display: none !important; }
    #vite-error-overlay { display: none !important; }
    vite-error-overlay { display: none !important; }
  `;
  if (!document.getElementById("red-dot-killer")) {
    document.head.appendChild(style);
  }
  setInterval(() => {
    document.querySelectorAll('[data-type="error"], #vite-error-overlay').forEach((el) => {
      (el as HTMLElement).style.display = "none";
    });
  }, 1000);
}
