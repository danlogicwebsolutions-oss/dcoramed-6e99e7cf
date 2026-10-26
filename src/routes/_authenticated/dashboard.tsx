function HospitalCards({ role }: { role: AppRole | null }) {
  const isAdmin = role === "hospital_admin" || role === "platform_admin";

  const allModules = [
    { title: "Hospital Hub", desc: "Overview & reception", to: "/hospital", icon: Building2, adminOnly: false },
    { title: "Staff & Departments", desc: "Create staff, assign roles", to: "/hospital-admin", icon: ShieldCheck, adminOnly: true },
    { title: "Doctor Workstation", desc: "Consults, prescriptions", to: "/hospital-doctor", icon: Stethoscope, adminOnly: false },
    { title: "Nurse / Triage", desc: "Vitals, triage desk", to: "/hospital-nurse", icon: ClipboardList, adminOnly: false },
    { title: "Lab", desc: "Tests, samples, results", to: "/hospital-lab", icon: FlaskConical, adminOnly: false },
    { title: "Pharmacy / POS", desc: "Dispensing & sales", to: "/hospital-pos", icon: Pill, adminOnly: false },
    { title: "ICU", desc: "Critical care beds", to: "/hospital-icu", icon: Building2, adminOnly: false },
    { title: "Wards / Inpatient", desc: "Admissions, beds", to: "/hospital-wards", icon: Users, adminOnly: false },
    { title: "Care / Nursing Care", desc: "Care plans", to: "/hospital-care", icon: ClipboardList, adminOnly: false },
    { title: "CSSD", desc: "Sterilization", to: "/hospital-cssd", icon: Sparkles, adminOnly: true },
    { title: "IT & Biomedical", desc: "Devices, maintenance", to: "/hospital-it", icon: ShieldCheck, adminOnly: true },
    { title: "Billing & Finance", desc: "Invoices, payments", to: "/hospital-billing", icon: FileText, adminOnly: true },
  ];

  const visible = isAdmin ? allModules : allModules.filter(m => !m.adminOnly);

  // For non-admin roles, keep old single-workstation logic if you want
  if (!isAdmin) {
    const c =
      role === "doctor" ? { title: "Doctor workstation", to: "/hospital-doctor", icon: Stethoscope, desc: "Your ward" }
      : role === "nurse" ? { title: "Triage / vitals desk", to: "/hospital-nurse", icon: ClipboardList, desc: "Your workflow" }
      : { title: "Reception & billing", to: "/hospital", icon: ClipboardList, desc: "Front desk" };
    return (
      <Card>
        <CardHeader className="flex flex-row items-center gap-3">
          <div className="h-10 w-10 rounded-md bg-primary/10 text-primary flex items-center justify-center"><c.icon className="h-5 w-5" /></div>
          <div><CardTitle className="text-base">{c.title}</CardTitle><CardDescription className="text-xs">{c.desc}</CardDescription></div>
        </CardHeader>
        <CardContent><Button asChild size="sm"><Link to={c.to}>Open</Link></Button></CardContent>
      </Card>
    );
  }

  // ADMIN sees ALL modules
  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Hospital Admin - All Modules</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((c) => (
          <Card key={c.to} className={c.adminOnly ? "border-amber-200 bg-amber-50/30" : ""}>
            <CardHeader className="flex flex-row items-center gap-3">
              <div className="h-10 w-10 rounded-md bg-primary/10 text-primary flex items-center justify-center">
                <c.icon className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-sm flex gap-2 items-center">{c.title} {c.adminOnly && <Badge variant="outline" className="text-[10px]">ADMIN</Badge>}</CardTitle>
                <CardDescription className="text-xs">{c.desc}</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <Button asChild size="sm" variant={c.adminOnly ? "default" : "outline"} className="w-full">
                <Link to={c.to}>Open {c.title}</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
