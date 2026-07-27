import { AlertTriangle } from "lucide-react";

export function EmergencyBanner() {
  const message = (
    <span className="inline-flex items-center gap-3 whitespace-nowrap px-8">
      <AlertTriangle className="h-4 w-4 shrink-0" />
      <span className="font-bold tracking-wide uppercase text-[11px]">Emergency Warning</span>
      <span className="opacity-90">
        If you are experiencing severe chest pain, heavy bleeding, shortness of breath, or any life-threatening symptoms,
        <span className="mx-1 underline underline-offset-2">do not use D-Coramed</span>
        — proceed immediately to your nearest hospital emergency room.
      </span>
      <span className="opacity-40">•</span>
    </span>
  );
  return (
    <div
      role="alert"
      aria-label="Emergency guidance"
      className="emergency-strip fixed bottom-0 inset-x-0 z-40 h-8 overflow-hidden text-emergency-foreground border-t border-white/10 backdrop-blur-md"
    >
      <div className="emergency-marquee flex items-center h-full text-[12px] leading-none">
        {message}{message}{message}
      </div>
    </div>
  );
}