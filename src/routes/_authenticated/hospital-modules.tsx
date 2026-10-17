import { createFileRoute, Link } from "@tanstack/react-router";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { useHospital } from "@/hooks/use-hospital";
import { HOSPITAL_MODULES, MODULE_GROUPS } from "@/config/hospital-modules";
import { pageMeta } from "@/lib/page-meta";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, Blocks } from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-modules")({
  head: () => pageMeta("Hospital Modules", "Hospital patient care, diagnostics, finance, supplies and operations."),
  component: HospitalModulesPage,
});

function HospitalModulesPage() {
  const ctx = useHospital();
  return <HospitalPortalShell ctx={ctx} title="Hospital modules" allowed={["hospital_admin"]}>
    <div className="mb-6 flex items-center gap-3"><Blocks className="h-6 w-6 text-primary" /><p className="font-semibold">26 modules</p><Badge variant="secondary">{HOSPITAL_MODULES.filter(module => module.to).length} connected workspaces</Badge></div>
    {MODULE_GROUPS.map(group => <section key={group} className="mb-8">
      <h2 className="mb-3 text-lg font-bold">{group}</h2>
      <ul className="divide-y border-y">{HOSPITAL_MODULES.filter(module => module.group === group).map(module => <li key={module.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
        <span className="font-medium">{module.name}</span>
        {module.to ? <Button asChild variant="outline" size="sm"><Link to={module.to}>Open <ArrowUpRight className="h-4 w-4" /></Link></Button> : <Badge variant="outline">Integration pending</Badge>}
      </li>)}</ul>
    </section>)}
  </HospitalPortalShell>;
}