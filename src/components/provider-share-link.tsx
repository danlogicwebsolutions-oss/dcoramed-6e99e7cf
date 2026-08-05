import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Copy, Check, Share2 } from "lucide-react";
import { toast } from "sonner";

/**
 * Public, shareable booking link for a provider. Anyone who opens it lands on
 * the provider's public profile, creates a patient account, and books this
 * exact provider.
 */
export function ProviderShareLink({ providerId, fullName }: { providerId: string; fullName?: string | null }) {
  const [copied, setCopied] = useState(false);
  const origin = typeof window !== "undefined" ? window.location.origin : "https://dcoramed.com";
  const url = `${origin}/p/${providerId}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Profile link copied — share it with your patients.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy. Select the link and copy it manually.");
    }
  }

  async function share() {
    const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
    if (!nav.share) return copy();
    try {
      await nav.share({
        title: `Book ${fullName ?? "my consultation"} on D-Coramed`,
        text: `Create your D-Coramed patient account and book a consultation with ${fullName ?? "me"}.`,
        url,
      });
    } catch { /* user dismissed the share sheet */ }
  }

  return (
    <Card className="glass-panel">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base"><Share2 className="h-4 w-4 text-accent" /> My shareable booking link</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-xs text-muted-foreground">
          Send this to patients on WhatsApp, SMS or social media. They can create a D-Coramed patient
          account and book you directly — no searching required.
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <Input readOnly value={url} aria-label="My public booking link" onFocus={(e) => e.currentTarget.select()} className="font-mono text-xs" />
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={copy} className="rounded-xl">
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? "Copied" : "Copy"}
            </Button>
            <Button type="button" onClick={share} className="rounded-xl">
              <Share2 className="h-4 w-4" /> Share
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
