import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, MailX, CheckCircle2, AlertTriangle } from "lucide-react";
import logo from "@/assets/dcoramed-logo.png";
import { PortalBackdrop } from "@/components/portal-backdrop";


export const Route = createFileRoute("/unsubscribe")({
  head: () => ({
    meta: [
      { title: "Unsubscribe — D-Coramed Notifications" },
      { name: "description", content: "Stop receiving non-essential D-Coramed notification emails. Security and clinical account notices are unaffected." },
      { property: "og:title", content: "Unsubscribe — D-Coramed Notifications" },
      { property: "og:description", content: "Manage the emails D-Coramed sends you." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  validateSearch: (s: Record<string, unknown>) => ({ token: typeof s.token === "string" ? s.token : "" }),
  component: UnsubscribePage,
});

type State = "checking" | "ready" | "already" | "invalid" | "done" | "error";

function UnsubscribePage() {
  const { token } = Route.useSearch();
  const [state, setState] = useState<State>("checking");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token) { setState("invalid"); return; }
    (async () => {
      try {
        const res = await fetch(`/email/unsubscribe?token=${encodeURIComponent(token)}`);
        const json = await res.json();
        if (!res.ok) return setState("invalid");
        if (json.valid) return setState("ready");
        setState(json.reason === "already_unsubscribed" ? "already" : "invalid");
      } catch { setState("error"); }
    })();
  }, [token]);

  async function confirm() {
    setBusy(true);
    try {
      const res = await fetch("/email/unsubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const json = await res.json();
      if (json.success) setState("done");
      else if (json.reason === "already_unsubscribed") setState("already");
      else setState("error");
    } catch { setState("error"); } finally { setBusy(false); }
  }

  return (
    <div className="min-h-screen bg-[#0a1120] text-slate-100 flex items-center justify-center px-4 relative overflow-hidden">
      <PortalBackdrop portal="patient" />
      <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-8 text-center shadow-2xl">

        <img src={logo} alt="D-Coramed" className="h-12 w-12 mx-auto mb-4" />
        <div className="text-[10px] uppercase tracking-[0.3em] text-teal-400 mb-2">Email preferences</div>

        {state === "checking" && (
          <p className="text-slate-300 flex items-center justify-center gap-2 py-6">
            <Loader2 className="h-4 w-4 animate-spin" /> Checking your link…
          </p>
        )}

        {state === "ready" && (
          <>
            <MailX className="h-10 w-10 mx-auto text-teal-400 mb-3" />
            <h1 className="text-xl font-bold">Unsubscribe from D-Coramed emails?</h1>
            <p className="text-sm text-slate-400 mt-2">
              You'll stop receiving notification emails. Essential account, security and
              clinical-record notices will still be delivered.
            </p>
            <Button onClick={confirm} disabled={busy} className="mt-6 w-full bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold">
              {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Confirm unsubscribe
            </Button>
          </>
        )}

        {state === "done" && (
          <>
            <CheckCircle2 className="h-10 w-10 mx-auto text-teal-400 mb-3" />
            <h1 className="text-xl font-bold">You're unsubscribed</h1>
            <p className="text-sm text-slate-400 mt-2">We won't send you further notification emails.</p>
          </>
        )}

        {state === "already" && (
          <>
            <CheckCircle2 className="h-10 w-10 mx-auto text-slate-400 mb-3" />
            <h1 className="text-xl font-bold">Already unsubscribed</h1>
            <p className="text-sm text-slate-400 mt-2">This address is already opted out.</p>
          </>
        )}

        {(state === "invalid" || state === "error") && (
          <>
            <AlertTriangle className="h-10 w-10 mx-auto text-amber-400 mb-3" />
            <h1 className="text-xl font-bold">This link isn't valid</h1>
            <p className="text-sm text-slate-400 mt-2">
              It may have expired. Contact danlogicwebsolutions@dcoramed.com and we'll update your preferences.
            </p>
          </>
        )}

        <Link to="/" className="mt-6 inline-block text-xs text-slate-500 hover:text-slate-300 underline">
          Back to D-Coramed
        </Link>
      </div>
    </div>
  );
}