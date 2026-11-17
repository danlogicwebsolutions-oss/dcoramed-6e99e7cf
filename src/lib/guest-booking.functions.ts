import { safeOrigin } from "@/lib/callback-origin";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/**
 * Public (no account required) booking flow for the marketing site.
 *
 * Everything money-related is re-derived on the server: the visitor only
 * supplies who they are, who they want to see and when.
 */

export type PublicBookableProvider = {
  id: string;
  fullName: string;
  specialty: string;
  accountRole: string;
  providerType: string;
  feeKobo: number;
  bookable: boolean;
  hospitalId?: string | null;
  photoUrl: string | null;
};

/** Every approved, active provider — bookable ones flagged. */
export const listBookableProviders = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.rpc("list_provider_directory");
  if (error) throw new Error(error.message);
  const rows = ((data as any[]) ?? []);
  const ids = rows.map((r) => r.id);

  // Map provider -> hospital via hospital_staff (user_id = provider id)
  const hospMap = new Map<string, string>();
  if (ids.length > 0) {
    const { data: staff } = await supabaseAdmin
      .from("hospital_staff")
      .select("user_id, hospital_id")
      .in("user_id", ids)
      .eq("is_active", true);
    for (const s of (staff as any[]) ?? []) {
      if (s?.user_id && s?.hospital_id) hospMap.set(s.user_id, s.hospital_id);
    }
  }

  const out: PublicBookableProvider[] = rows.map((r) => ({
    id: r.id,
    fullName: r.full_name ?? "D-Coramed provider",
    specialty: r.specialty ?? "",
    accountRole: r.account_role ?? (r.provider_type === "hospital_facility" ? "hospital_admin" : "doctor"),
    providerType: r.provider_type ?? "",
    feeKobo: r.consultation_fee_kobo ?? 0,
    bookable: r.availability_set !== false,
    photoUrl: null,
    hospitalId: hospMap.get(r.id) ?? null,
  }));
  return out;
});

/** Nurses that patients may optionally add for vitals. */
export const listBookableNurses = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.rpc("list_nurse_directory");
  if (error) throw new Error(error.message);
  return ((data as any[]) ?? []).map((r) => ({
    id: r.id as string,
    fullName: (r.full_name ?? "Nurse") as string,
    specialty: (r.specialty ?? "Registered Nurse") as string,
    feeKobo: (r.consultation_fee_kobo ?? 500000) as number,
  }));
});

/** Opening hours + already-taken slots for one provider on one day. */
export const getProviderDaySlots = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ providerId: z.string().uuid(), date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/u) }).parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const day = Date.parse(`${data.date}T00:00:00Z`);
    const today = Date.now() - 864e5;
    if (Number.isNaN(day) || day < today || day > today + 90 * 864e5) return { availability: [], taken: [] };
    const { data: prov } = await supabaseAdmin.from("providers").select("verification_status, is_active").eq("id", data.providerId).maybeSingle();
    if (!prov || prov.verification_status !== "verified" || prov.is_active === false) return { availability: [], taken: [] };
    const [{ data: av }, { data: bk }] = await Promise.all([
      supabaseAdmin
        .from("provider_availability")
        .select("day_of_week, start_time, end_time, slot_minutes")
        .eq("provider_id", data.providerId)
        .eq("active", true),
      supabaseAdmin
        .from("bookings")
        .select("scheduled_at")
        .eq("provider_id", data.providerId)
        .gte("scheduled_at", `${data.date}T00:00:00Z`)
        .lte("scheduled_at", `${data.date}T23:59:59Z`),
    ]);
    return {
      availability: (av as any[]) ?? [],
      taken: ((bk as any[]) ?? []).map((b) => b.scheduled_at as string),
    };
  });

