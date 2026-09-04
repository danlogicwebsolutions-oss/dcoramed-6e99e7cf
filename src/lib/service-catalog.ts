import serviceVideo from "@/assets/service-video-consults.jpg";
import serviceRx from "@/assets/service-eprescriptions.jpg";
import serviceLab from "@/assets/service-lab-orders.jpg";
import servicePay from "@/assets/service-secure-payments.jpg";
import serviceHmo from "@/assets/service-hmo-claims.jpg";
import serviceRecords from "@/assets/service-health-records.jpg";

export const SITE_URL = "https://www.dcoramed.com";

export interface ServiceEntry {
  slug: string;
  name: string;
  short: string;
  /** Meta description, < 160 chars. */
  description: string;
  intro: string;
  includes: string[];
  faqs: { q: string; a: string }[];
  image: string;
  /** Absolute, share-sized (1200x630) copy of the same photo. */
  shareImage: string;
  alt: string;
  icon: "video" | "pill" | "flask" | "card" | "file" | "activity";
}

export const SERVICES: ServiceEntry[] = [
  {
    slug: "video-consults",
    name: "Video consults",
    short: "Encrypted video appointments with MDCN-verified Nigerian doctors.",
    description:
      "Book an encrypted video consultation with an MDCN-verified Nigerian doctor. Same-day slots, clear pricing and notes saved to your record.",
    intro:
      "See a verified doctor from home, the office or anywhere in Nigeria. Every consultation runs inside an encrypted room, and your doctor's notes, prescriptions and lab orders are saved to your health record the moment the call ends.",
    includes: [
      "Encrypted one-to-one video room — no downloads needed",
      "MDCN-verified doctors only, with credentials checked by our team",
      "Clear consultation fee shown before you pay",
      "Optional nurse visit for vitals before you meet the doctor",
      "Consultation notes and summary saved to your record",
      "Follow-up booking and rescheduling from your dashboard",
    ],
    faqs: [
      { q: "How soon can I see a doctor?", a: "Many doctors publish same-day slots. You can see every available time before you pay." },
      { q: "What do I need for the call?", a: "A phone or laptop with a camera and a stable internet connection. Nothing to install." },
    ],
    image: serviceVideo,
    shareImage: `${SITE_URL}/services/video-consults.jpg`,
    alt: "Nigerian patient on a video consultation with a doctor on a laptop",
    icon: "video",
  },
  {
    slug: "e-prescriptions",
    name: "E-prescriptions",
    short: "Digital prescriptions signed by your doctor, ready for any pharmacy.",
    description:
      "Get a signed digital prescription after your consultation — printable as one PDF and ready to take to any pharmacy or send for delivery.",
    intro:
      "After your consultation your doctor issues a structured digital prescription carrying their full name, practitioner number and signature. Everything comes as a single printable sheet, so the pharmacy sees one clear document.",
    includes: [
      "One combined prescription sheet — easy to print or show at the counter",
      "Doctor's full name, practitioner number and signature on every sheet",
      "Structured drug, dose, frequency and duration fields",
      "Safety checks against restricted medicines",
      "Send straight to a partner pharmacy for dispensing or delivery",
      "Full prescription history in your record",
    ],
    faqs: [
      { q: "Can any pharmacy accept it?", a: "Yes. The sheet is a standard printable prescription with the prescriber's details and signature." },
      { q: "Can I get repeat medication?", a: "Book a short follow-up consultation and your doctor can reissue where clinically appropriate." },
    ],
    image: serviceRx,
    shareImage: `${SITE_URL}/services/eprescriptions.jpg`,
    alt: "Nigerian doctor writing a digital prescription on a tablet",
    icon: "pill",
  },
  {
    slug: "lab-orders",
    name: "Lab orders",
    short: "Tests ordered by your doctor and results published to your record.",
    description:
      "Your doctor orders laboratory and radiology tests online. Partner labs publish structured results straight into your D-Coramed health record.",
    intro:
      "No more paper request slips. Your doctor sends the test order to a partner laboratory or radiology unit, and the result is published back into your record for review — usually with a follow-up note from the doctor.",
    includes: [
      "Laboratory and radiology orders raised during your consultation",
      "Partner labs and imaging units across Nigeria",
      "Structured, readable results attached to your record",
      "Doctor review and interpretation after publication",
      "Downloadable result copies for your own files",
      "Full order history and status tracking",
    ],
    faqs: [
      { q: "Where do I do the test?", a: "At a partner facility, or at your usual lab — the order sheet can be printed and carried." },
      { q: "Who explains my result?", a: "The ordering doctor reviews the published result and adds an interpretation note." },
    ],
    image: serviceLab,
    shareImage: `${SITE_URL}/services/lab-orders.jpg`,
    alt: "Nigerian laboratory scientist analysing blood samples",
    icon: "flask",
  },
  {
    slug: "secure-payments",
    name: "Secure payments",
    short: "Pay by card or transfer through Paystack, with receipts kept for you.",
    description:
      "Pay for consultations and hospital bills by card, bank transfer or USSD through Paystack. Prices are shown upfront and receipts are stored in your account.",
    intro:
      "Every fee is shown before you commit, and payment runs through Paystack — Nigeria's regulated payment gateway. Your card details never touch D-Coramed's servers.",
    includes: [
      "Card, bank transfer and USSD payment options",
      "Consultation price shown before checkout — no hidden charges",
      "Automatic receipts stored in your account",
      "Retry flow if a payment does not complete",
      "Hospital invoices payable from your patient portal",
      "Refund handling for cancelled appointments",
    ],
    faqs: [
      { q: "Is my card safe?", a: "Payments are processed by Paystack. D-Coramed never stores your card details." },
      { q: "What if a payment fails?", a: "The booking stays pending and you can retry from the payment status page." },
    ],
    image: servicePay,
    shareImage: `${SITE_URL}/services/secure-payments.jpg`,
    alt: "Patient paying a consultation fee securely on a smartphone",
    icon: "card",
  },
  {
    slug: "hmo-claims",
    name: "HMO claims",
    short: "Health plan enrollees get care with claims handled in the platform.",
    description:
      "Health plans and enrollees manage authorisations and claims inside D-Coramed, with care coordinated between doctors, labs and pharmacies.",
    intro:
      "If your care is covered by a health plan, the claim is raised and tracked in the same workspace where the care happens — so authorisation, consultation notes and dispensing all line up.",
    includes: [
      "Enrollee verification before care begins",
      "Claims raised directly from the consultation record",
      "Health plan console for review and approval",
      "Coordinated referrals across partner facilities",
      "Audit trail on every claim decision",
      "Settlement records for finance teams",
    ],
    faqs: [
      { q: "Which plans are supported?", a: "Partner health plans onboarded to D-Coramed. Contact us to add yours." },
      { q: "Can I still pay myself?", a: "Yes — you can pay directly if a service is not covered by your plan." },
    ],
    image: serviceHmo,
    shareImage: `${SITE_URL}/services/hmo-claims.jpg`,
    alt: "Health plan administrator reviewing insurance claims on a computer",
    icon: "file",
  },
  {
    slug: "health-records",
    name: "Health records",
    short: "One secure record of visits, vitals, prescriptions and results.",
    description:
      "Keep every consultation note, vital sign, prescription and lab result in one secure, NDPA-compliant health record you can access any time.",
    intro:
      "Your history follows you between doctors, hospitals, labs and pharmacies on D-Coramed, so a new clinician can see what matters instead of starting from scratch.",
    includes: [
      "Consultation notes and visit summaries",
      "Vitals recorded by nurses at each visit",
      "Prescription and dispensing history",
      "Laboratory and radiology results",
      "Downloadable PDF copies to share or print",
      "Access logged and protected under NDPA rules",
    ],
    faqs: [
      { q: "Who can see my record?", a: "Only you and the clinicians treating you. Every access is logged." },
      { q: "Can I download my record?", a: "Yes — visit summaries and results can be downloaded as PDFs." },
    ],
    image: serviceRecords,
    shareImage: `${SITE_URL}/services/health-records.jpg`,
    alt: "Nigerian nurse reviewing an electronic health record on screen",
    icon: "activity",
  },
];

export function getService(slug: string): ServiceEntry | undefined {
  return SERVICES.find((s) => s.slug === slug);
}
