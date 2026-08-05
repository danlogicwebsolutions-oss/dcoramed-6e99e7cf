import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SiteHeader, SiteFooter } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { FileUpload, getSignedFileUrl } from "@/components/file-upload";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { UserRound, Stethoscope, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "My Profile — Update your photo · D-Coramed" },
      { name: "description", content: "Patients, doctors, and administrators can upload and update their profile photo on D-Coramed." },
    ],
  }),
  component: Profile,
});

function Profile() {
  return (
    <div className="min-h-screen premium-backdrop">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-12 space-y-6">
        <div className="glass-panel rounded-2xl p-6 flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground grid place-items-center shadow-clinical">
            <UserRound className="h-7 w-7" />
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-[0.25em] text-accent font-semibold">Account</div>
            <h1 className="text-3xl md:text-4xl font-bold gradient-text tracking-tight">Profile Photo</h1>
            <p className="text-muted-foreground mt-1 text-sm">Securely upload or replace your photo — stored in the D-Coramed secure cloud.</p>
          </div>
        </div>

        <Tabs defaultValue="patient">
          <TabsList className="grid grid-cols-3 w-full">
            <TabsTrigger value="patient"><UserRound className="h-4 w-4 mr-1.5" />Patient</TabsTrigger>
            <TabsTrigger value="provider"><Stethoscope className="h-4 w-4 mr-1.5" />Doctor/Facility</TabsTrigger>
            <TabsTrigger value="admin"><ShieldCheck className="h-4 w-4 mr-1.5" />Admin</TabsTrigger>
          </TabsList>
          <TabsContent value="patient"><PhotoEditor table="patients" folder="patients" /></TabsContent>
          <TabsContent value="provider"><PhotoEditor table="providers" folder="providers" /></TabsContent>
          <TabsContent value="admin"><AdminPhotoNote /></TabsContent>
        </Tabs>
      </main>
      <SiteFooter />
    </div>
  );
}

function PhotoEditor({ table, folder }: { table: "patients" | "providers"; folder: string }) {
  const [email, setEmail] = useState("");
  const [record, setRecord] = useState<any | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const column = table === "patients" ? "avatar_url" : "photo_url";

  async function lookup() {
    if (!email.trim()) return;
    setBusy(true);
    const { data, error } = await supabase.from(table).select("*").eq("email", email.trim().toLowerCase()).maybeSingle();
    setBusy(false);
    if (error) return toast.error(error.message);
    if (!data) return toast.error("No account found for that email.");
    setRecord(data);
    const url = await getSignedFileUrl((data as any)[column]);
    setPreview(url);
  }

  async function savePhoto(path: string) {
    if (!record) return;
    const update: any = { [column]: path };
    const { error } = await (supabase.from(table) as any).update(update).eq("id", record.id);
    if (error) return toast.error(error.message);
    setRecord({ ...record, [column]: path });
    const url = await getSignedFileUrl(path);
    setPreview(url);
    toast.success("Profile photo updated.");
  }

  return (
    <div className="glass-panel rounded-2xl p-6 mt-4 space-y-4">
      <div>
        <Label>Account Email</Label>
        <div className="flex gap-2">
          <Input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Button onClick={lookup} disabled={busy}>Find</Button>
        </div>
      </div>
      {record && (
        <>
          <div className="flex items-center gap-4 pt-2">
            <div className="h-20 w-20 rounded-full bg-muted overflow-hidden border border-border flex items-center justify-center">
              {preview ? <img src={preview} alt={record.full_name} className="h-full w-full object-cover" /> :
                <UserRound className="h-8 w-8 text-muted-foreground" />}
            </div>
            <div>
              <div className="font-semibold text-primary">{record.full_name}</div>
              <div className="text-xs text-muted-foreground">{record.email}</div>
            </div>
          </div>
          <FileUpload bucket="avatars" folder={folder} label="Upload new profile photo" accept="image/*"
                      value={(record as any)[column] ?? ""} onChange={savePhoto} />
        </>
      )}
    </div>
  );
}

function AdminPhotoNote() {
  return (
    <div className="glass-panel rounded-2xl p-6 mt-4 text-sm text-muted-foreground">
      Administrator profile photos are managed alongside the internal admin identity. Once full authentication is enabled, administrators will upload their photo here using the same secure storage bucket.
    </div>
  );
}