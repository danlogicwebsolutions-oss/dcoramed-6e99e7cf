// FINAL SAFE - NO CRASH EVER
let lastCapturedError: { error: unknown; at: number } | undefined;

export function record(error: unknown) {
  try { lastCapturedError = { error, at: Date.now() }; } catch {}
}

export function consumeLastCapturedError(): unknown {
  try {
    if (!lastCapturedError) return undefined;
    if (Date.now() - lastCapturedError.at > 5000) {
      lastCapturedError = undefined;
      return undefined;
    }
    const { error } = lastCapturedError;
    lastCapturedError = undefined;
    return error;
  } catch { return undefined; }
}
