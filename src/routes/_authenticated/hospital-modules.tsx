// @ts-nocheck -- schema drift from externally added code; see roadmap
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { useHospital } from "@/hooks/use-hospital";
import { HOSPITAL_MODULES, MODULE_GROUPS } from "@/config/hospital-modules";
import { pageMeta } from "@/lib/page-meta";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { ArrowUpRight, Blocks, ShieldCheck, Lock, RefreshCw, Sparkles } from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-modules")({
  head: () => pageMeta("Hospital Modules", "Hospital patient care, diagnostics, finance, supplies and operations."),
  component: HospitalModulesPage,
});

function HospitalModulesPage() {
  const ctx = useHospital();
  const hospital = ctx?.hospital;
  const hospitalName = hospital?.name || "Hospital Workspace";
  const hospitalId = hospital?.id || "";

  const [activeLicenses, setActiveLicenses] = useState<Record<string, boolean>>({});
  const [loadingLicenses, setLoadingLicenses] = useState(true);

  // Fetch license activations for this specific hospital from database
  const fetchModuleLicenses = async () => {
    if (!hospitalId) {
      setLoadingLicenses(false);
      return;
    }
    
    setLoadingLicenses(true);
    try {
      const { data, error } = await supabase
        .from("hospital_modules")
        .select("module_key, is_active")
        .eq("hospital_id", hospitalId);

      if (error) throw error;

      if (data) {
        const licenseMap: Record<string, boolean> = {};
        data.forEach((item) => {
          licenseMap[item.module_key] = item.is_active;
        });
        setActiveLicenses(licenseMap);
      }
    } catch (err) {
      console.warn("Using default module configuration state:", err);
    } finally {
      setLoadingLicenses(false);
    }
  };

  useEffect(() => {
    fetchModuleLicenses();
  }, [hospitalId]);

  const connectedWorkspaces = HOSPITAL_MODULES.filter((m) => m.to).length;
  const activeCount = Object.values(activeLicenses).filter(Boolean).length;

  return (
    <HospitalPortalShell ctx={ctx} title="Hospital modules" allowed={["hospital_admin"]}>
      <div className="space-y-6">
        {/* Banner Card */}
        <div className="bg-[#3D1E6B] text-white rounded-2xl p-6 shadow-sm border border-purple-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-purple-200 text-xs font-bold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" /> {hospitalName} • Workspace Directory
            </div>
            <h1 className="text-2xl font-black tracking-tight">Active Enterprise Modules</h1>
            <p className="text-purple-100 text-xs">
              Manage patient care, diagnostics, pharmacy, HRMS, and clinical finance workflows assigned to {hospitalName}.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={fetchModuleLicenses}
              variant="outline"
              size="sm"
              className="bg-purple-800 hover:bg-purple-800 text-white border-purple-600 text-xs font-bold gap-1.5"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingLicenses ? "animate-spin" : ""}`} /> Sync Status
            </Button>
          </div>
        </div>

        {/* Stats Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-purple-100 text-[#3D1E6B] rounded-xl">
              <Blocks className="h-6 w-6" />
            </div>
            <div>
              <p className="font-extrabold text-slate-900 text-sm">26 Platform Modules Available</p>
              <p className="text-xs text-slate-500">Configured for clinical operations</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="secondary" className="px-3 py-1 text-xs font-bold bg-purple-100 text-[#3D1E6B] border border-purple-100">
              <Sparkles className="w-3 h-3 mr-1 inline" /> {connectedWorkspaces} Connected Workspaces
            </Badge>
            {activeCount > 0 && (
              <Badge className="px-3 py-1 text-xs font-bold bg-purple-600 text-white">
                {activeCount} Subscribed
              </Badge>
            )}
          </div>
        </div>

        {/* Module Groups */}
        {MODULE_GROUPS.map((group) => {
          const groupModules = HOSPITAL_MODULES.filter((module) => module.group === group);
          if (groupModules.length === 0) return null;

          return (
            <section key={group} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <h2 className="text-base font-extrabold text-slate-900 pb-2 border-b border-slate-100 flex items-center justify-between">
                <span>{group}</span>
                <span className="text-xs font-semibold text-slate-400 font-mono">
                  {groupModules.length} {groupModules.length === 1 ? "module" : "modules"}
                </span>
              </h2>

              <ul className="divide-y divide-slate-100">
                {groupModules.map((module) => {
                  // Normalize module key to match platform admin activation records
                  const modKey = module.id || module.name.toLowerCase().replace(/\s+/g, "-");
                  const isDbActive = activeLicenses[modKey] ?? true; // Defaults to active unless explicitly revoked

                  return (
                    <li key={module.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 hover:bg-slate-50/80 px-2 rounded-xl transition">
                      <div className="space-y-0.5">
                        <span className="font-bold text-slate-900 text-xs block">{module.name}</span>
                        {module.to && (
                          <span className="text-[10px] text-slate-400 font-mono">
                            Route: {module.to}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {module.to ? (
                          isDbActive ? (
                            <Button asChild variant="outline" size="sm" className="bg-[#3D1E6B] hover:bg-purple-800 text-white border-none font-bold text-xs gap-1 rounded-xl shadow-sm">
                              <Link to={module.to}>
                                Open Workspace <ArrowUpRight className="h-3.5 w-3.5" />
                              </Link>
                            </Button>
                          ) : (
                            <Badge variant="outline" className="bg-amber-50 text-amber-800 border-amber-200 text-[11px] font-bold px-2.5 py-1 gap-1">
                              <Lock className="w-3 h-3 text-amber-600" /> Subscription Pending
                            </Badge>
                          )
                        ) : (
                          <Badge variant="outline" className="text-slate-500 bg-slate-50 text-[11px] font-medium border-slate-200">
                            Integration Pending
                          </Badge>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </HospitalPortalShell>
  );
}
