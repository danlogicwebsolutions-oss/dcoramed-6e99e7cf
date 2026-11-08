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
  hospitalId?: string | null;
  hospitalName?: string | null;
};

export type PublicHospital = {
  id: string;
  name: string;
  slug: string;
  city: string | null;
  address: string | null;
  about: string | null;
  logoUrl: string | null;
  feeKobo: number;
  enabled: boolean;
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

async function resolvePhoto(supabaseAdmin: any, raw: string | null, fallbackBucket = "avatars"): Promise<string | null> {
  if (!raw) return null;
  if (/^https?:\/\//u.test(raw)) return raw;
  // raw can be: "avatars/xxx.jpg" | "hospital-logos/xxx.jpg" | "xxx.jpg" | "avatars" (broken)
  let bucket = fallbackBucket;
  let path = raw;
  if (raw.includes("/")) {
    const [b, ...rest] = raw.split("/");
    // Only treat first segment as bucket if it looks like a bucket name
    if (["avatars", "hospital-logos", "profiles", "hospital-assets", "provider-photos"].includes(b)) {
      bucket = b;
      path = rest.join("/");
    }
  }
  if (!path) return null;
  // Buckets are public - use public URL directly
  const { data: pub } = supabaseAdmin.storage.from(bucket).getPublicUrl(path);
  return pub?.publicUrl ?? null;
}

export const listPublicProviders = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.rpc("list_provider_directory");
  if (error) throw new Error(error.message);
  const rows = (data as any[]) ?? [];
  const userIds = rows.map((r) => r.user_id).filter(Boolean);
  const ratingsByUser = new Map<string, { total: number; count: number }>();
  if (userIds.length) {
    const { data: ratings } = await supabaseAdmin.from("provider_ratings").select("provider_user_id, rating").in("provider_user_id", userIds);
    for (const r of (ratings as any[]) ?? []) {
      const cur = ratingsByUser.get(r.provider_user_id) ?? { total: 0, count: 0 };
      cur.total += Number(r.rating) || 0; cur.count += 1;
      ratingsByUser.set(r.provider_user_id, cur);
    }
  }
  const out: PublicProvider[] = [];
  for (const r of rows) {
    const photoUrl = await resolvePhoto(supabaseAdmin, r.photo_url ?? null, "avatars");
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
      hospitalId: r.hospital_id ?? null,
      hospitalName: r.hospital_name ?? null,
    });
  }
  return out;
});

// NEW: All hospitals for public page - uses admin client so RLS doesn't block public visitors
export const listPublicHospitals = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("hospitals")
    .select("id,name,slug,city,address,about,logo_path,logo_url,online_consultation_fee_kobo,online_consultation_enabled,public_profile_enabled,is_active")
    .eq("is_active", true)
    .order("name");
  if (error) throw new Error(error.message);
  const out: PublicHospital[] = [];
  for (const h of (data as any[]) ?? []) {
    if (h.public_profile_enabled === false) continue;
    const logoUrl = await resolvePhoto(supabaseAdmin, h.logo_path ?? h.logo_url ?? null, "hospital-logos");
    out.push({
      id: h.id,
      name: h.name,
      slug: h.slug || h.id,
      city: h.city ?? null,
      address: h.address ?? null,
      about: h.about ?? null,
      logoUrl,
      feeKobo: h.online_consultation_fee_kobo ?? 500000,
      enabled: h.online_consultation_enabled !== false,
    });
  }
  return out;
});
