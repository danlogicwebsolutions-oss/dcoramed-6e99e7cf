import { createServerFn } from "@tanstack/react-start";
export const sendFamilySMS = createServerFn({ method: "POST" }).handler(async ({ data }: { data: { phone: string; familyName: string; familyCode: string; username: string; password: string; hospitalName?: string } }) => {
  const phone = data.phone.replace(/\D/g,"");
  const intlPhone = phone.startsWith("0")? "234"+phone.slice(1) : phone;
  const message = `Welcome to ${data.hospitalName||"D-Coramed"}! Family: ${data.familyName} Code: ${data.familyCode} Login: ${data.username} / ${data.password} Top-up at /family-login`;
  const termiiKey = process.env.TERMII_API_KEY;
  const termiiSender = process.env.TERMII_SENDER_ID || "D-Coramed";
  if (termiiKey) {
    try {
      const res = await fetch("https://api.ng.termii.com/api/sms/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ to: intlPhone, from: termiiSender, sms: message, type: "plain", channel: "generic", api_key: termiiKey }) });
      const json = await res.json();
      return { success: true, provider: "termii", response: json };
    } catch (e) { console.error(e); }
  }
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/admin");
    await supabaseAdmin.from("sms_logs").insert({ phone, message, family_code: data.familyCode, status: "queued" });
  } catch {}
  return { success: true, provider: "log", message, intlPhone };
});
