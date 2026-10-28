import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { DollarSign, Plus, Loader2, CheckCircle2, Clock, Calculator } from "lucide-react";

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

export function HospitalPayrollPremium() {
  const ctx = useHospital();
  const hospitalId = ctx.hospital?.id ?? null;

  const [payrolls, setPayrolls] = useState<PayrollItem[]>([]);
  const [showNew, setShowNew] = useState(false);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const [newP, setNewP] = useState({
    staff_name: "",
    staff_role: "Doctor",
    month: "2026-05",
    basic_salary: 500000,
    allowances: 50000,
    deductions: 20000,
    status: "pending",
  });

  const loadPayrolls = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("hr_payroll" as any)
      .select("*")
      .order("created_at", { ascending: false });

    setLoading(false);
    if (error) {
      console.warn("Payroll table note:", error.message);
      setPayrolls([]);
      return;
    }
    setPayrolls((data ?? []) as PayrollItem[]);
  }, []);

  useEffect(() => {
    void loadPayrolls();
  }, [loadPayrolls]);

  const handleCreate = async () => {
    if (!newP.staff_name.trim()) return toast.error("Please enter staff name.");
    
    setCreating(true);
    const net_pay = Number(newP.basic_salary) + Number(newP.allowances) - Number(newP.deductions);
    
    const { data, error } = await supabase
      .from("hr_payroll" as any)
      .insert([{ ...newP, net_pay, hospital_id: hospitalId }])
      .select()
      .single();

    setCreating(false);
    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("New payroll entry added!");
    setPayrolls([data as PayrollItem, ...payrolls]);
    setShowNew(false);
    setNewP({ ...newP, staff_name: "" });
  };

  const totalPayroll = payrolls.reduce((a, b) => a + Number(b.net_pay || 0), 0);

  return (
    <div className="space-y-6 text-xs">
      {/* Premium Header */}
      <div className="bg-gradient-to-br from-[#0f766e] via-[#115e59] to-[#134e4a] text-white rounded-3xl p-6 shadow-md border border-teal-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white/15 backdrop-blur rounded-2xl flex items-center justify-center text-xl shadow-inner">
            💰
          </div>
          <div>
            <h2 className="font-black text-lg tracking-tight">PAYROLL PREMIUM • Enterprise Engine</h2>
            <p className="text-[10px] tracking-widest text-teal-200 uppercase mt-0.5">
              PAYE • Pension • NHIS • ITF • Real-time Audit Trail
            </p>
          </div>
        </div>
        <Button onClick={() => setShowNew(true)} className="bg-white text-teal-900 hover:bg-teal-50 font-bold rounded-xl text-xs gap-2">
          <Plus className="w-4 h-4" /> New Payroll Entry
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
          <CardContent className="p-4">
            <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Total Payroll</p>
            <p className="text-2xl font-black text-slate-900 mt-1">₦{(totalPayroll / 1000000).toFixed(2)}M</p>
            <p className="text-[11px] text-slate-400 mt-0.5">{payrolls.length} records processed</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
          <CardContent className="p-4">
            <p className="text-[10px] uppercase font-bold tracking-wider text-emerald-600">Approved Claims</p>
            <p className="text-2xl font-black text-emerald-600 mt-1">{payrolls.filter(p => p.status === 'approved').length}</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-200 shadow-sm bg-white">
          <CardContent className="p-4">
            <p className="text-[10px] uppercase font-bold tracking-wider text-amber-600">Pending Approvals</p>
            <p className="text-2xl font-black text-amber-600 mt-1">{payrolls.filter(p => p.status === 'pending').length}</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-teal-800 bg-gradient-to-br from-[#0f766e] to-[#115e59] text-white shadow-sm">
          <CardContent className="p-4">
            <p className="text-[10px] uppercase font-bold tracking-wider text-teal-200">Net Average</p>
            <p className="text-2xl font-black mt-1">₦{payrolls.length ? (totalPayroll / payrolls.length / 1000).toFixed(0) : 0}K</p>
          </CardContent>
        </Card>
      </div>

      {/* Payroll Table */}
      <Card className="rounded-2xl border-slate-200 shadow-sm bg-white overflow-hidden">
        <CardHeader className="border-b border-slate-100 pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <Calculator className="w-4 h-4 text-[#0f766e]" /> Live Payroll Register
          </CardTitle>
          <Badge variant="outline" className="bg-teal-50 text-teal-800 border-teal-200 font-bold text-[10px]">
            Supabase `hr_payroll`
          </Badge>
        </CardHeader>

        <CardContent className="p-0">
          {loading ? (
            <div className="p-12 text-center text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin text-[#0f766e] mx-auto" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  <tr>
                    <th className="p-4">Staff Member</th>
                    <th>Role</th>
                    <th>Basic</th>
                    <th>Allowances</th>
                    <th>Deductions</th>
                    <th>Net Pay</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {payrolls.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-10 text-center text-slate-400">
                        No payroll entries recorded. Click "+ New Payroll Entry" above.
                      </td>
                    </tr>
                  ) : (
                    payrolls.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/80 transition-all">
                        <td className="p-4 font-bold text-slate-900">{p.staff_name}</td>
                        <td className="text-slate-600">{p.staff_role}</td>
                        <td>₦{Number(p.basic_salary).toLocaleString()}</td>
                        <td className="text-emerald-700 font-bold">+₦{Number(p.allowances).toLocaleString()}</td>
                        <td className="text-red-600 font-bold">-₦{Number(p.deductions).toLocaleString()}</td>
                        <td className="font-black text-slate-900">₦{Number(p.net_pay).toLocaleString()}</td>
                        <td className="pr-4">
                          <Badge className={p.status === 'approved' ? 'bg-emerald-100 text-emerald-800 font-bold' : 'bg-amber-100 text-amber-800 font-bold'}>
                            {p.status.toUpperCase()}
                          </Badge>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal: New Payroll Entry */}
      <Dialog open={showNew} onOpenChange={setShowNew}>
        <DialogContent className="max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-base font-extrabold flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-[#0f766e]" /> Create Payroll Entry
            </DialogTitle>
            <DialogDescription className="text-xs">
              Calculate base salary, allowances, and statutory deductions.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 pt-2">
            <Input 
              placeholder="Staff Name *" 
              value={newP.staff_name} 
              onChange={(e) => setNewP({ ...newP, staff_name: e.target.value })} 
              className="bg-slate-50 text-xs" 
            />

            <Select value={newP.staff_role} onValueChange={(val) => setNewP({ ...newP, staff_role: val })}>
              <SelectTrigger className="bg-slate-50 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Doctor">Doctor</SelectItem>
                <SelectItem value="Nurse">Nurse</SelectItem>
                <SelectItem value="Pharmacist">Pharmacist</SelectItem>
                <SelectItem value="Lab Scientist">Lab Scientist</SelectItem>
                <SelectItem value="Admin">Admin</SelectItem>
                <SelectItem value="Accountant">Accountant</SelectItem>
              </SelectContent>
            </Select>

            <div className="grid grid-cols-3 gap-2">
              <Input 
                type="number" 
                placeholder="Basic" 
                value={newP.basic_salary} 
                onChange={(e) => setNewP({ ...newP, basic_salary: Number(e.target.value) })} 
                className="bg-slate-50 text-xs font-mono" 
              />
              <Input 
                type="number" 
                placeholder="Allowances" 
                value={newP.allowances} 
                onChange={(e) => setNewP({ ...newP, allowances: Number(e.target.value) })} 
                className="bg-slate-50 text-xs font-mono" 
              />
              <Input 
                type="number" 
                placeholder="Deductions" 
                value={newP.deductions} 
                onChange={(e) => setNewP({ ...newP, deductions: Number(e.target.value) })} 
                className="bg-slate-50 text-xs font-mono" 
              />
            </div>

            <div className="flex justify-end gap-2 pt-3">
              <Button variant="outline" className="rounded-xl font-bold" onClick={() => setShowNew(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreate} disabled={creating} className="bg-[#0f766e] hover:bg-teal-800 text-white font-bold rounded-xl gap-2">
                {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                Add Payroll Entry
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
