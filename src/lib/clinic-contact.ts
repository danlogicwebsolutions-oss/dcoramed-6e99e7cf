/** Single source of truth for the real clinic contact details used across the app. */
export const CLINIC_CONTACT = {
  name: "Vicar Hospital",
  street: "No 12, Vicare Street, beside Deeper Life Bible Church",
  area: "Kabayi, Mararaba",
  region: "Nasarawa",
  country: "NG",
  /** E.164 for tel: links and SMS/WhatsApp */
  phone: "+2349131308414",
  phoneDisplay: "0913 130 8414",
  email: "support@dcoramed.com",
  website: "https://www.dcoramed.com",
} as const;

/** Short sign-off appended to patient-facing SMS so replies reach a real line. */
export const SMS_SIGNOFF = `Enquiries: ${CLINIC_CONTACT.phoneDisplay}`;
