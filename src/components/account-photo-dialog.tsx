import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FileUpload } from "@/components/file-upload";
import { ProfileAvatar } from "@/components/profile-avatar";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";

/**
 * Self-service profile picture for every portal (patients, doctors, nurses,
 * facilities and admins). The photo is stored once on the account profile and
 * mirrored onto the patient / provider record so it shows in the directory.
 */
export function AccountPhotoDialog({ children }: { children: React.ReactNode }) {
  const { user, profile, refresh } = useAuth();
  const [open, setOpen] = useState(false);
  const [path, setPath] = useState<string>(profile?.avatar_url ?? "");

  async function save(newPath: string) {
    if (!user) return;
    setPath(newPath);
    const { error } = await supabase.from("profiles").update({ avatar_url: newPath }).eq("id", user.id);
    if (error) return toast.error(error.message);
    // Mirror onto the role records so patients recognise providers and vice versa.
    await supabase.from("providers").update({ photo_url: newPath }).eq("user_id", user.id);
    await supabase.from("patients").update({ avatar_url: newPath }).eq("user_id", user.id);
    await refresh();
    toast.success("Profile picture updated.");
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Profile picture</DialogTitle>
          <DialogDescription>
            Add a clear photo so patients and clinicians can recognise you. Stored securely in the D-Coramed secure cloud.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-4">
          <ProfileAvatar path={path} name={profile?.full_name ?? user?.email} className="h-20 w-20 text-lg" />
          <div className="min-w-0">
            <div className="font-semibold text-primary truncate">{profile?.full_name ?? user?.email}</div>
            {profile?.profile_number && <div className="text-xs text-muted-foreground">{profile.profile_number}</div>}
          </div>
        </div>
        <FileUpload bucket="avatars" folder="profile" label="Upload a new photo" accept="image/*" imagesOnly
                    value={path} onChange={save} />
      </DialogContent>
    </Dialog>
  );
}
