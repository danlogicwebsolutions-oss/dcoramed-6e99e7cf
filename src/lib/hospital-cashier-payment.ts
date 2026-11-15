import { supabase } from "@/integrations/supabase/client";

// Collection owns the workflow transition atomically; never overwrite it afterward.
export function recordCashierPayment(hospitalId: string, invoiceId: string, amountKobo: number, method: string) {
  return supabase.rpc("hms_record_invoice_collection", {
    _hospital_id: hospitalId,
    _invoice_id: invoiceId,
    _amount_kobo: amountKobo,
    _method: method,
  });
}