import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Video, VideoOff, Mic, MicOff, Phone, Signal, Lock } from "lucide-react";
import { toast } from "sonner";

/**
 * Peer-to-peer WebRTC consult tile with Supabase Realtime signalling.
 * Both participants join a channel keyed on booking_id. The "caller"
 * (whoever clicks Start first, or the provider) creates the offer; the
 * other side answers. ICE candidates flow over the same broadcast channel.
 */
export function WebRTCConsult({
  bookingId,
  role,
  peerName,
  sessionOpen = true,
}: {
  bookingId: string;
  role: "patient" | "provider";
  peerName: string;
  sessionOpen?: boolean;
}) {
  const localRef = useRef<HTMLVideoElement>(null);
  const remoteRef = useRef<HTMLVideoElement>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<"idle" | "connecting" | "connected" | "ended">("idle");
  const [muted, setMuted] = useState(false);
  const [videoOff, setVideoOff] = useState(false);
  const [remoteJoined, setRemoteJoined] = useState(false);

  useEffect(() => () => teardown(), []);

  async function ensurePeer() {
    if (pcRef.current) return pcRef.current;
    const pc = new RTCPeerConnection({
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun1.l.google.com:19302" },
      ],
    });
    pcRef.current = pc;
    pc.ontrack = (ev) => {
      if (remoteRef.current && ev.streams[0]) {
        remoteRef.current.srcObject = ev.streams[0];
      }
    };
    pc.onicecandidate = (ev) => {
      if (ev.candidate && channelRef.current) {
        channelRef.current.send({
          type: "broadcast",
          event: "signal",
          payload: { from: role, kind: "ice", candidate: ev.candidate.toJSON() },
        });
      }
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === "connected") setStatus("connected");
      if (pc.connectionState === "failed" || pc.connectionState === "disconnected") setStatus("ended");
    };
    return pc;
  }

  async function start() {
    if (!sessionOpen) {
      toast.error("This consultation window has ended.");
      return;
    }
    setStatus("connecting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      localStreamRef.current = stream;
      if (localRef.current) localRef.current.srcObject = stream;
      const pc = await ensurePeer();
      stream.getTracks().forEach((t) => pc.addTrack(t, stream));

      const channel = supabase.channel(`consult:${bookingId}`, {
        config: { broadcast: { self: false }, private: true },
      });
      channelRef.current = channel;

      channel
        .on("broadcast", { event: "signal" }, async ({ payload }: any) => {
          if (payload?.from === role) return;
          if (payload.kind === "offer") {
            await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            channel.send({ type: "broadcast", event: "signal",
              payload: { from: role, kind: "answer", sdp: answer } });
          } else if (payload.kind === "answer") {
            await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
          } else if (payload.kind === "ice") {
            try { await pc.addIceCandidate(payload.candidate); }
            catch (e) { console.warn("ICE add failed", e); }
          } else if (payload.kind === "hello") {
            setRemoteJoined(true);
            // if we are the provider, initiate the offer
            if (role === "provider") {
              const offer = await pc.createOffer();
              await pc.setLocalDescription(offer);
              channel.send({ type: "broadcast", event: "signal",
                payload: { from: role, kind: "offer", sdp: offer } });
            }
          } else if (payload.kind === "bye") {
            setStatus("ended");
          }
        })
        .subscribe(async (s) => {
          if (s === "SUBSCRIBED") {
            channel.send({ type: "broadcast", event: "signal",
              payload: { from: role, kind: "hello" } });
          }
        });
    } catch (e: any) {
      toast.error(e?.message ?? "Unable to access camera/microphone");
      setStatus("idle");
    }
  }

  function teardown() {
    try { channelRef.current?.send({ type: "broadcast", event: "signal",
      payload: { from: role, kind: "bye" } }); } catch { /* noop */ }
    if (channelRef.current) supabase.removeChannel(channelRef.current);
    channelRef.current = null;
    pcRef.current?.getSenders().forEach((s) => s.track?.stop());
    pcRef.current?.close();
    pcRef.current = null;
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    setStatus("ended");
  }

  function toggleMute() {
    const s = localStreamRef.current; if (!s) return;
    s.getAudioTracks().forEach((t) => (t.enabled = muted));
    setMuted((m) => !m);
  }
  function toggleVideo() {
    const s = localStreamRef.current; if (!s) return;
    s.getVideoTracks().forEach((t) => (t.enabled = videoOff));
    setVideoOff((v) => !v);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1 border-accent/40 text-accent">
            <Lock className="h-3 w-3" /> P2P DTLS-SRTP
          </Badge>
          <Badge variant="outline" className="gap-1">
            <Signal className="h-3 w-3" />
            {status === "connected" ? "Live" : status === "connecting" ? "Connecting…" : "Idle"}
          </Badge>
          {remoteJoined && <Badge className="bg-emerald-500/10 text-emerald-600 border border-emerald-500/30">Peer online</Badge>}
        </div>
        {status === "idle" || status === "ended" ? (
          <Button onClick={start} disabled={!sessionOpen}>Start video call</Button>
        ) : (
          <Button variant="destructive" onClick={teardown}><Phone className="h-4 w-4" /> End</Button>
        )}
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <VideoBox label="You" videoRef={localRef} muted mirrored />
        <VideoBox label={peerName} videoRef={remoteRef} />
      </div>
      {(status === "connecting" || status === "connected") && (
        <div className="flex justify-center gap-3">
          <Button variant="outline" size="lg" onClick={toggleMute}>
            {muted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            {muted ? "Unmute" : "Mute"}
          </Button>
          <Button variant="outline" size="lg" onClick={toggleVideo}>
            {videoOff ? <VideoOff className="h-4 w-4" /> : <Video className="h-4 w-4" />}
            {videoOff ? "Camera on" : "Camera off"}
          </Button>
        </div>
      )}
    </div>
  );
}

function VideoBox({
  label, videoRef, muted, mirrored,
}: {
  label: string;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  muted?: boolean;
  mirrored?: boolean;
}) {
  return (
    <div className="relative aspect-video rounded-2xl overflow-hidden bg-primary text-primary-foreground shadow-clinical">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={muted}
        className={`h-full w-full object-cover ${mirrored ? "scale-x-[-1]" : ""}`}
      />
      <div className="absolute top-3 left-3 text-xs px-2 py-1 rounded-md bg-black/50">{label}</div>
    </div>
  );
}