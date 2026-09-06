import { createServerFn } from "@tanstack/react-start";

export type PublicProvider = {
  id: string;
  fullName: string;
  specialty: string;
  providerType: string;
  accountRole: string;
  roleLabel: string;
  bookable: boolean;
  feeKobo: number;
  photoUrl: string | null;
  rating: number;
  reviews: number;
};

const ROLE_LABELS: Record<string, string> = {
  doctor: "Doctor",
  nurse: "Nurse / Midwife",
  hospital_admin: "Hospital / Clinic",
  pharmacy_admin: "Pharmacy",
  lab_admin: "Laboratory",
  hmo_admin: "Health plan (HMO)",
};

const DEFAULT_SPECIALTY: Record<string, string> = {
  doctor: "General Practitioner",
  nurse: "Registered Nurse",
  hospital_admin: "Hospital / Clinic",
  pharmacy_admin: "Community Pharmacy",
  lab_admin: "Diagnostic Laboratory",
  hmo_admin: "Health Maintenance Organisation",
};

/**
 * Public "Meet the Doctors" directory. Returns only verified, active and
 * bookable providers with marketing-safe fields, plus a short-lived signed
 * URL for the profile photo (avatars live in a private bucket, so raw paths
 * cannot render on public pages or share links).
 */
export const listPublicProviders = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const { data, error } = await supabaseAdmin.rpc("list_provider_directory");
  if (error) throw new Error(error.message);
  const rows = (data as any[]) ?? [];

  const userIds = rows.map((r) => r.user_id).filter(Boolean);
  const ratingsByUser = new Map<string, { total: number; count: number }>();
  if (userIds.length) {
    const { data: ratings } = await supabaseAdmin
      .from("provider_ratings")
      .select("provider_user_id, rating")
      .in("provider_user_id", userIds);
    for (const r of (ratings as any[]) ?? []) {
      const cur = ratingsByUser.get(r.provider_user_id) ?? { total: 0, count: 0 };
      cur.total += Number(r.rating) || 0;
      cur.count += 1;
      ratingsByUser.set(r.provider_user_id, cur);
    }
  }

  const out: PublicProvider[] = [];
  for (const r of rows) {
    let photoUrl: string | null = null;
    const raw: string | null = r.photo_url ?? null;
    if (raw && /^https?:\/\//u.test(raw)) {
      photoUrl = raw;
    } else if (raw && raw.includes("/")) {
      const [bucket, ...rest] = raw.split("/");
      const path = rest.join("/");
      if (bucket && path) {
        const { data: signed } = await supabaseAdmin.storage
          .from(bucket)
          .createSignedUrl(path, 60 * 60);
        photoUrl = signed?.signedUrl ?? null;
      }
    }

    const agg = ratingsByUser.get(r.user_id);
    const role: string = r.account_role ?? (r.provider_type === "hospital_facility" ? "hospital_admin" : "doctor");
    out.push({
      id: r.id,
      fullName: r.full_name ?? "D-Coramed provider",
      specialty: r.specialty || DEFAULT_SPECIALTY[role] || "Verified health provider",
      providerType: r.provider_type ?? "",
      accountRole: role,
      roleLabel: ROLE_LABELS[role] ?? "Verified provider",
      bookable: r.availability_set !== false,
      feeKobo: r.consultation_fee_kobo ?? 0,
      photoUrl,
      rating: agg && agg.count ? Math.round((agg.total / agg.count) * 10) / 10 : 5,
      reviews: agg?.count ?? 0,
    });
  }
  return out;
});