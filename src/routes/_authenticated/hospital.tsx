import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital, STAGES, STAGE_LABEL, JOB_ROLE_LABEL, type Stage } from "@/hooks/use-hospital";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Building2, Loader2, ClipboardList, Stethoscope, HeartPulse, Pill, ShieldCheck, ArrowRight, FlaskConical,
  Boxes, Calculator,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital")({
  head: () => ({
    meta: [
      { title: "Hospital Workflow Hub — D-Coramed" },
      { name: "description", content: "Run your hospital end to end on D-Coramed: reception, triage, doctor, diagnostics, pharmacy and billing in one connected workflow." },
      { property: "og:title", content: "Hospital Workflow Hub — D-Coramed" },
      { property: "og:description", content: "Reception, triage, doctor, diagnostics, pharmacy and billing in one connected hospital workflow." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HospitalHub,
});

const PORTALS = [
  { to: "/hospital-admin", label: "Hospital admin", icon: ShieldCheck, blurb: "Departments, staff accounts and invites" },
  { to: "/hospital-reception", label: "Reception & billing", icon: ClipboardList, blurb: "Register patients, open visits, raise invoices" },
  { to: "/hospital-nurse", label: "Nurse / triage", icon: HeartPulse, blurb: "Record vitals and send patients to the doctor" },
  { to: "/hospital-doctor", label: "Doctor", icon: Stethoscope, blurb: "Consult, order tests, review results, prescribe" },
  { to: "/hospital-diagnostics", label: "Lab & radiology", icon: FlaskConical, blurb: "Accept requests, publish results" },
  { to: "/hospital-pharmacy", label: "Pharmacy", icon: Pill, blurb: "Dispense prescriptions and close the visit" },
  { to: "/hospital-billing", label: "Cashier & NHIS vetting", icon: Calculator, blurb: "Verify NHIS, collect payments" },
  { to: "/hospital-inventory", label: "Drug store & inventory", icon: Boxes, blurb: "Stock in/out and expiry tracking" },
  { to: "/hospital-accounts", label: "Accounts & finance", icon: Calculator, blurb: "Revenue, expenses and reports" },
  { to: "/hospital-branding", label: "Portal branding", icon: Building2, blurb: "Your hospital name, contacts and logo" },
  { to: "/hospital-it", label: "IT & System", icon: ShieldCheck, blurb: "Devices, users, system health" },
] as const;
          return (
            <div key={stage} className={`rounded-xl p-4 ${tones[idx % tones.length]}`}>
              <p className="text-2xl font-extrabold">{counts[stage] ?? 0}</p>
              <p className="mt-1 text-xs font-semibold">{STAGE_LABEL[stage]}</p>
            </div>
          );
        })}
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PORTALS.map((p) => (
          <Card key={p.to}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <p.icon className="h-5 w-5 text-primary" /> {p.label}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">{p.blurb}</p>
              <Button asChild variant="outline" size="sm">
                <Link to={p.to}>Open <ArrowRight className="h-4 w-4" /></Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </section>

      <p className="mt-8 text-xs text-muted-foreground">
        <Badge variant="outline" className="mr-2">Workflow</Badge>
        Reception → triage → doctor → lab &amp; radiology → doctor review → pharmacy → billing → completed.
      </p>
    </div>
  );
}
