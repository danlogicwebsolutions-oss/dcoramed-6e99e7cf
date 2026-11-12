import { useEffect, useState } from "react";
import { CalendarDays, Clock3, Wifi } from "lucide-react";

function useNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

export function TopBar() {
  const now = useNow();
  // Nigeria time - Lagos
  const dateStr = now ? new Intl.DateTimeFormat("en-NG", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" }).format(now) : "—";
  const timeStr = now ? new Intl.DateTimeFormat("en-NG", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true, timeZone: "Africa/Lagos" }).format(now) : "—";

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-12 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-primary text-primary-foreground text-xs">D</span>
          <span className="hidden sm:inline">D-Coramed</span>
          <span className="hidden md:inline-flex items-center gap-1 rounded-full bg-blue-600/10 px-2 py-0.5 text-[11px] font-medium text-blue-600">
            <Wifi className="h-3 w-3" /> Live Sync On
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs sm:text-sm">
          <span className="flex items-center gap-1.5 font-medium"><CalendarDays className="h-4 w-4 text-primary" />{dateStr}</span>
          <span className="hidden h-4 w-px bg-border sm:block" />
          <span className="flex items-center gap-1.5 font-semibold tabular-nums"><Clock3 className="h-4 w-4 text-primary" />{timeStr} <span className="text-muted-foreground font-normal">WAT</span></span>
        </div>
      </div>
    </header>
  );
}
