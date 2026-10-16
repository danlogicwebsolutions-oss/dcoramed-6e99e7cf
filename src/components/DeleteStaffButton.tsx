import { useState } from "react";
import { deleteHospitalStaffFn } from "@/lib/hospital-staff-delete.functions";
export function DeleteStaffButton({ staffUserId, staffEmail }: { staffUserId: string; staffEmail: string; }) {
  const [loading, setLoading] = useState(false);
  return (
    <button
      onClick={async () => {
        if (!confirm(`Delete ${staffEmail}? This deletes staff permanently.`)) return;
        setLoading(true);
        try {
          await deleteHospitalStaffFn({ data: { staffUserId } });
          alert("Deleted");
          location.reload();
        } catch (e:any) { alert(e.message); } finally { setLoading(false); }
      }}
      disabled={loading}
      className="px-3 py-1.5 bg-red-600 text-white rounded text-sm hover:bg-red-700"
    >
      {loading ? "Deleting..." : "Delete"}
    </button>
  );
}
