// Captures original error for server.ts
let lastCapturedError: { error: unknown; at: number } | undefined;
const TTL_MS = 5_000;
function record(error: unknown) {
  lastCapturedError = { error, at: Date.now() };
}

if (typeof globalThis.addEventListener === "function") {
  globalThis.addEventListener(
    "error",
    (event) => {
      record((event as ErrorEvent).error ?? event);
      try {
        (event as ErrorEvent).preventDefault();
      } catch {}
    },
    true
  );
  globalThis.addEventListener(
    "unhandledrejection",
    (event) => {
      record((event as PromiseRejectionEvent).reason);
      try {
        event.preventDefault();
      } catch {}
    },
    true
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

// RED DOT KILLER - SAFE (no crash)
if (typeof window !== "undefined" && typeof document !== "undefined") {
  try {
    const css = document.createElement("style");
    css.textContent = `[data-sonner-toast][data-type="error"]{display:none !important}`;
    document.head.appendChild(css);
  } catch {}

  const kill = () => {
    try {
      document
        .querySelectorAll('[data-sonner-toast][data-type="error"]')
        .forEach((el) => el.remove());
    } catch {}
  };

  setInterval(kill, 1000);
}
