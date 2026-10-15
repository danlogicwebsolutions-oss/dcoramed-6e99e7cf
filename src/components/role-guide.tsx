import { useEffect, useState } from "react";
import { Compass, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

type Guide = { title: string; steps: string[] };

/** Step-by-step "how to use this portal" guides per account role / hospital job role. */
export const GUIDES: Record<string, Guide> = {
  patient: { title: "Your patient guide", steps: [
    "Book a consultation: Book Consult → pick a verified doctor, a date and time, and physical or online visit → pay.",
    "Appointments shows your queue number, who is being served and your wait time.",
    "For online visits, the 'Enter Virtual Consultation Room' button lights up when the doctor calls your number.",
    "After your visit, find prescriptions, lab results and records under Prescriptions, Lab Orders and Records.",
    "If you are registered at a hospital, 'My hospital care' shows your visits and hospital notices.",
  ] },
  doctor: { title: "Your doctor guide", steps: [
    "Finish Onboarding & Verification and upload your licence — patients only see you after admin approval.",
    "Set your weekly hours in Availability so patients can book you.",
    "Booking Inbox lists new requests; click 'Call VIC-Q-…' to call the next patient into the room.",
    "During the consult write notes, order labs and issue e-prescriptions (your name, signature and folio print on them).",
    "Track money in Earnings & Payouts. Hospital doctors work from the Doctor Workstation.",
  ] },
  nurse: { title: "Your nurse guide", steps: [
    "Complete Onboarding & Verification so you can be booked for vitals.",
    "Triage / Vitals: open the next waiting patient, record vitals, then send them to the doctor.",
    "Injection & IV: give pending doses, check the 'owing' warning first, then click Administer Dose.",
    "Oxygen Therapy: Start oxygen with a cylinder, change flow or cylinder as needed, and Stop to send the bill.",
  ] },
  hospital_admin: { title: "Your hospital admin guide", steps: [
    "Administration → invite staff with their job role; they get login details by email and text.",
    "Set registration/consultation fees, HMOs and tariffs, drug prices and the medical catalog on the admin page.",
    "Post notices on the news bar or message all patients from 'News bar & patient messages'.",
    "Watch the patient journey: Reception → Triage → Doctor → Lab/Radiology → Pharmacy → Cashier.",
    "Accounts & Finance shows income, expenses, profit/loss and HMO money owed.",
  , { id: 'IT', label: 'IT Support', icon: '💻' }] },
  hospital_staff: { title: "Your hospital staff guide", steps: [
    "Use the menu on the left — it only shows the desks your job role covers.",
    "Each desk lists the patients waiting for you; finish your step and send them on.",
    "Ask your hospital admin if you need access to another desk.",
  ] },
  pharmacy_admin: { title: "Your pharmacy guide", steps: [
    "Complete Onboarding & Verification first.",
    "New orders arrive under Pharmacy → New; prepare them and mark them ready or dispatched.",
    "Keep stock levels up to date in Inventory.",
  ] },
  lab_admin: { title: "Your laboratory guide", steps: [
    "Complete Onboarding & Verification first.",
    "Lab Orders lists requests from doctors; open one, pick results from the options and save.",
    "Saved results appear on the patient's record immediately.",
  ] },
  hmo_admin: { title: "Your HMO guide", steps: [
    "Complete Onboarding & Verification first.",
    "HMO Claims lists claims from providers; review and approve or reject them.",
    "Payments & Receipts and Earnings show settled amounts.",
  ] },
  platform_admin: { title: "Your super admin guide", steps: [
    "Verification: review practitioner documents and approve or reject them.",
    "Onboarding Queue: chase applicants with missing documents.",
    "Master Control Panel: activate/suspend hospitals, switch modules on or off, and broadcast to every hospital.",
    "Hospital access requests arrive at providers@dcoramed.com — create their admin account after checking them.",
  ] },
  // Hospital desk job roles
  receptionist: { title: "Reception guide", steps: [
    "Search for a returning patient by name or file number, or register a new one (Private or NHIS/HMO).",
    "Raise the registration/consultation bill and record payment (Cash, Transfer or POS).",
    "Once paid (HMO patients skip this), click 'Send to triage'.",
  , { id: 'IT', label: 'IT Support', icon: '💻' }] },
  nurse_desk: { title: "Nurse desk guide", steps: [
    "Pick the next patient waiting for vitals, record their vitals and send them to the doctor.",
    "Use Injection & IV and Oxygen Therapy in the menu for doses and oxygen.",
  ] },
  doctor_desk: { title: "Doctor workstation guide", steps: [
    "Open the next patient in your queue and review vitals and history.",
    "Add coded diagnoses, order lab tests or scans, prescribe medicines, injections or oxygen.",
    "Orders go to the cashier or NHIS desk first, then to the right department automatically.",
  ] },
  lab_scientist: { title: "Lab guide", steps: ["Your worklist only shows paid or HMO-approved lab tests.", "Open a test, choose the results from the options and save — the doctor sees them at once."] },
  radiographer: { title: "Radiology guide", steps: ["Your worklist only shows paid or approved scans.", "Open a scan request, enter the findings/impression and save."] },
  pharmacist: { title: "Pharmacy desk guide", steps: ["Click 'Prepare bill' on a prescription (price comes from the drug store).", "Dispense once the cashier marks it paid — stock is deducted automatically.", "Manage drugs and cylinders in Drug Store and Oxygen Therapy."] },
  cashier: { title: "Cashier guide", steps: ["Cashier & NHIS Vetting → Payments lists everything waiting to be paid.", "Record full or part payment; the order is released to its department.", "Oxygen bills are paid under Oxygen Therapy → Billing."] },
  billing_officer: { title: "Billing officer guide", steps: ["Take payments on the Cashier desk and view HMO claims on the accounts page."] },
  nhis_billing_officer: { title: "NHIS billing guide", steps: ["Approvals tab: enter the pre-authorization code and co-pay %, then 'Approve & route'.", "Oxygen bills for HMO patients are vetted under Oxygen Therapy → Billing.", "Record HMO claims and payments in Accounts → HMO receivables."] },
  nhis_front_desk: { title: "NHIS front desk guide", steps: ["Register NHIS/HMO patients with HMO, enrollee ID and plan.", "HMO patients go to triage without a bill."] },
  accountant: { title: "Accountant guide", steps: ["Accounts → Profit & loss: pick dates to see income, expenses and net profit.", "Record every expense with type, department and vendor.", "Export CSVs for your books."] },
  records_officer: { title: "Records guide", steps: ["Find patients by name or file number and keep their details up to date."] },
};

/** Collapsible guide card; remembers if the user hid it. */
export function RoleGuide({ guideKey }: { guideKey: string | null | undefined }) {
  const guide = guideKey ? GUIDES[guideKey] : undefined;
  const storeKey = `dcm-guide-${guideKey}`;
  const [open, setOpen] = useState(true);
  useEffect(() => { setOpen(localStorage.getItem(storeKey) !== "closed"); }, [storeKey]);
  if (!guide) return null;
  const toggle = () => { const v = !open; setOpen(v); localStorage.setItem(storeKey, v ? "open" : "closed"); };
  return (
    <div className="mb-4 rounded-2xl border border-primary/20 bg-primary/5">
      <Button variant="ghost" type="button" onClick={toggle} aria-expanded={open} className="flex h-auto w-full items-center justify-between gap-2 whitespace-normal px-4 py-3 text-left">
        <span className="flex items-center gap-2 text-sm font-semibold text-primary"><Compass className="h-4 w-4" /> {guide.title} — how to use this portal</span>
        <ChevronDown className={`h-4 w-4 text-primary transition ${open ? "rotate-180" : ""}`} />
      </Button>
      {open ? (
        <ol className="space-y-1.5 px-4 pb-4 text-sm text-foreground/85">
          {guide.steps.map((s, i) => (
            <li key={i} className="flex gap-2"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">{i + 1}</span>{s}</li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}

export function RoleGuideContent({ guideKey }: { guideKey: string | null | undefined }) {
  const guide = guideKey ? GUIDES[guideKey] : undefined;
  if (!guide) return <p className="text-muted-foreground">No guide is available for this role yet.</p>;
  return <section><h1 className="mb-6 text-2xl font-bold text-primary">{guide.title}</h1><ol className="space-y-5">{guide.steps.map((step, index) => <li key={step} className="flex items-start gap-3 border-b border-border pb-5"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">{index + 1}</span><p className="pt-1 text-sm leading-relaxed">{step}</p></li>)}</ol></section>;
}
