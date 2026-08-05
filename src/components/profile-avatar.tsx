import { useEffect, useState } from "react";
import { UserRound } from "lucide-react";
import { getSignedFileUrl } from "@/components/file-upload";

/**
 * Renders a stored profile photo (path like `bucket/key`) via a short-lived
 * signed URL, falling back to initials so people stay recognisable.
 */
export function ProfileAvatar({
  path, name, className = "h-10 w-10",
}: { path?: string | null; name?: string | null; className?: string }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setUrl(null);
    if (path) void getSignedFileUrl(path).then((u) => { if (!cancelled) setUrl(u); });
    return () => { cancelled = true; };
  }, [path]);

  const initials = (name ?? "").trim().split(/\s+/u).slice(0, 2).map((s) => s[0]).join("").toUpperCase();

  return (
    <span className={`${className} shrink-0 overflow-hidden rounded-full border border-border bg-muted grid place-items-center text-xs font-semibold text-primary`}>
      {url ? (
        <img src={url} alt={name ? `${name} profile photo` : "Profile photo"} className="h-full w-full object-cover" />
      ) : initials ? initials : <UserRound className="h-1/2 w-1/2 text-muted-foreground" />}
    </span>
  );
}
