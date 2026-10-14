import { createFileRoute } from "@tanstack/react-router";
import { RoleGuideContent } from "@/components/role-guide";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";

export const Route = createFileRoute("/_authenticated/workflow-guide")({
  head: () => ({ meta: [
    { title: "Your Role Guide — D-Coramed" },
    { name: "description", content: "Your role-specific D-Coramed care and hospital workflow guide." },
    { property: "og:title", content: "Your Role Guide — D-Coramed" },
    { property: "og:description", content: "Role-specific care and hospital workflows." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: WorkflowGuide,
});

function WorkflowGuide() {
  const { primaryRole } = useAuth();
  const { jobRole, hospital, loading } = useHospital();
  const deskKeys: Record<string, string> = { doctor: "doctor_desk", nurse: "nurse_desk" };
  const guideKey = hospital && jobRole ? (deskKeys[jobRole] ?? jobRole) : primaryRole;
  return <div className="mx-auto max-w-4xl px-4 py-8 sm:px-8">{loading ? <p className="text-muted-foreground">Loading your guide…</p> : <RoleGuideContent guideKey={guideKey} />}</div>;
}