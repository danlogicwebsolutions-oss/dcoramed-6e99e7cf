import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Camera, ArrowLeft, Loader2, Lock, Key } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";
import { useMyAvatar } from "@/hooks/use-my-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_authenticated/my-profile")({
  head: () => ({
    meta: [
      { title: "My Profile — Profile photo" },
      { name: "description", content: "Update your staff profile photo shown on your hospital dashboard." },
      { property: "og:title", content: "My Profile — Profile photo" },
      { property: "og:description", content: "Upload or change your profile photo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MyProfile,
});

function MyProfile() {
  const { user } = useAuth();
  const ctx = useHospital();
  const router = useRouter();
  const { url, busy, upload } = useMyAvatar();
  const input = useRef<HTMLInputElement>(null);
  const name = (user?.user_metadata?.full_name as string | undefined) ?? user?.email ?? "Staff";

  const onFile = async (f?: File) => {
    if (!f) return;
    try { await upload(f); toast.success("Profile photo updated"); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Upload failed"); }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <Button variant="ghost" onClick={() => router.history.back()}><ArrowLeft className="mr-1 h-4 w-4" />Back</Button>
      <div className="mx-auto mt-6 max-w-md rounded-2xl bg-vivid-teal p-8 text-center shadow-lg">
        <div className="relative mx-auto h-32 w-32">
          {url ? <img src={url} alt="Profile" className="h-32 w-32 rounded-full object-cover ring-4 ring-white/40" />
            : <div className="flex h-32 w-32 items-center justify-center rounded-full bg-accent text-4xl font-bold text-accent-foreground ring-4 ring-white/40">{name.slice(0, 2).toUpperCase()}</div>}
          <button onClick={() => input.current?.click()} className="absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-foreground shadow" aria-label="Change photo">
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Camera className="h-5 w-5" />}
          </button>
        </div>
        <h1 className="mt-4 text-xl font-bold">{name}</h1>
        <p className="text-sm opacity-80">{ctx.hospital?.name ?? ""}</p>
        <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => void onFile(e.target.files?.[0])} />
        <Button disabled={busy} onClick={() => input.current?.click()} className="mt-6 w-full bg-accent text-accent-foreground hover:bg-accent/90">
          {url ? "Change profile photo" : "Upload profile photo"}
        </Button>
      </div>
    </div>
  );
}
