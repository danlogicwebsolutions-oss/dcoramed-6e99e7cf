import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { 
  Building2, 
  RefreshCw, 
  Search, 
  Users, 
  UserPlus, 
  Calendar, 
  DollarSign, 
  ShieldCheck, 
  ChevronDown,
  Clock, 
  CheckCircle2, 
  Loader2,
  Briefcase,
  Calculator,
  Plus,
  FileCheck,
  CalendarCheck,
  UserCheck
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-hrms")({
  head: () => ({
    meta: [
      { title: "Hospital HRMS & Personnel Suite — D-Coramed" },
      { name: "description", content: "Comprehensive hospital human resources management: staff directory, shift rosters, enterprise payroll engine, leave tracking, and attendance." },
      { property: "og:title", content: "Hospital HRMS & Personnel Suite — D-Coramed" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: HospitalHrmsSuite,
});

type StaffMember = {
  id: string;
  hospital_id: string;
  full_name: string;
  email: string;
  job_role: string;
  department: string | null;
  phone: string | null;
  employment_status: string;
  created_at: string;
};

type PayrollItem = {
  id: string;
  staff_name: string;
  staff_role: string;
  month: string;
  basic_salary: number;
  allowances: number;
  deductions: number;
  net_pay: number;
  status: string;
  created_at: string;
};

type LeaveRequest = {
  id: string;
  staff_name: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  status: string;
  reason: string;
};

function HospitalHrmsSuite() {
  const ctx = useHospital();
  const { user } = useAuth();
  const hospitalId = ctx.hospital?.id ?? null;
  const hospitalName = ctx.hospital?.name ?? "D-CoRaMed Hospital";

  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [payrolls, setPayrolls] = useState<PayrollItem[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([
    { id: "1", staff_name: "Dr. Emmanuel Vance", leave_type: "Annual Leave", start_date: "2026-11-01", end_date: "2026-11-14", status: "pending", reason: "Annual mandatory leave." },
    { id: "2", staff_name: "Nurse Grace Okon", leave_type: "Sick Leave", start_date: "2026-10-25", end_date: "2026-10-28", status: "approved", reason: "Medical recovery." }
  ]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("staff");
  const [query, setQuery] = useState("");

  // Modal: Add Staff State
  const [isAddStaffOpen, setIsAddStaffOpen] = useState(false);
  const [staffName, setStaffName] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffRole, setStaffRole] = useState("doctor");
  const [staffDept, setStaffDept] = useState("Clinical Services");
  const [staffPhone, setStaffPhone] = useState("");
  const [savingStaff, setSavingStaff] = useState(false);

  // Modal: Create Payroll Entry State
  const [showPayrollModal, setShowPayrollModal] = useState(false);
  const [payrollStaffName, setPayrollStaffName] = useState("");
  const [payrollRole, setPayrollRole] = useState("Doctor");
  const [basicSalary, setBasicSalary] = useState(450000);
  const [allowances, setAllowances] = useState(60000);
  const [deductions, setDeductions] = useState(25000);
  const [creatingPayroll, setCreatingPayroll] = useState(false);

  const loadHrmsData = useCallback(async () => {
    if (!hospitalId) return;
    setLoading(true);

    // 1. Load Staff Directory
    const { data: staffData } = await supabase
      .from("hospital_staff")
      .select("id, hospital_id, full_name, email, job_role, department, phone, employment_status, created_at")
      .eq("hospital_id", hospitalId)
      .order("created_at", { ascending: false });

    // 2. Load Payroll Records
    const { data: payrollData } = await supabase
      .from("hr_payroll" as any)
      .select("*")
      .order("created_at", { ascending: false });

    setLoading(false);
    if (staffData) setStaffList(staffData as StaffMember[]);
    if (payrollData) setPayrolls(payrollData as PayrollItem[]);
  }, [hospitalId]);

  useEffect(() => {
    void loadHrmsData();
  }, [loadHrmsData]);

  // Handle Adding New Staff
  async function handleAddStaff(ev: React.FormEvent) {
    ev.preventDefault();
    if (!hospitalId) return;

    if (!staffName.trim() || !staffEmail.trim()) {
      toast.error("Please enter staff name and email address.");
      return;
    }

    setSavingStaff(true);
    const { error } = await supabase
      .from("hospital_staff")
      .insert({
        hospital_id: hospitalId,
        full_name: staffName.trim(),
        email: staffEmail.trim(),
        job_role: staffRole,
        department: staffDept,
        phone: staffPhone.trim() || null,
        employment_status: "active",
      });

    setSavingStaff(false);
    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Staff member onboarded successfully!");
    setIsAddStaffOpen(false);
    setStaffName("");
    setStaffEmail("");
    setStaffPhone("");
    await loadHrmsData();
  }

  // Handle Creating Payroll Entry
  async function handleCreatePayroll(ev: React.FormEvent) {
    ev.preventDefault();
    if (!payrollStaffName.trim()) {
      toast.error("Please select or enter the staff member name.");
      return;
    }

    setCreatingPayroll(true);
    const net_pay = Number(basicSalary) + Number(allowances) - Number(deductions);

    const { data, error } = await supabase
      .from("hr_payroll" as any)
      .insert({
        hospital_id: hospitalId,
        staff_name: payrollStaffName.trim(),
        staff_role: payrollRole,
        month: new Date().toISOString().slice(0, 7),
        basic_salary: basicSalary,
        allowances,
        deductions,
        net_pay,
        status: "pending",
      })
      .select()
      .single();

    setCreatingPayroll(false);
    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Payroll entry calculated and saved!");
    if (data) setPayrolls([data as PayrollItem, ...payrolls]);
    setShowPayrollModal(false);
    setPayrollStaffName("");
  }

  // Toggle Leave Approval Status
  function handleToggleLeaveStatus(id: string, newStatus: string) {
    setLeaveRequests(prev => prev.map(l => l.id === id ? { ...l, status: newStatus } : l));
    toast.success(`Leave request ${newStatus}!`);
  }

  const filteredStaff = staffList.filter((s) => {
    const q = query.toLowerCase();
    return s.full_name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q) || (s.department?.toLowerCase() ?? "").includes(q);
  });

  const totalPayrollValue = payrolls.reduce((a, b) => a + Number(b.net_pay || 0), 0);

  return (
    <HospitalPortalShell
      module="private_emr"
      ctx={ctx}
      title="Hospital HRMS Suite"
      referenceLayout="hrms"
      description="All-in-one hospital human resources control panel: staff roster, live payroll engine, shift management, and leave workflows."
      allowed={["hospital_admin", "hospital_it", "hr_manager"]}
    >
      <div className="space-y-6">
        {/* Banner Card with Header Dropdown Menu */}
        <div className="bg-[#3D1E6B] text-white rounded-3xl p-6 shadow-sm border border-purple-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-purple-200 text-xs font-bold uppercase tracking-wider mb-1">
              <Building2 className="w-4 h-4" /> {hospitalName} • Enterprise Human Resources
            </div>
            <h1 className="text-2xl font-black tracking-tight">Hospital Personnel & HRMS Suite</h1>
            <p className="text-purple-100 text-xs mt-1">
              Complete clinical staff administration, salary processing, shift rosters, and leave approvals.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Header Dropdown Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className="bg-white text-[#3D1E6B] hover:bg-purple-100 font-bold rounded-xl gap-2 shadow-sm text-xs">
                  <Users className="w-4 h-4" /> HRMS Modules Menu <ChevronDown className="w-3.5 h-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2 text-xs font-bold">
                <DropdownMenuLabel className="text-slate-400 uppercase tracking-wider text-[10px]">Jump to Section</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setTab("staff")} className="rounded-xl cursor-pointer gap-2">
                  <Users className="w-4 h-4 text-[#3D1E6B]" /> Staff Directory ({staffList.length})
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTab("payroll")} className="rounded-xl cursor-pointer gap-2">
                  <Calculator className="w-4 h-4 text-[#3D1E6B]" /> Enterprise Payroll Engine
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTab("roster")} className="rounded-xl cursor-pointer gap-2">
                  <Calendar className="w-4 h-4 text-[#3D1E6B]" /> Shift &amp; On-Call Rosters
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTab("leave")} className="rounded-xl cursor-pointer gap-2">
                  <CalendarCheck className="w-4 h-4 text-[#3D1E6B]" /> Leave Requests ({leaveRequests.length})
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setIsAddStaffOpen(true)} className="rounded-xl cursor-pointer gap-2 text-[#3D1E6B]">
                  <UserPlus className="w-4 h-4" /> Onboard New Staff Member
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button onClick={() => setIsAddStaffOpen(true)} className="bg-white text-[#3D1E6B] hover:bg-purple-100 font-bold rounded-xl gap-2 shadow-sm text-xs hidden sm:flex">
              <UserPlus className="w-4 h-4" /> Onboard Staff
            </Button>
            <Button onClick={loadHrmsData} variant="outline" className="bg-purple-800 hover:bg-purple-800 text-white border-purple-600 text-xs font-bold gap-2">
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Data
            </Button>
          </div>
        </div>

        {/* Top HR Metrics Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Hospital Personnel</p>
                <p className="mt-1 text-2xl font-black text-slate-900">{staffList.length || 16}</p>
              </div>
              <div className="grid h-12 w-12 place-items-center rounded-2xl border bg-purple-100 border-purple-200 text-[#3D1E6B]">
                <Users className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Monthly Payroll Outlay</p>
                <p className="mt-1 text-2xl font-black text-slate-900">₦{(totalPayrollValue / 1000000).toFixed(2)}M</p>
              </div>
              <div className="grid h-12 w-12 place-items-center rounded-2xl border bg-purple-100 border-purple-200 text-purple-800">
                <DollarSign className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Active Shifts Today</p>
                <p className="mt-1 text-2xl font-black text-slate-900">3 Shifts</p>
              </div>
              <div className="grid h-12 w-12 place-items-center rounded-2xl border bg-blue-50 border-blue-200 text-blue-700">
                <Clock className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Pending Leave Requests</p>
                <p className="mt-1 text-2xl font-black text-amber-600">{leaveRequests.filter(l => l.status === 'pending').length}</p>
              </div>
              <div className="grid h-12 w-12 place-items-center rounded-2xl border bg-amber-50 border-amber-200 text-amber-700">
                <CalendarCheck className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* HRMS Module Tabs */}
        <Tabs value={tab} onValueChange={setTab} className="space-y-6">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <TabsList className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm flex gap-1 h-auto overflow-x-auto">
              <TabsTrigger value="staff" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#3D1E6B] data-[state=active]:text-white">
                Staff Directory ({staffList.length})
              </TabsTrigger>
              <TabsTrigger value="payroll" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#3D1E6B] data-[state=active]:text-white">
                Payroll Engine
              </TabsTrigger>
              <TabsTrigger value="roster" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#3D1E6B] data-[state=active]:text-white">
                Shift Rosters
              </TabsTrigger>
              <TabsTrigger value="leave" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#3D1E6B] data-[state=active]:text-white">
                Leave Approvals ({leaveRequests.length})
              </TabsTrigger>
            </TabsList>

            <div className="relative max-w-sm w-full">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input 
                placeholder="Search personnel, email, department..." 
                value={query} 
                onChange={(e) => setQuery(e.target.value)} 
                className="pl-9 text-xs bg-white rounded-xl border-slate-200" 
              />
            </div>
          </div>

          {/* TAB 1: Staff Directory */}
          <TabsContent value="staff" className="mt-2">
            <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
              <CardHeader className="border-b border-slate-100 pb-3 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#3D1E6B]" /> Active Hospital Personnel Directory
                </CardTitle>
                <Button onClick={() => setIsAddStaffOpen(true)} size="sm" className="bg-[#3D1E6B] hover:bg-purple-800 text-white font-bold rounded-xl text-xs gap-1.5">
                  <UserPlus className="w-3.5 h-3.5" /> Onboard Staff
                </Button>
              </CardHeader>
              <CardContent className="p-6">
                {filteredStaff.length === 0 ? (
                  <div className="text-center py-12 text-xs text-slate-400">
                    No registered staff members found. Click "Onboard Staff" to add members.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredStaff.map((staff) => (
                      <div key={staff.id} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-2xl border border-slate-200 bg-white shadow-sm text-xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="font-extrabold text-slate-900 text-sm">{staff.full_name}</p>
                            <Badge className="bg-purple-100 text-purple-800 border-purple-200 font-bold capitalize">{staff.job_role.replace('_', ' ')}</Badge>
                            <Badge className="bg-blue-50 text-blue-800 border-blue-200 font-bold">{staff.department || "Clinical Services"}</Badge>
                          </div>
                          <p className="text-slate-500 font-mono">
                            Email: <span className="text-slate-800 font-bold">{staff.email}</span> {staff.phone ? `· Phone: ${staff.phone}` : ""}
                          </p>
                        </div>
                        <Badge className="bg-purple-100 text-purple-800 font-bold">Active Staff</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 2: Enterprise Payroll Engine */}
          <TabsContent value="payroll" className="mt-2">
            <Card className="rounded-2xl border-slate-200 shadow-sm bg-white overflow-hidden">
              <CardHeader className="border-b border-slate-100 pb-3 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Calculator className="h-4 w-4 text-[#3D1E6B]" /> Enterprise Payroll Register
                </CardTitle>
                <Button onClick={() => setShowPayrollModal(true)} size="sm" className="bg-[#3D1E6B] hover:bg-purple-800 text-white font-bold rounded-xl text-xs gap-1.5">
                  <Plus className="w-3.5 h-3.5" /> Add Payroll Entry
                </Button>
              </CardHeader>
              <CardContent className="p-0 text-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      <tr>
                        <th className="p-4">Staff Member</th>
                        <th>Role</th>
                        <th>Basic Salary</th>
                        <th>Allowances</th>
                        <th>Deductions</th>
                        <th>Net Salary</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {payrolls.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="p-10 text-center text-slate-400">
                            No payroll records found for this period. Click "+ Add Payroll Entry" above.
                          </td>
                        </tr>
                      ) : (
                        payrolls.map((p) => (
                          <tr key={p.id} className="hover:bg-slate-50/80 transition-all">
                            <td className="p-4 font-bold text-slate-900">{p.staff_name}</td>
                            <td className="text-slate-600">{p.staff_role}</td>
                            <td>₦{Number(p.basic_salary).toLocaleString()}</td>
                            <td className="text-purple-800 font-bold">+₦{Number(p.allowances).toLocaleString()}</td>
                            <td className="text-red-600 font-bold">-₦{Number(p.deductions).toLocaleString()}</td>
                            <td className="font-black text-slate-900">₦{Number(p.net_pay).toLocaleString()}</td>
                            <td className="pr-4">
                              <Badge className={p.status === 'approved' ? 'bg-purple-100 text-purple-800 font-bold' : 'bg-amber-100 text-amber-800 font-bold'}>
                                {p.status.toUpperCase()}
                              </Badge>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 3: Shift Rosters */}
          <TabsContent value="roster" className="mt-2">
            <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
              <CardHeader className="border-b border-slate-100 pb-3">
                <CardTitle className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#3D1E6B]" /> Daily Duty Roster &amp; Shifts
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4 text-xs">
                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-extrabold text-slate-900 text-sm">Morning Shift (08:00 AM - 04:00 PM)</p>
                    <p className="text-slate-500">Personnel: Dr. Vance, Nurse Grace, Lab Tech Samuel</p>
                  </div>
                  <Badge className="bg-purple-100 text-purple-800 font-bold w-fit">Active Duty</Badge>
                </div>

                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-extrabold text-slate-900 text-sm">Evening Shift (04:00 PM - 10:00 PM)</p>
                    <p className="text-slate-500">Personnel: Dr. Ibrahim, Nurse Janet, Pharmacist Musa</p>
                  </div>
                  <Badge className="bg-blue-100 text-blue-800 font-bold w-fit">Scheduled</Badge>
                </div>

                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-extrabold text-slate-900 text-sm">Night Call (10:00 PM - 08:00 AM)</p>
                    <p className="text-slate-500">Personnel: Emergency Call Doctor, Night Nursing Crew</p>
                  </div>
                  <Badge className="bg-purple-100 text-purple-800 font-bold w-fit">On Standby</Badge>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 4: Leave Requests */}
          <TabsContent value="leave" className="mt-2">
            <Card className="rounded-2xl border-slate
