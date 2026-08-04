import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Cookie } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { recordCookieConsent } from "@/lib/consent.functions";

const STORAGE_KEY = "dcoramed.cookie-consent.v1";
const TOKEN_KEY = "dcoramed.visitor-token.v1";
const POLICY_VERSION = "ndpa-2023-v1";

export type CookiePrefs = { essential: true; analytics: boolean; marketing: boolean };

export function getCookiePrefs(): CookiePrefs | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { prefs?: CookiePrefs; version?: string };
    if (parsed.version !== POLICY_VERSION || !parsed.prefs) return null;
    return { essential: true, analytics: !!parsed.prefs.analytics, marketing: !!parsed.prefs.marketing };
  } catch {
    return null;
  }
}

function visitorToken() {
  let t = window.localStorage.getItem(TOKEN_KEY);
  if (!t) {
    t = crypto.randomUUID().replace(/-/gu, "");
    window.localStorage.setItem(TOKEN_KEY, t);
  }
  return t;
}

/**
 * GDPR / NDPA 2023 cookie banner. Nothing beyond strictly-necessary cookies is
 * set until the visitor chooses; the choice is kept locally and mirrored to the
 * backend against an anonymous token so consent can be evidenced.
 */
export function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [customising, setCustomising] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    if (!getCookiePrefs()) setVisible(true);
  }, []);

  function save(prefs: { analytics: boolean; marketing: boolean }, action: "accept_all" | "reject_optional" | "custom") {
    const value: CookiePrefs = { essential: true, ...prefs };
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ prefs: value, version: POLICY_VERSION, decidedAt: new Date().toISOString() }),
    );
    setVisible(false);
    window.dispatchEvent(new CustomEvent("dcoramed:cookie-consent", { detail: value }));
    recordCookieConsent({
      data: {
        visitorToken: visitorToken(),
        essential: true,
        policyVersion: POLICY_VERSION,
        action,
        pageHint: window.location.pathname.slice(0, 200),
        ...prefs,
      },
    }).catch(() => {});
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-consent-title"
      aria-describedby="cookie-consent-desc"
      className="fixed inset-x-0 bottom-0 z-[60] px-3 pb-3 sm:px-6 sm:pb-6"
    >
      <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-card/95 backdrop-blur-xl p-5 shadow-2xl">
        <div className="flex items-start gap-3">
          <Cookie className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
          <div className="min-w-0">
            <h2 id="cookie-consent-title" className="text-sm font-bold text-primary">
              Your cookie choices
            </h2>
            <p id="cookie-consent-desc" className="mt-1 text-xs leading-relaxed text-muted-foreground">
              We use strictly-necessary cookies to keep D-Coramed secure and signed-in. Optional analytics and
              marketing cookies are only set if you allow them. You can change this at any time. Read our{" "}
              <Link to="/privacy" className="underline underline-offset-2">privacy notice</Link> and{" "}
              <Link to="/privacy-and-terms-and-compliance" className="underline underline-offset-2">NDPA compliance hub</Link>.
            </p>

            {customising && (
              <div className="mt-4 space-y-3 rounded-xl border border-border bg-background/60 p-4">
                <div className="flex items-center justify-between gap-4">
                  <Label htmlFor="cc-essential" className="text-xs">
                    Strictly necessary <span className="block text-[11px] text-muted-foreground">Sign-in, security, fraud prevention. Always on.</span>
                  </Label>
                  <Switch id="cc-essential" checked disabled aria-label="Strictly necessary cookies, always enabled" />
                </div>
                <div className="flex items-center justify-between gap-4">
                  <Label htmlFor="cc-analytics" className="text-xs">
                    Analytics <span className="block text-[11px] text-muted-foreground">Anonymous usage statistics to improve the service.</span>
                  </Label>
                  <Switch id="cc-analytics" checked={analytics} onCheckedChange={setAnalytics} />
                </div>
                <div className="flex items-center justify-between gap-4">
                  <Label htmlFor="cc-marketing" className="text-xs">
                    Marketing <span className="block text-[11px] text-muted-foreground">Health awareness campaigns. Never uses clinical data.</span>
                  </Label>
                  <Switch id="cc-marketing" checked={marketing} onCheckedChange={setMarketing} />
                </div>
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              <Button size="sm" className="rounded-full" onClick={() => save({ analytics: true, marketing: true }, "accept_all")}>
                Accept all
              </Button>
              <Button size="sm" variant="outline" className="rounded-full" onClick={() => save({ analytics: false, marketing: false }, "reject_optional")}>
                Reject optional
              </Button>
              {customising ? (
                <Button size="sm" variant="ghost" className="rounded-full" onClick={() => save({ analytics, marketing }, "custom")}>
                  Save my choices
                </Button>
              ) : (
                <Button size="sm" variant="ghost" className="rounded-full" onClick={() => setCustomising(true)}>
                  Customise
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}