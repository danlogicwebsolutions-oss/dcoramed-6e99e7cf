import {
  BedDouble,
  Building2,
  CheckCircle2,
  EyeIcon,
  History,
  LayoutDashboard,
} from "lucide-react";

export const appSidebar = {
  hospital_doctor: [
    {
      label: "Doctor Workstation",
      items: [
        {
          title: "Dashboard & Queue",
          to: "/hospital-doctor-dashboard",
          search: { view: "queue" },
          icon: LayoutDashboard,
        },
        {
          title: "Waiting Review",
          to: "/hospital-doctor-dashboard",
          search: { view: "review" },
          icon: EyeIcon,
        },
        {
          title: "Ward Round - Admitted",
          to: "/hospital-doctor-dashboard",
          search: { view: "ward-round" },
          icon: BedDouble,
        },
        {
          title: "My Consultations",
          to: "/hospital-doctor-dashboard",
          search: { view: "my-consultations" },
          icon: CheckCircle2,
        },
        {
          title: "Admissions",
          to: "/hospital-doctor-dashboard",
          search: { view: "admissions" },
          icon: Building2,
        },
        {
          title: "Wards / Admissions",
          to: "/hospital-doctor-dashboard",
          search: { view: "wards" },
          icon: BedDouble,
        },
        {
          title: "Patient History",
          to: "/hospital-doctor-dashboard",
          search: { view: "history" },
          icon: History,
        },
      ],
    },
  ],
};
