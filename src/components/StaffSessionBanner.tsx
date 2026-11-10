import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";

const WORKSTATION: Record<string,string> = {
  doctor: "/hospital-doctor", nurse: "/hospital-nurse", pharmacist: "/hospital-pharmacy",
  pharmacy: "/hospital-pharmacy", lab: "/hospital-lab", lab_scientist: "/hospital-lab",
  radiographer: "/hospital-radiology", radiology: "/hospital-radiology",
  receptionist: "/hospital-reception", front_desk: "/hospital-reception",
  biller: "/hospital-billing", billing: "/hospital-billing", billing_officer: "/hospital-billing",
  cashier: "/hospital-billing", accountant: "/hospital-accounts",
  hmo: "/hmo-claims", hmo_officer: "/hmo-claims", nhis_billing_officer: "/hmo-claims",
  nhis_front_desk: "/hmo-claims", records: "/records", records_officer: "/records",
  it: "/hospital-it", it_staff: "/hospital-it",
  admin: "/hospital-admin", hospital_admin: "/hospital-admin", hospital: "/hospital-admin",
};

export function getStaffSession() {
  try { return JSON.parse(localStorage.getItem("hospital_staff_session") || "null"); } catch { return null; }
}

export default function StaffSessionBanner() {
  const [staff, setStaff] = useState<any>(null);
  useEffect(() => { setStaff(getStaffSession()); }, []);
  if (!staff) return null;
  const role = String(staff.job_role || "").toLowerCase().trim().replace(/[\s-]+/g, "_");
  const myRoute = WORKSTATION[role] || "/hospital-admin";
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-purple-800 px-4 py-3 text-white">
      <div className="text-sm">
        <span className="font-bold">{staff.full_name || staff.email || "Staff"}</span>
        <span className="text-purple-200"> • {staff.job_role} • {staff.hospital_id || ""}</span>
      </div>
      <div className="flex gap-2 text-xs font-semibold">
        <Link to={myRoute} className="rounded-lg bg-white px-3 py-1.5 text-purple-800">My Workstation</Link>
        <Link to="/hospital-admin" className="rounded-lg bg-yellow-400 px-3 py-1.5 text-purple-800">Hospital Dashboard →</Link>
      </div>
    </div>
  );
}
