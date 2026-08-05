import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { getSignedFileUrl } from "@/components/file-upload";
import { ChevronLeft, ChevronRight, ExternalLink, FileText, Loader2, ImageOff } from "lucide-react";

export type PreviewDoc = { label: string; path: string | null };

function isPdf(path: string) {
  return path.toLowerCase().endsWith(".pdf");
}

/**
 * Admin document inspector: thumbnail strip of every uploaded credential plus
 * page-by-page navigation inside multi-page PDFs (via the viewer's #page
 * anchor). Every open is reported back so it can be written to the audit log.
 */
export function CredentialPreview({
  open, onOpenChange, providerName, docs, onViewed,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  providerName: string;
  docs: PreviewDoc[];
  onViewed?: (label: string) => void;
}) {
  const available = docs.filter((d) => !!d.path) as { label: string; path: string }[];
  const [index, setIndex] = useState(0);
  const [urls, setUrls] = useState<Record<string, string | null>>({});
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const current = available[index];

  useEffect(() => { if (open) { setIndex(0); setPage(1); } }, [open]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void (async () => {
      setLoading(true);
      const entries = await Promise.all(
        available.map(async (d) => [d.path, await getSignedFileUrl(d.path, 600)] as const),
      );
      if (!cancelled) {
        setUrls(Object.fromEntries(entries));
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, docs.map((d) => d.path).join("|")]);

  useEffect(() => {
    if (open && current) onViewed?.(current.label);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, index]);

  const url = current ? urls[current.path] ?? null : null;

  function step(delta: number) {
    setIndex((i) => (i + delta + available.length) % available.length);
    setPage(1);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="text-base">
            Credential documents — {providerName}
          </DialogTitle>
        </DialogHeader>

        {available.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            <ImageOff className="h-6 w-6 mx-auto mb-2" /> This applicant has not uploaded any documents yet.
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex gap-2 overflow-x-auto pb-1">
              {available.map((d, i) => {
                const thumb = urls[d.path];
                return (
                  <button key={d.path} type="button" onClick={() => { setIndex(i); setPage(1); }}
                          className={`shrink-0 w-24 rounded-lg border p-1 text-left transition ${
                            i === index ? "border-accent ring-1 ring-accent" : "border-border hover:bg-secondary"}`}>
                    <div className="h-16 w-full rounded bg-muted overflow-hidden flex items-center justify-center">
                      {thumb && !isPdf(d.path)
                        ? <img src={thumb} alt={d.label} className="h-full w-full object-cover" loading="lazy" />
                        : <FileText className="h-5 w-5 text-muted-foreground" />}
                    </div>
                    <div className="mt-1 text-[10px] leading-tight text-muted-foreground line-clamp-2">{d.label}</div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2">
              <Button type="button" size="sm" variant="outline" onClick={() => step(-1)} disabled={available.length < 2}>
                <ChevronLeft className="h-4 w-4" /> Previous
              </Button>
              <div className="text-xs text-primary font-medium truncate">
                {current?.label} · {index + 1} of {available.length}
              </div>
              <Button type="button" size="sm" variant="outline" onClick={() => step(1)} disabled={available.length < 2}>
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="rounded-xl border border-border overflow-hidden bg-muted h-[52vh] flex items-center justify-center">
              {loading || !url ? (
                <div className="text-xs text-muted-foreground flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Preparing secure preview…
                </div>
              ) : current && isPdf(current.path) ? (
                <iframe key={`${current.path}-${page}`} title={current.label}
                        src={`${url}#page=${page}&view=FitH`} className="h-full w-full bg-white" />
              ) : (
                <img src={url} alt={current?.label ?? "document"} className="max-h-full max-w-full object-contain" />
              )}
            </div>

            <div className="flex items-center justify-between gap-2">
              {current && isPdf(current.path) ? (
                <div className="flex items-center gap-2 text-xs">
                  <Button type="button" size="sm" variant="ghost" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}>
                    <ChevronLeft className="h-3.5 w-3.5" /> Page
                  </Button>
                  <span className="text-muted-foreground">Page {page}</span>
                  <Button type="button" size="sm" variant="ghost" onClick={() => setPage((p) => p + 1)}>
                    Page <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ) : <span className="text-[11px] text-muted-foreground">Image document</span>}
              {url && (
                <a href={url} target="_blank" rel="noreferrer"
                   className="inline-flex items-center gap-1.5 text-xs rounded-md border border-border px-3 py-1.5 hover:bg-secondary">
                  <ExternalLink className="h-3.5 w-3.5" /> Open full size
                </a>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}