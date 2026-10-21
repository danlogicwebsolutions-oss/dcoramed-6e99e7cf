import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital, type HospitalContext } from "@/hooks/use-hospital";
import { useHospitalLogo, clearHospitalLogoCache } from "@/hooks/use-hospital-logo";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2, Upload, Building2 } from "lucide-react";
import dcoramedLogo from "@/assets/dcoramed-logo.png";

export const Route = createFileRoute("/_authenticated/hospital-branding")({
  head: () => ({
    meta: [
      { title: "Hospital Branding — D-Coramed" },
      { name: "description", content: "Set your hospital name, address, phone, email, website and logo once, and every staff workstation shows your own branding." },
      { property: "og:title", content: "Hospital Branding — D-Coramed" },
      { property: "og:description", content: "Manage the name, contact details and logo shown across your hospital portals." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HospitalBranding,
});

function HospitalBranding() {
  const ctx = useHospital();
  return <HospitalPortalShell ctx={ctx} title="Portal branding" description="Hospital identity and contact details" allowed={["hospital_admin"]}><HospitalBrandingSettings ctx={ctx} /></HospitalPortalShell>;
}

export function HospitalBrandingSettings({ ctx }: { ctx: HospitalContext }) {
  const hospital = ctx.hospital;
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    name: "",
    tagline: "",
    address: "",
    phone: "",
    email: "",
    website: "",
  });
  const [logoPath, setLogoPath] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const logoUrl = useHospitalLogo(logoPath);

  useEffect(() => {
    if (!hospital) return;
    setForm({
      name: hospital.name ?? "",
      tagline: hospital.tagline ?? "",
      address: hospital.address ?? "",
      phone: hospital.phone ?? "",
      email: hospital.email ?? "",
      website: hospital.website ?? "",
    });
    setLogoPath(hospital.logo_path ?? null);
  }, [hospital]);

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSave() {
    if (!hospital) return;
    if (!form.name.trim()) {
      toast.error("Your hospital needs a name.");
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from("hospitals")
      .update({
        name: form.name.trim(),
        tagline: form.tagline.trim() || null,
        address: form.address.trim() || null,
        phone: form.phone.trim() || null,
        email: form.email.trim() || null,
        website: form.website.trim() || null,
      })
      .eq("id", hospital.id);
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Branding saved. Every staff screen now shows these details.");
    await ctx.refresh();
  }

  async function handleLogo(file: File) {
    if (!hospital) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Please choose a logo smaller than 5 MB.");
      return;
    }
    setUploading(true);
    const ext = file.name.split(".").pop()?.toLowerCase() || "png";
    const path = `${hospital.id}/logo-${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("hospital-logos")
      .upload(path, file, { upsert: true, contentType: file.type || undefined });
    if (uploadError) {
      setUploading(false);
      toast.error(uploadError.message);
      return;
    }
    const { error } = await supabase.from("hospitals").update({ logo_path: path }).eq("id", hospital.id);
    setUploading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    clearHospitalLogoCache();
    setLogoPath(path);
    toast.success("Logo updated.");
    await ctx.refresh();
  }

  return (
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Hospital details</CardTitle>
            <CardDescription>These details replace the placeholder text on admin, reception, nurse, doctor, lab and pharmacy screens.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="hb-name">Hospital name</Label>
              <Input id="hb-name" value={form.name} onChange={set("name")} placeholder="e.g. Coral Specialist Hospital" />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="hb-tagline">Tagline</Label>
              <Input id="hb-tagline" value={form.tagline} onChange={set("tagline")} placeholder="e.g. Compassionate care, every day" />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="hb-address">Address</Label>
              <Textarea id="hb-address" value={form.address} onChange={set("address")} rows={2} placeholder="Street, city, state" />
            </div>
            <div>
              <Label htmlFor="hb-phone">Phone</Label>
              <Input id="hb-phone" value={form.phone} onChange={set("phone")} placeholder="080..." />
            </div>
            <div>
              <Label htmlFor="hb-email">Email</Label>
              <Input id="hb-email" type="email" value={form.email} onChange={set("email")} placeholder="info@yourhospital.com" />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="hb-website">Website</Label>
              <Input id="hb-website" value={form.website} onChange={set("website")} placeholder="https://yourhospital.com" />
            </div>
            <div className="sm:col-span-2">
              <Button onClick={handleSave} disabled={saving || !hospital}>
                {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null} Save branding
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Logo</CardTitle>
            <CardDescription>Square PNG or JPG works best. Up to 5 MB.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <img
                src={logoUrl ?? dcoramedLogo}
                alt={form.name ? `${form.name} logo` : "Hospital logo"}
                className="h-20 w-20 rounded-xl border object-contain"
              />
              <div className="text-sm text-muted-foreground">
                {logoUrl ? "Your logo is live on all staff screens." : "Using the D-Coramed mark until you upload one."}
              </div>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleLogo(file);
                e.target.value = "";
              }}
            />
            <Button variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading || !hospital}>
              {uploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
              Upload logo
            </Button>
            <p className="flex items-start gap-2 text-xs text-muted-foreground">
              <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Only hospital administrators can change branding. Staff see it automatically the next time their screen loads.
            </p>
          </CardContent>
        </Card>
      </div>
  );
}
