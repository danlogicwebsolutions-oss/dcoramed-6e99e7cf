import { AlertTriangle } from "lucide-react";

export function EmergencyBanner() {
  return (
    <div
      role="alert"
      className="emergency-banner sticky top-0 z-50 w-full text-emergency-foreground border-b border-red-900/40"
      style={{ backgroundColor: "var(--emergency)" }}
    >
      <div className="mx-auto max-w-7xl px-4 py-2.5 flex items-start gap-3 text-sm font-medium">
        <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
        <p className="leading-snug">
          <span className="font-bold">🚨 EMERGENCY WARNING:</span> If you are experiencing severe chest pain, heavy bleeding,
          shortness of breath, or any life-threatening symptoms, <span className="underline">do not use D-Coramed</span>. Please
          proceed immediately to your nearest physical hospital emergency room.
        </p>
      </div>
    </div>
  );
}