/** Authoritative price quote for a guest — no auth required. */
export const quotePublicBooking = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ providerId: z.string().uuid(), nurseProviderId: z.string().uuid().nullish() }).parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { quoteBookingFee } = await import("@/lib/booking-fee.server");
    const q = await quoteBookingFee(supabaseAdmin as any, data.providerId, data.nurseProviderId ?? null);
    // Never expose the split to patients.
    return {
      providerName: q.providerName,
      feeKobo: q.feeKobo,
      nurseName: q.nurseName,
      nurseFeeKobo: q.nurseFeeKobo,
      totalKobo: q.totalKobo,
      totalNgn: q.totalNgn,
    };
  });

const guestSchema = z.object({
  providerId: z.string().uuid(),
  nurseProviderId: z.string().uuid().nullish(),
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  phone: z.string().trim().min(7).max(30),
  reason: z.string().trim().max(500).optional(),
  consultationMode: z.enum(["online", "physical"]).optional(),
  scheduledAt: z.string().datetime(),
  durationMinutes: z.number().int().min(5).max(180).default(30),
  consent: z.literal(true),
  callbackOrigin: z.string().url(),
});

/**
 * Creates a guest patient record (or reuses an unclaimed one with the same
 * email), books the slot and returns a Paystack checkout URL.
 */
export const createGuestBooking = createServerFn({ method: "POST" })
  .inputValidator((d) => guestSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const email = data.email.toLowerCase();

    // Slot must still be free.
    const { data: clash } = await supabaseAdmin
      .from("bookings")
      .select("id")
      .eq("provider_id", data.providerId)
      .eq("scheduled_at", data.scheduledAt)
      .maybeSingle();
    if (clash) throw new Error("That time has just been taken. Please pick another slot.");

    const { quoteBookingFee } = await import("@/lib/booking-fee.server");
    const quote = await quoteBookingFee(supabaseAdmin as any, data.providerId, data.nurseProviderId ?? null);

    // Verified, active provider only.
    const { data: prov } = await supabaseAdmin.from("providers").select("verification_status, is_active").eq("id", data.providerId).maybeSingle();
    if (!prov || prov.verification_status !== "verified" || prov.is_active === false) throw new Error("This provider is not accepting bookings.");
    if (Date.parse(data.scheduledAt) < Date.now()) throw new Error("Please pick a future time.");

    let patientId: string;
    const { data: existing } = await supabaseAdmin
      .from("patients")
      .select("id")
      .eq("email", email)
      .maybeSingle();
    if (existing) {
      // Never attach a booking to an existing patient without them signing in.
      throw new Error("This email already has a D-Coramed patient record. Please sign in to book.");
    } else {
      const { data: created, error } = await supabaseAdmin
        .from("patients")
        .insert({ email, full_name: data.fullName, phone: data.phone })
        .select("id")
        .single();
      if (error) throw new Error(error.message);
      patientId = created.id as string;
    }

    const { data: booking, error: bErr } = await supabaseAdmin
      .from("bookings")
      .insert({
        patient_id: patientId,
        provider_id: data.providerId,
        nurse_provider_id: data.nurseProviderId ?? null,
        session_fee_kobo: quote.feeKobo,
        platform_commission_kobo: quote.platformCommissionKobo,
        provider_share_kobo: quote.providerShareKobo,
        nurse_fee_kobo: quote.nurseFeeKobo,
        payment_status: "pending",
        consent_agreed: true,
        scheduled_at: data.scheduledAt,
        duration_minutes: data.durationMinutes,
        reason: data.reason || null,
        consultation_mode: data.consultationMode ?? "online",
        status: "pending_payment",
      } as any)
      .select("id")
      .single();
    if (bErr || !booking) throw new Error(bErr?.message ?? "Booking could not be created");

    const { initBookingTransaction } = await import("@/lib/paystack-init.server");
    const { authorizationUrl } = await initBookingTransaction({
      bookingId: booking.id as string,
      email,
      callbackUrl: `${safeOrigin(data.callbackOrigin)}/payment-success?booking=${booking.id}`,
    });

    return { bookingId: booking.id as string, authorizationUrl, totalNgn: quote.totalNgn };
  });
