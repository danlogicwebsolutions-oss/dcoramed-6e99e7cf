import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { acceptHospitalInvite } from "@/lib/hospital-invite.functions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Building2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-join")({
  validateSearch: (search: Record<string, unknown>) => ({
    token: typeof search.token === "string" ? search.token : "",
  }),
  head: () => ({
    meta: [
      { title: "Join Your Hospital Team — D-Coramed" },
      { name: "description", content: "Accept your hospital staff invitation on D-Coramed and open your department workstation." },
      { property: "og:title", content: "Join Your Hospital Team — D-Coramed" },
      { property: "og:description", content: "Accept your hospital staff invitation and start working in your department." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HospitalJoin,
});

function HospitalJoin() {
  const { token: initial } = Route.useSearch();
  const [token, setToken] = useState(initial);
  const [busy, setBusy] = useState(false);
  const accept = useServerFn(acceptHospitalInvite);
  const navigate = useNavigate();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = (await accept({ data: { token: token.trim() } })) as { workstation?: string };
      toast.success("Welcome aboard — your hospital workspace is ready.");
      // The account role was just granted server-side; reload so the portal
      // guard and menus pick it up, landing on this person's own workstation.
      window.location.assign(res?.workstation ?? "/hospital-reception");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not accept this invitation");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" /> Join your hospital team
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={submit}>
            <div className="space-y-2">
              <Label htmlFor="invite-token">Invitation code</Label>
              <Input id="invite-token" required value={token} onChange={(e) => setToken(e.target.value)} />
              <p className="text-xs text-muted-foreground">
                Sign in with the email your hospital administrator invited, then accept.
              </p>
            </div>
            <Button type="submit" disabled={busy || token.trim().length < 10}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Accept invitation
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
