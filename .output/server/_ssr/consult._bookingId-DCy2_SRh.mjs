import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { t as createSsrRpc } from "./createSsrRpc-ibRs72SG.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { $ as Save, $n as Check, Ar as ArrowDown, At as Mic, Fr as Activity, Ft as MessageCircle, Gt as List, Ht as Lock, J as Search, K as Send, L as Signal, U as ShieldAlert, Wt as LoaderCircle, _t as Pencil, bt as Paperclip, c as Video, cn as History, en as Keyboard, jt as MicOff, kn as Download, l as VideoOff, mt as Phone, n as X, qn as ChevronsUpDown, vn as FileText, w as Trash2, wr as ArrowUp, yn as FileDown, yt as PenLine, zn as ClipboardList } from "../_libs/lucide-react.mjs";
import { a as SiteHeader, i as SiteFooter, n as PopoverContent, r as PopoverTrigger, t as Popover } from "./site-header-CPjR2Uvi.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as logMedicalAccess } from "./access-log.functions-D_YWHbtp.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-Bu8jZdbJ.mjs";
import { n as initPaystackTransaction, r as verifyPaystackTransaction } from "./paystack.functions-D-ah5A7l.mjs";
import { t as sendBookingReminder } from "./notifications.functions-CFMXfXwQ.mjs";
import { t as Route } from "./consult._bookingId-DGQKYAsN.mjs";
import { n as downloadErxPdf, t as downloadConsultSummaryPdf } from "./pdf-C-44_IUe.mjs";
import { n as completeOnlineConsultation } from "./hospital-online-consultations.functions-CRKeyyAQ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/consult._bookingId-DCy2_SRh.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var MAX_BYTES = 15 * 1024 * 1024;
/**
* Consultation chat + secure file exchange.
* Messages and files are readable only by the booking's patient, its provider
* and platform admins — enforced by RLS on `consult_messages`,
* `consult_attachments` and the private `consult-files` storage bucket.
*/
function ConsultChat({ bookingId }) {
	const { user, primaryRole } = useAuth();
	const [msgs, setMsgs] = (0, import_react.useState)([]);
	const [files, setFiles] = (0, import_react.useState)([]);
	const [text, setText] = (0, import_react.useState)("");
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const bottomRef = (0, import_react.useRef)(null);
	const fileRef = (0, import_react.useRef)(null);
	async function loadFiles() {
		const { data } = await supabase.from("consult_attachments").select("*").eq("booking_id", bookingId).order("created_at");
		setFiles(data ?? []);
	}
	(0, import_react.useEffect)(() => {
		(async () => {
			const { data } = await supabase.from("consult_messages").select("*").eq("booking_id", bookingId).order("created_at");
			setMsgs(data ?? []);
			await loadFiles();
		})();
		const channel = supabase.channel(`consult-${bookingId}`).on("postgres_changes", {
			event: "INSERT",
			schema: "public",
			table: "consult_messages",
			filter: `booking_id=eq.${bookingId}`
		}, (payload) => setMsgs((m) => [...m, payload.new])).on("postgres_changes", {
			event: "INSERT",
			schema: "public",
			table: "consult_attachments",
			filter: `booking_id=eq.${bookingId}`
		}, () => {
			loadFiles();
		}).subscribe();
		return () => {
			supabase.removeChannel(channel);
		};
	}, [bookingId]);
	(0, import_react.useEffect)(() => {
		bottomRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [msgs.length, files.length]);
	async function send() {
		if (!text.trim() || !user) return;
		const body = text.trim();
		setText("");
		const { error } = await supabase.from("consult_messages").insert({
			booking_id: bookingId,
			sender_user_id: user.id,
			sender_role: primaryRole ?? "patient",
			body
		});
		if (error) toast.error(error.message);
	}
	async function upload(file) {
		if (!user) return;
		if (file.size > MAX_BYTES) {
			toast.error("File must be 15MB or smaller");
			return;
		}
		setUploading(true);
		try {
			const safe = file.name.replace(/[^\w.\-]+/g, "_");
			const path = `${bookingId}/${crypto.randomUUID()}-${safe}`;
			const { error: upErr } = await supabase.storage.from("consult-files").upload(path, file, {
				contentType: file.type || "application/octet-stream",
				upsert: false
			});
			if (upErr) throw new Error(upErr.message);
			const { error } = await supabase.from("consult_attachments").insert({
				booking_id: bookingId,
				uploader_user_id: user.id,
				uploader_role: primaryRole ?? "patient",
				file_path: path,
				file_name: file.name,
				content_type: file.type || null,
				size_bytes: file.size
			});
			if (error) throw new Error(error.message);
			toast.success("File shared securely");
			loadFiles();
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Upload failed");
		} finally {
			setUploading(false);
			if (fileRef.current) fileRef.current.value = "";
		}
	}
	async function open(att) {
		const { data, error } = await supabase.storage.from("consult-files").createSignedUrl(att.file_path, 120);
		if (error || !data) {
			toast.error("Could not open file");
			return;
		}
		window.open(data.signedUrl, "_blank", "noopener,noreferrer");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-card border border-border rounded-2xl shadow-soft flex flex-col h-96",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-3 border-b border-border font-semibold text-primary flex items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "h-4 w-4" }),
					" Encrypted chat",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "ml-auto inline-flex items-center gap-1 text-[10px] uppercase tracking-widest text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-3 w-3" }), " Patient · doctor only"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 overflow-y-auto p-3 space-y-2",
				children: [
					msgs.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `max-w-[80%] rounded-lg px-3 py-2 text-sm ${m.sender_user_id === user?.id ? "ml-auto bg-primary text-primary-foreground" : "bg-secondary"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[10px] uppercase opacity-70",
							children: m.sender_role
						}), m.body]
					}, m.id)),
					files.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => open(f),
						className: `max-w-[80%] w-fit text-left rounded-lg px-3 py-2 text-sm border border-border flex items-center gap-2 hover:bg-accent/10 transition-colors ${f.uploader_user_id === user?.id ? "ml-auto bg-primary/10" : "bg-secondary"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-4 w-4 shrink-0 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "truncate",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block truncate font-medium",
								children: f.file_name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[10px] uppercase opacity-70",
								children: [
									f.uploader_role,
									" · ",
									f.size_bytes ? `${Math.round(f.size_bytes / 1024)} KB` : "file"
								]
							})]
						})]
					}, f.id)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: bottomRef })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-2 border-t border-border flex gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: fileRef,
						type: "file",
						className: "hidden",
						onChange: (e) => {
							const f = e.target.files?.[0];
							if (f) upload(f);
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "icon",
						variant: "outline",
						disabled: uploading,
						onClick: () => fileRef.current?.click(),
						"aria-label": "Attach a file",
						children: uploading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Paperclip, { className: "h-4 w-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: text,
						onChange: (e) => setText(e.target.value),
						placeholder: "Type a message…",
						onKeyDown: (e) => e.key === "Enter" && (e.preventDefault(), send())
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "icon",
						onClick: send,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" })
					})
				]
			})
		]
	});
}
/**
* Peer-to-peer WebRTC consult tile with Supabase Realtime signalling.
* Both participants join a channel keyed on booking_id. The "caller"
* (whoever clicks Start first, or the provider) creates the offer; the
* other side answers. ICE candidates flow over the same broadcast channel.
*/
function WebRTCConsult({ bookingId, role, peerName, sessionOpen = true }) {
	const localRef = (0, import_react.useRef)(null);
	const remoteRef = (0, import_react.useRef)(null);
	const pcRef = (0, import_react.useRef)(null);
	const channelRef = (0, import_react.useRef)(null);
	const localStreamRef = (0, import_react.useRef)(null);
	const [status, setStatus] = (0, import_react.useState)("idle");
	const [muted, setMuted] = (0, import_react.useState)(false);
	const [videoOff, setVideoOff] = (0, import_react.useState)(false);
	const [remoteJoined, setRemoteJoined] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => () => teardown(), []);
	async function ensurePeer() {
		if (pcRef.current) return pcRef.current;
		const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:stun1.l.google.com:19302" }] });
		pcRef.current = pc;
		pc.ontrack = (ev) => {
			if (remoteRef.current && ev.streams[0]) remoteRef.current.srcObject = ev.streams[0];
		};
		pc.onicecandidate = (ev) => {
			if (ev.candidate && channelRef.current) channelRef.current.send({
				type: "broadcast",
				event: "signal",
				payload: {
					from: role,
					kind: "ice",
					candidate: ev.candidate.toJSON()
				}
			});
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
			const stream = await navigator.mediaDevices.getUserMedia({
				video: true,
				audio: true
			});
			localStreamRef.current = stream;
			if (localRef.current) localRef.current.srcObject = stream;
			const pc = await ensurePeer();
			stream.getTracks().forEach((t) => pc.addTrack(t, stream));
			const channel = supabase.channel(`consult:${bookingId}`, { config: {
				broadcast: { self: false },
				private: true
			} });
			channelRef.current = channel;
			channel.on("broadcast", { event: "signal" }, async ({ payload }) => {
				if (payload?.from === role) return;
				if (payload.kind === "offer") {
					await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
					const answer = await pc.createAnswer();
					await pc.setLocalDescription(answer);
					channel.send({
						type: "broadcast",
						event: "signal",
						payload: {
							from: role,
							kind: "answer",
							sdp: answer
						}
					});
				} else if (payload.kind === "answer") await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
				else if (payload.kind === "ice") try {
					await pc.addIceCandidate(payload.candidate);
				} catch (e) {
					console.warn("ICE add failed", e);
				}
				else if (payload.kind === "hello") {
					setRemoteJoined(true);
					if (role === "provider") {
						const offer = await pc.createOffer();
						await pc.setLocalDescription(offer);
						channel.send({
							type: "broadcast",
							event: "signal",
							payload: {
								from: role,
								kind: "offer",
								sdp: offer
							}
						});
					}
				} else if (payload.kind === "bye") setStatus("ended");
			}).subscribe(async (s) => {
				if (s === "SUBSCRIBED") channel.send({
					type: "broadcast",
					event: "signal",
					payload: {
						from: role,
						kind: "hello"
					}
				});
			});
		} catch (e) {
			toast.error(e?.message ?? "Unable to access camera/microphone");
			setStatus("idle");
		}
	}
	function teardown() {
		try {
			channelRef.current?.send({
				type: "broadcast",
				event: "signal",
				payload: {
					from: role,
					kind: "bye"
				}
			});
		} catch {}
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
		const s = localStreamRef.current;
		if (!s) return;
		s.getAudioTracks().forEach((t) => t.enabled = muted);
		setMuted((m) => !m);
	}
	function toggleVideo() {
		const s = localStreamRef.current;
		if (!s) return;
		s.getVideoTracks().forEach((t) => t.enabled = videoOff);
		setVideoOff((v) => !v);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
							variant: "outline",
							className: "gap-1 border-accent/40 text-accent",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-3 w-3" }), " P2P DTLS-SRTP"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
							variant: "outline",
							className: "gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Signal, { className: "h-3 w-3" }), status === "connected" ? "Live" : status === "connecting" ? "Connecting…" : "Idle"]
						}),
						remoteJoined && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							className: "bg-blue-600/10 text-blue-600 border border-blue-600/30",
							children: "Peer online"
						})
					]
				}), status === "idle" || status === "ended" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: start,
					disabled: !sessionOpen,
					children: "Start video call"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "destructive",
					onClick: teardown,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "h-4 w-4" }), " End"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid md:grid-cols-2 gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VideoBox, {
					label: "You",
					videoRef: localRef,
					muted: true,
					mirrored: true
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VideoBox, {
					label: peerName,
					videoRef: remoteRef
				})]
			}),
			(status === "connecting" || status === "connected") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					size: "lg",
					onClick: toggleMute,
					children: [muted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MicOff, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "h-4 w-4" }), muted ? "Unmute" : "Mute"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					size: "lg",
					onClick: toggleVideo,
					children: [videoOff ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VideoOff, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "h-4 w-4" }), videoOff ? "Camera on" : "Camera off"]
				})]
			})
		]
	});
}
function VideoBox({ label, videoRef, muted, mirrored }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative aspect-video rounded-2xl overflow-hidden bg-primary text-primary-foreground shadow-clinical",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
			ref: videoRef,
			autoPlay: true,
			playsInline: true,
			muted,
			className: `h-full w-full object-cover ${mirrored ? "scale-x-[-1]" : ""}`
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "absolute top-3 left-3 text-xs px-2 py-1 rounded-md bg-black/50",
			children: label
		})]
	});
}
function escapeLike(term) {
	return term.replace(/[%,_]/gu, " ").trim();
}
function useDebounced(value, delay = 200) {
	const [debounced, setDebounced] = (0, import_react.useState)(value);
	(0, import_react.useEffect)(() => {
		const t = setTimeout(() => setDebounced(value), delay);
		return () => clearTimeout(t);
	}, [value, delay]);
	return debounced;
}
function ClinicalCombobox({ value, onSelect, placeholder, emptyLabel, disabled, fetcher }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [term, setTerm] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [options, setOptions] = (0, import_react.useState)([]);
	const debounced = useDebounced(term);
	const reqId = (0, import_react.useRef)(0);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		const current = ++reqId.current;
		setLoading(true);
		fetcher(escapeLike(debounced)).then((rows) => {
			if (reqId.current === current) setOptions(rows);
		}).catch(() => {
			if (reqId.current === current) setOptions([]);
		}).finally(() => {
			if (reqId.current === current) setLoading(false);
		});
	}, [debounced, open]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Popover, {
		open,
		onOpenChange: setOpen,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverTrigger, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "button",
				variant: "outline",
				disabled,
				className: "w-full justify-between font-normal",
				"aria-expanded": open,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: cn("truncate", !value && "text-muted-foreground"),
					children: value || placeholder
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronsUpDown, { className: "h-4 w-4 shrink-0 opacity-50" })]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PopoverContent, {
			align: "start",
			className: "w-[min(30rem,90vw)] p-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 border-b border-border px-3 py-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4 text-muted-foreground shrink-0" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						autoFocus: true,
						value: term,
						onChange: (e) => setTerm(e.target.value),
						placeholder,
						className: "h-8 border-0 px-0 shadow-none focus-visible:ring-0"
					}),
					loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin text-muted-foreground" })
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-h-72 overflow-y-auto py-1",
				children: [options.length === 0 && !loading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-3 py-6 text-center text-sm text-muted-foreground",
					children: emptyLabel
				}), options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						onSelect(o);
						setOpen(false);
					},
					className: "flex w-full items-start gap-2 px-3 py-2 text-left hover:bg-accent/10",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: cn("mt-0.5 h-4 w-4 shrink-0", value === o.primary ? "opacity-100 text-accent" : "opacity-0") }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block truncate text-sm font-medium",
								children: o.primary
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block truncate text-xs text-muted-foreground",
								children: o.secondary
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "outline",
							className: "shrink-0 text-[10px]",
							children: o.tag
						})
					]
				}, o.id))]
			})]
		})]
	});
}
function DiagnosisSearch({ value, onSelect, disabled }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClinicalCombobox, {
		value,
		disabled,
		placeholder: "Search diagnosis or ICD-10 code…",
		emptyLabel: "No matching diagnosis",
		fetcher: (0, import_react.useMemo)(() => async (term) => {
			let q = supabase.from("diagnoses").select("id, code, title, category").order("title").limit(40);
			if (term) q = q.or(`title.ilike.%${term}%,code.ilike.%${term}%`);
			const { data } = await q;
			return (data ?? []).map((d) => ({
				id: d.id,
				primary: d.title,
				secondary: `ICD-10 ${d.code}`,
				tag: d.category
			}));
		}, []),
		onSelect: (o) => onSelect({
			code: o.secondary.replace("ICD-10 ", ""),
			title: o.primary,
			category: o.tag
		})
	});
}
function MedicationSearch({ value, onSelect, disabled }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClinicalCombobox, {
		value,
		disabled,
		placeholder: "Search medication…",
		emptyLabel: "No matching medication",
		fetcher: (0, import_react.useMemo)(() => async (term) => {
			let q = supabase.from("medications").select("id, drug_name, generic_name, form, category").order("drug_name").limit(40);
			if (term) q = q.or(`drug_name.ilike.%${term}%,generic_name.ilike.%${term}%`);
			const { data } = await q;
			return (data ?? []).map((m) => ({
				id: m.id,
				primary: m.drug_name,
				secondary: `${m.generic_name} · ${m.form}`,
				tag: m.category
			}));
		}, []),
		onSelect: (o) => {
			const [generic, form] = o.secondary.split(" · ");
			onSelect({
				drugName: o.primary,
				genericName: generic ?? o.primary,
				form: form ?? "",
				category: o.tag
			});
		}
	});
}
var DOSE_UNITS = [
	"mg",
	"g",
	"mcg",
	"ml",
	"IU",
	"drops",
	"puffs",
	"tablet(s)",
	"capsule(s)",
	"sachet(s)",
	"spoonful(s)",
	"application(s)"
];
var FREQUENCIES = [
	"Once daily (OD)",
	"Twice daily (BID)",
	"Three times daily (TID)",
	"Four times daily (QID)",
	"Every 4 hours",
	"Every 6 hours",
	"Every 8 hours",
	"Every 12 hours",
	"At night (NOCTE)",
	"In the morning (MANE)",
	"As needed (PRN)",
	"Stat (single dose)",
	"Weekly",
	"Alternate days"
];
var DURATIONS = [
	"3 days",
	"5 days",
	"7 days",
	"10 days",
	"14 days",
	"1 week",
	"2 weeks",
	"3 weeks",
	"1 month",
	"2 months",
	"3 months",
	"6 months",
	"Ongoing",
	"Single dose"
];
/** Common dose amounts shown in the prescription dose picker (labelled with the selected unit). */
var DOSE_AMOUNTS = [
	"0.5",
	"1",
	"1.25",
	"2",
	"2.5",
	"5",
	"10",
	"12.5",
	"15",
	"20",
	"25",
	"30",
	"40",
	"50",
	"75",
	"100",
	"150",
	"200",
	"250",
	"300",
	"400",
	"500",
	"600",
	"750",
	"800",
	"850",
	"1000",
	"1500",
	"2000"
];
var EMPTY = {
	presenting_complaint: "",
	examination_findings: "",
	assessment: "",
	plan: "",
	follow_up: "",
	finalized_at: null
};
function ConsultNotes({ bookingId, isProvider, providerUserId, patientUserId, patientName, providerName, scheduledAt }) {
	const [note, setNote] = (0, import_react.useState)(EMPTY);
	const [saving, setSaving] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		(async () => {
			const { data } = await supabase.from("consultation_notes").select("*").eq("booking_id", bookingId).maybeSingle();
			if (data) setNote({
				...EMPTY,
				...data
			});
		})();
	}, [bookingId]);
	async function save(finalize) {
		if (!isProvider || !providerUserId) return;
		setSaving(true);
		const payload = {
			booking_id: bookingId,
			provider_user_id: providerUserId,
			patient_user_id: patientUserId,
			presenting_complaint: note.presenting_complaint || null,
			examination_findings: note.examination_findings || null,
			assessment: note.assessment || null,
			plan: note.plan || null,
			follow_up: note.follow_up || null,
			finalized_at: finalize ? (/* @__PURE__ */ new Date()).toISOString() : null
		};
		const { data, error } = note.id ? await supabase.from("consultation_notes").update(payload).eq("id", note.id).select("*").maybeSingle() : await supabase.from("consultation_notes").insert(payload).select("*").maybeSingle();
		setSaving(false);
		if (error) {
			toast.error(error.message);
			return;
		}
		if (data) setNote({
			...EMPTY,
			...data
		});
		toast.success(finalize ? "Consultation note finalized" : "Draft saved");
	}
	const locked = Boolean(note.finalized_at);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-card rounded-2xl border border-border shadow-soft p-6 space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-semibold text-primary flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "h-5 w-5 text-accent" }), " Consultation Notes"]
				}), locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
					variant: "outline",
					className: "gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-3 w-3" }), " Finalized"]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					variant: "outline",
					children: "Draft"
				})]
			}),
			[
				"presenting_complaint",
				"examination_findings",
				"assessment",
				"plan",
				"follow_up"
			].map((field) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "text-sm text-muted-foreground capitalize",
					children: field.replace(/_/gu, " ")
				}),
				field === "assessment" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-2 space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs text-muted-foreground",
						children: "Diagnosis (ICD-10 lookup)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiagnosisSearch, {
						value: "",
						disabled: !isProvider || locked,
						onSelect: (d) => setNote((n) => ({
							...n,
							assessment: `${n.assessment ? `${n.assessment.replace(/\s*$/u, "")}\n` : ""}${d.title} (ICD-10 ${d.code})`
						}))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					rows: field === "presenting_complaint" ? 2 : 3,
					value: note[field],
					disabled: !isProvider || locked,
					onChange: (e) => setNote({
						...note,
						[field]: e.target.value
					})
				})
			] }, field)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-3",
				children: [isProvider && !locked && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => save(false),
					disabled: saving,
					children: "Save draft"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: () => save(true),
					disabled: saving,
					children: "Finalize note"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					onClick: () => downloadConsultSummaryPdf(patientName, {
						bookingId,
						providerName,
						scheduledAt: scheduledAt ?? null,
						finalizedAt: note.finalized_at,
						presentingComplaint: note.presenting_complaint,
						examinationFindings: note.examination_findings,
						assessment: note.assessment,
						plan: note.plan,
						followUp: note.follow_up
					}),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-4 w-4" }), " Download summary (PDF)"]
				})]
			})
		]
	});
}
var CUSTOM = "__custom__";
/** Dropdown of preset values that also allows free-typing a custom value. */
function SelectOrCustom({ items, value, onChange, placeholder, ariaLabel, inputMode = "text", className }) {
	const presetValues = items.map((i) => i.value);
	const [override, setOverride] = (0, import_react.useState)(null);
	if (override ?? (Boolean(value) && !presetValues.includes(value))) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `flex min-w-0 gap-1 ${className ?? ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
			"aria-label": `${ariaLabel} (custom)`,
			inputMode,
			value,
			placeholder: "Custom value",
			className: "min-w-0 flex-1",
			onChange: (e) => onChange(e.target.value)
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			type: "button",
			variant: "ghost",
			size: "sm",
			className: "shrink-0 px-2",
			"aria-label": `Choose ${ariaLabel} from the list instead`,
			onClick: () => {
				setOverride(false);
				if (!presetValues.includes(value)) onChange("");
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, { className: "h-4 w-4" })
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `flex min-w-0 gap-1 ${className ?? ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
			value: presetValues.includes(value) ? value : "",
			onValueChange: (v) => {
				if (v === CUSTOM) {
					setOverride(true);
					onChange("");
					return;
				}
				setOverride(null);
				onChange(v);
			},
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
				"aria-label": ariaLabel,
				className: "min-w-0 flex-1",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [items.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
				value: i.value,
				children: i.label
			}, i.value)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
				value: CUSTOM,
				children: "Custom…"
			})] })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			type: "button",
			variant: "ghost",
			size: "sm",
			className: "shrink-0 px-2",
			"aria-label": `Type a custom ${ariaLabel}`,
			onClick: () => setOverride(true),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Keyboard, { className: "h-4 w-4" })
		})]
	});
}
var CONTROLLED_TERMS = [
	"tramadol",
	"codeine",
	"diazepam",
	"fentanyl",
	"morphine",
	"pentazocine",
	"oxycodone",
	"pethidine",
	"alprazolam",
	"methadone"
];
/** Realistic upper bounds per unit — blocks fat-finger overdoses at entry time. */
var DOSE_MAX_BY_UNIT = {
	mg: 5e3,
	g: 20,
	mcg: 1e4,
	ml: 500,
	IU: 1e5,
	drops: 20,
	puffs: 10,
	"tablet(s)": 10,
	"capsule(s)": 10,
	"sachet(s)": 6,
	"spoonful(s)": 6,
	"application(s)": 6
};
var rxLineSchema = objectType({
	drug: stringType().trim().min(2, "Select a medication from the search list"),
	generic: stringType().trim().default(""),
	form: stringType().trim().default(""),
	doseValue: stringType().trim().min(1, "Dose amount is required").refine((v) => /^\d+(\.\d{1,3})?$/u.test(v), "Dose must be a number (up to 3 decimals)"),
	doseUnit: stringType().refine((v) => DOSE_UNITS.includes(v), "Choose a valid dose unit"),
	frequency: stringType().refine((v) => FREQUENCIES.includes(v), "Frequency is required"),
	duration: stringType().refine((v) => DURATIONS.includes(v), "Duration is required"),
	notes: stringType().trim().max(240, "Directions must be under 240 characters").default("")
}).superRefine((line, ctx) => {
	const n = Number(line.doseValue);
	if (!Number.isFinite(n) || n <= 0) {
		ctx.addIssue({
			code: "custom",
			path: ["doseValue"],
			message: "Dose must be greater than zero"
		});
		return;
	}
	const max = DOSE_MAX_BY_UNIT[line.doseUnit] ?? 1e3;
	if (n > max) ctx.addIssue({
		code: "custom",
		path: ["doseValue"],
		message: `Dose above the safe limit of ${max} ${line.doseUnit}`
	});
	if ([
		"tablet(s)",
		"capsule(s)",
		"sachet(s)",
		"puffs",
		"drops",
		"application(s)"
	].includes(line.doseUnit) && !Number.isInteger(n)) ctx.addIssue({
		code: "custom",
		path: ["doseValue"],
		message: `${line.doseUnit} must be a whole number`
	});
	if (line.frequency === "Stat (single dose)" && line.duration !== "Single dose") ctx.addIssue({
		code: "custom",
		path: ["duration"],
		message: "A stat dose must use the 'Single dose' duration"
	});
	if (line.duration === "Single dose" && line.frequency !== "Stat (single dose)" && line.frequency !== "As needed (PRN)") ctx.addIssue({
		code: "custom",
		path: ["frequency"],
		message: "Single-dose courses must be stat or PRN"
	});
});
var EMPTY_RX_LINE = {
	drug: "",
	generic: "",
	form: "",
	doseValue: "",
	doseUnit: "mg",
	frequency: "",
	duration: "",
	notes: ""
};
function validateRxLine(line) {
	const parsed = rxLineSchema.safeParse(line);
	if (parsed.success) return {};
	const errors = {};
	for (const issue of parsed.error.issues) {
		const key = String(issue.path[0] ?? "form");
		if (!errors[key]) errors[key] = issue.message;
	}
	return errors;
}
function isControlled(line) {
	const haystack = `${line.drug} ${line.generic}`.toLowerCase();
	return CONTROLLED_TERMS.some((term) => haystack.includes(term));
}
function doseText(line) {
	return [line.doseValue, line.doseUnit].filter(Boolean).join(" ");
}
function formatRxLine(line) {
	return [
		line.drug,
		doseText(line),
		line.frequency,
		line.duration
	].filter(Boolean).join(" — ");
}
function medicationLabel(line) {
	return line.form ? `${line.drug} (${line.form})` : line.drug;
}
function moveItem(items, from, to) {
	if (to < 0 || to >= items.length || from === to) return items;
	const next = items.slice();
	const [moved] = next.splice(from, 1);
	next.splice(to, 0, moved);
	return next;
}
function ErxPad({ bookingId, booking, patient, provider, currentUserId, isProvider }) {
	const [notes, setNotes] = (0, import_react.useState)("");
	const [lines, setLines] = (0, import_react.useState)([]);
	const [draft, setDraft] = (0, import_react.useState)(EMPTY_RX_LINE);
	const [errors, setErrors] = (0, import_react.useState)({});
	const [editingIndex, setEditingIndex] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [history, setHistory] = (0, import_react.useState)([]);
	const loadHistory = (0, import_react.useCallback)(async () => {
		const { data } = await supabase.from("prescriptions").select("id, rx_version, line_order, medication, dosage, frequency, duration, instructions, status, superseded_at, created_at").eq("booking_id", bookingId).order("rx_version", { ascending: false }).order("line_order", { ascending: true });
		setHistory(data ?? []);
	}, [bookingId]);
	(0, import_react.useEffect)(() => {
		loadHistory();
	}, [loadHistory]);
	function resetDraft() {
		setDraft(EMPTY_RX_LINE);
		setErrors({});
		setEditingIndex(null);
	}
	function commitDraft() {
		const found = validateRxLine(draft);
		if (Object.keys(found).length) {
			setErrors(found);
			toast.error("Fix the highlighted fields before adding this medicine");
			return;
		}
		if (isControlled(draft)) {
			toast.error("Regulation violation: controlled narcotics cannot be prescribed via telemedicine. Refer the patient for an in-person review.", { duration: 7e3 });
			return;
		}
		if (lines.some((l, i) => i !== editingIndex && l.drug.toLowerCase() === draft.drug.toLowerCase())) {
			toast.error(`${draft.drug} is already on this prescription`);
			return;
		}
		setLines((prev) => editingIndex === null ? [...prev, draft] : prev.map((l, i) => i === editingIndex ? draft : l));
		toast.success(editingIndex === null ? "Medicine added" : "Medicine updated");
		resetDraft();
	}
	const nextVersion = (history[0]?.rx_version ?? 0) + 1;
	async function saveErx() {
		if (!currentUserId || !booking || !lines.length) return;
		setSaving(true);
		try {
			const version = nextVersion;
			const rows = lines.map((l, i) => ({
				booking_id: bookingId,
				patient_id: booking.patient_id,
				provider_id: booking.provider_id,
				patient_user_id: patient?.user_id ?? null,
				provider_user_id: currentUserId,
				rx_group_id: bookingId,
				rx_version: version,
				line_order: i + 1,
				medication: medicationLabel(l),
				dosage: doseText(l),
				frequency: l.frequency,
				duration: l.duration,
				instructions: [l.notes, notes].filter(Boolean).join(" · ") || null,
				is_controlled: false,
				status: "active"
			}));
			const { error } = await supabase.from("prescriptions").insert(rows);
			if (error) throw new Error(error.message);
			if (version > 1) await supabase.from("prescriptions").update({
				status: "superseded",
				superseded_at: (/* @__PURE__ */ new Date()).toISOString()
			}).eq("booking_id", bookingId).lt("rx_version", version).is("superseded_at", null);
			toast.success(`Prescription v${version} signed and saved to the patient record`);
			setLines([]);
			resetDraft();
			await loadHistory();
		} catch (e) {
			toast.error(e?.message ?? "Could not save the prescription");
		} finally {
			setSaving(false);
		}
	}
	const versions = Array.from(new Set(history.map((h) => h.rx_version))).sort((a, b) => b - a);
	function printVersion(version) {
		const rows = history.filter((h) => h.rx_version === version);
		if (!rows.length) return;
		downloadErxPdf({
			bookingId,
			version,
			issuedAt: rows[0].created_at,
			patientName: patient?.full_name ?? "Patient",
			patientNumber: patient?.profile_number ?? null,
			providerName: provider?.full_name ?? "Provider",
			providerFolio: provider?.mdcn_folio ?? provider?.medical_director_mdcn ?? null,
			clinicalNotes: rows[0].instructions ?? null,
			superseded: rows.every((r) => r.superseded_at),
			lines: rows.map((r) => ({
				medication: r.medication,
				dosage: r.dosage,
				frequency: r.frequency,
				duration: r.duration,
				instructions: r.instructions
			}))
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-card rounded-2xl border border-border shadow-soft p-6 space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-3 flex-wrap",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-semibold text-primary flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "h-5 w-5 text-accent" }), " E-Prescription Pad"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					className: "bg-accent/10 text-accent border border-accent/30",
					children: isProvider ? `Next version: v${nextVersion}` : "Read-only"
				})]
			}),
			isProvider && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "text-sm text-muted-foreground",
					children: "Clinical notes (attached to every line)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					rows: 3,
					value: notes,
					onChange: (e) => setNotes(e.target.value),
					placeholder: "Presenting complaint, examination findings, plan..."
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-3 rounded-xl border border-border bg-secondary/40 p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs font-semibold uppercase tracking-wide text-muted-foreground",
								children: editingIndex === null ? "Add medicine" : `Editing medicine #${editingIndex + 1}`
							}), editingIndex !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								size: "sm",
								variant: "ghost",
								onClick: resetDraft,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3 w-3" }), " Cancel edit"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-muted-foreground mb-1",
								children: "Drug name"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MedicationSearch, {
								value: draft.drug,
								onSelect: (m) => {
									setDraft((d) => ({
										...d,
										drug: m.drugName,
										generic: m.genericName,
										form: m.form
									}));
									setErrors((e) => ({
										...e,
										drug: ""
									}));
								}
							}),
							draft.generic && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-1 text-[11px] text-muted-foreground",
								children: [
									draft.generic,
									" · ",
									draft.form
								]
							}),
							errors.drug && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, { message: errors.drug })
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 sm:grid-cols-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs text-muted-foreground mb-1",
										children: "Dose"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectOrCustom, {
											ariaLabel: "Dose amount",
											inputMode: "decimal",
											placeholder: "e.g. 500",
											className: "flex-1",
											value: draft.doseValue,
											onChange: (v) => setDraft((d) => ({
												...d,
												doseValue: v.replace(/[^\d.]/g, "")
											})),
											items: DOSE_AMOUNTS.map((a) => ({
												value: a,
												label: `${a} ${draft.doseUnit}`
											}))
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
											value: draft.doseUnit,
											onValueChange: (v) => setDraft((d) => ({
												...d,
												doseUnit: v
											})),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
												className: "w-36",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Unit" })
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: DOSE_UNITS.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: u,
												children: u
											}, u)) })]
										})]
									}),
									(errors.doseValue || errors.doseUnit) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, { message: errors.doseValue || errors.doseUnit })
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs text-muted-foreground mb-1",
										children: "Frequency"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
										value: draft.frequency,
										onValueChange: (v) => setDraft((d) => ({
											...d,
											frequency: v
										})),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select frequency" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: FREQUENCIES.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: f,
											children: f
										}, f)) })]
									}),
									errors.frequency && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, { message: errors.frequency })
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs text-muted-foreground mb-1",
										children: "Period / duration"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
										value: draft.duration,
										onValueChange: (v) => setDraft((d) => ({
											...d,
											duration: v
										})),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select duration" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: DURATIONS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: p,
											children: p
										}, p)) })]
									}),
									errors.duration && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, { message: errors.duration })
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs text-muted-foreground mb-1",
										children: "Directions (optional)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: draft.notes,
										onChange: (e) => setDraft((d) => ({
											...d,
											notes: e.target.value
										})),
										placeholder: "e.g. after meals"
									}),
									errors.notes && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, { message: errors.notes })
								] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							onClick: commitDraft,
							children: editingIndex === null ? "Add to prescription" : "Save changes"
						}) })
					]
				}),
				lines.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "space-y-2",
					children: lines.map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-xl border border-border bg-secondary/50 px-3 py-2 flex items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-sm font-medium",
								children: [
									i + 1,
									". ",
									formatRxLine(l)
								]
							}), l.notes && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs text-muted-foreground",
								children: l.notes
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1 shrink-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "icon",
									variant: "ghost",
									"aria-label": "Move up",
									disabled: i === 0,
									onClick: () => setLines((p) => moveItem(p, i, i - 1)),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { className: "h-4 w-4" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "icon",
									variant: "ghost",
									"aria-label": "Move down",
									disabled: i === lines.length - 1,
									onClick: () => setLines((p) => moveItem(p, i, i + 1)),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { className: "h-4 w-4" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "icon",
									variant: "ghost",
									"aria-label": "Edit",
									onClick: () => {
										setDraft(l);
										setEditingIndex(i);
										setErrors({});
									},
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-4 w-4" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "icon",
									variant: "ghost",
									"aria-label": "Remove",
									onClick: () => {
										setLines((p) => p.filter((_, j) => j !== i));
										if (editingIndex === i) resetDraft();
									},
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4 text-destructive" })
								})
							]
						})]
					}, `${l.drug}-${i}`))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-2 p-3 rounded-lg bg-destructive/5 border border-destructive/20 text-xs text-destructive",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "h-4 w-4 shrink-0 mt-0.5" }),
						"Controlled narcotics (",
						CONTROLLED_TERMS.slice(0, 5).join(", "),
						", …) cannot be prescribed via this platform under MDCN Telemedicine Guidelines."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: saveErx,
					disabled: saving || lines.length === 0,
					className: "shadow-clinical",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "h-4 w-4" }),
						" ",
						saving ? "Saving…" : `Sign & issue prescription v${nextVersion}`
					]
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3 border-t border-border pt-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-sm font-semibold text-primary flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "h-4 w-4 text-accent" }), " Saved prescriptions for this consultation"]
					}),
					versions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "No prescription has been issued for this consultation yet."
					}) : versions.map((v) => {
						const rows = history.filter((h) => h.rx_version === v);
						const superseded = rows.every((r) => r.superseded_at);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-border p-4 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-3 flex-wrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
											variant: superseded ? "outline" : "default",
											children: ["Version ", v]
										}),
										superseded ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs text-muted-foreground",
											children: ["Superseded ", new Date(rows[0].superseded_at).toLocaleString()]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-accent",
											children: "Current"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs text-muted-foreground",
											children: ["· Issued ", new Date(rows[0].created_at).toLocaleString()]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "outline",
									onClick: () => printVersion(v),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileDown, { className: "h-4 w-4" }), " Print / PDF"]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
								className: "text-sm space-y-1 list-decimal list-inside",
								children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									r.medication,
									" — ",
									r.dosage,
									" · ",
									r.frequency,
									" · ",
									r.duration,
									r.instructions ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-muted-foreground",
										children: [" · ", r.instructions]
									}) : null
								] }, r.id))
							})]
						}, v);
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-muted-foreground",
						children: "Every issue and revision is written to the append-only clinical audit trail with the prescriber, timestamp and before/after values."
					})
				]
			})
		]
	});
}
function FieldError({ message }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-1 text-xs text-destructive",
		children: message
	});
}
var getConsultSessionState = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({ bookingId: stringType().uuid() }).parse(data)).handler(createSsrRpc("1b29e75cc13fc9f218325d42ce1e0a2995a9099c5718768637c0d2117ab4acbe"));
var fields = [
	{
		key: "systolic_bp",
		label: "Systolic BP",
		unit: "mmHg",
		min: 40,
		max: 300
	},
	{
		key: "diastolic_bp",
		label: "Diastolic BP",
		unit: "mmHg",
		min: 20,
		max: 200
	},
	{
		key: "pulse_bpm",
		label: "Pulse",
		unit: "bpm",
		min: 20,
		max: 250
	},
	{
		key: "respiratory_rate",
		label: "Respiratory rate",
		unit: "breaths/min",
		min: 5,
		max: 80
	},
	{
		key: "temperature_c",
		label: "Temperature",
		unit: "°C",
		min: 25,
		max: 45,
		step: .1
	},
	{
		key: "spo2_percent",
		label: "Oxygen saturation",
		unit: "%",
		min: 40,
		max: 100
	},
	{
		key: "blood_glucose_mmol",
		label: "Blood glucose",
		unit: "mmol/L",
		min: 0,
		max: 50,
		step: .1
	},
	{
		key: "pain_score",
		label: "Pain score",
		unit: "/10",
		min: 0,
		max: 10
	},
	{
		key: "height_cm",
		label: "Height",
		unit: "cm",
		min: 20,
		max: 260,
		step: .1
	},
	{
		key: "weight_kg",
		label: "Weight",
		unit: "kg",
		min: 1,
		max: 500,
		step: .1
	},
	{
		key: "muac_cm",
		label: "MUAC",
		unit: "cm",
		min: 1,
		max: 100,
		step: .1
	},
	{
		key: "head_circumference_cm",
		label: "Head circumference",
		unit: "cm",
		min: 10,
		max: 100,
		step: .1
	},
	{
		key: "blood_group",
		label: "Blood group"
	},
	{
		key: "urinalysis",
		label: "Urinalysis",
		multiline: true
	},
	{
		key: "allergies",
		label: "Allergies",
		multiline: true
	},
	{
		key: "current_medications",
		label: "Current medications",
		multiline: true
	},
	{
		key: "notes",
		label: "Clinical notes",
		multiline: true
	}
];
var emptyForm = Object.fromEntries(fields.map((field) => [field.key, ""]));
function BookingVitals({ bookingId, patientId, hasAssignedNurse }) {
	const { user, hasRole } = useAuth();
	const canEdit = hasRole("doctor") || hasRole("nurse") || hasRole("platform_admin");
	const [vitals, setVitals] = (0, import_react.useState)(null);
	const [form, setForm] = (0, import_react.useState)(emptyForm);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [saving, setSaving] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		supabase.from("booking_vitals").select("*").eq("booking_id", bookingId).maybeSingle().then(({ data, error }) => {
			if (cancelled) return;
			if (error) toast.error("Vitals could not be loaded.");
			const row = data;
			setVitals(row);
			if (row) setForm(Object.fromEntries(fields.map((field) => [field.key, row[field.key] == null ? "" : String(row[field.key])])));
			setLoading(false);
		});
		return () => {
			cancelled = true;
		};
	}, [bookingId]);
	const hasValues = (0, import_react.useMemo)(() => fields.some((field) => form[field.key].trim() !== ""), [form]);
	async function save() {
		if (!user || !canEdit || !hasValues) return;
		setSaving(true);
		const payload = {
			...Object.fromEntries(fields.map((field) => {
				const value = form[field.key].trim();
				return [field.key, value === "" ? null : field.unit ? Number(value) : value];
			})),
			booking_id: bookingId,
			patient_id: patientId,
			recorded_by: user.id,
			recorder_role: hasRole("nurse") ? "nurse" : hasRole("doctor") ? "doctor" : "platform_admin",
			recorded_at: (/* @__PURE__ */ new Date()).toISOString()
		};
		const { data, error } = await supabase.from("booking_vitals").upsert(payload, { onConflict: "booking_id" }).select("*").single();
		setSaving(false);
		if (error) {
			toast.error(error.message);
			return;
		}
		setVitals(data);
		toast.success("Patient vitals saved");
	}
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "glass-panel rounded-2xl p-6 text-sm text-muted-foreground",
		children: "Loading patient vitals…"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "glass-panel rounded-2xl p-6 space-y-5",
		"aria-labelledby": "booking-vitals-title",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-start justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				id: "booking-vitals-title",
				className: "flex items-center gap-2 font-semibold text-primary",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, {
					className: "h-4 w-4 text-accent",
					"aria-hidden": "true"
				}), " Patient vitals"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-muted-foreground",
				children: vitals ? `Recorded ${new Date(vitals.recorded_at).toLocaleString()}` : hasAssignedNurse ? "Awaiting measurements from the assigned nurse." : "No measurements have been recorded yet."
			})] }), canEdit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-xs font-medium text-accent",
				children: "Care team entry"
			})]
		}), canEdit ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid sm:grid-cols-2 lg:grid-cols-4 gap-4",
				children: fields.filter((field) => !field.multiline).map((field) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
						htmlFor: `vital-${field.key}`,
						children: [field.label, field.unit ? ` (${field.unit})` : ""]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: `vital-${field.key}`,
						type: field.unit ? "number" : "text",
						inputMode: field.unit ? "decimal" : void 0,
						min: field.min,
						max: field.max,
						step: field.step ?? 1,
						value: form[field.key],
						onChange: (event) => setForm((current) => ({
							...current,
							[field.key]: event.target.value
						}))
					})]
				}, field.key))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid md:grid-cols-2 gap-4",
				children: fields.filter((field) => field.multiline).map((field) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: `vital-${field.key}`,
						children: field.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						id: `vital-${field.key}`,
						value: form[field.key],
						onChange: (event) => setForm((current) => ({
							...current,
							[field.key]: event.target.value
						}))
					})]
				}, field.key))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				onClick: save,
				disabled: saving || !hasValues,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, {
						className: "h-4 w-4",
						"aria-hidden": "true"
					}),
					" ",
					saving ? "Saving…" : vitals ? "Update vitals" : "Save vitals"
				]
			})
		] }) : vitals ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Table, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: fields.filter((field) => vitals[field.key] != null && String(vitals[field.key]).trim() !== "").map((field) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
			className: "font-medium text-primary",
			children: field.label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
			className: "text-right",
			children: [String(vitals[field.key]), field.unit ? ` ${field.unit}` : ""]
		})] }, field.key)) }) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "rounded-xl border border-border bg-background/60 p-4 text-sm text-muted-foreground",
			children: "Vitals will appear here after a member of your care team records them."
		})]
	});
}
function Consult() {
	const { bookingId } = Route.useParams();
	const search = Route.useSearch();
	const { user } = useAuth();
	const verify = useServerFn(verifyPaystackTransaction);
	const initPay = useServerFn(initPaystackTransaction);
	const notify = useServerFn(sendBookingReminder);
	const logAccess = useServerFn(logMedicalAccess);
	const getSessionState = useServerFn(getConsultSessionState);
	const completeConsult = useServerFn(completeOnlineConsultation);
	const [completing, setCompleting] = (0, import_react.useState)(false);
	async function finishConsultation() {
		setCompleting(true);
		try {
			await completeConsult({ data: { bookingId } });
			setBooking((b) => b ? {
				...b,
				status: "completed"
			} : b);
			toast.success("Consultation marked as completed");
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Could not complete consultation");
		} finally {
			setCompleting(false);
		}
	}
	const [booking, setBooking] = (0, import_react.useState)(null);
	const [provider, setProvider] = (0, import_react.useState)(null);
	const [patient, setPatient] = (0, import_react.useState)(null);
	const [paymentFailed, setPaymentFailed] = (0, import_react.useState)(null);
	const [retrying, setRetrying] = (0, import_react.useState)(false);
	const [latency, setLatency] = (0, import_react.useState)(80);
	const [bandwidth, setBandwidth] = (0, import_react.useState)(1200);
	const [audioOnly, setAudioOnly] = (0, import_react.useState)(false);
	const [muted, setMuted] = (0, import_react.useState)(false);
	const [labTests, setLabTests] = (0, import_react.useState)("");
	const [remaining, setRemaining] = (0, import_react.useState)(null);
	const [sessionEnded, setSessionEnded] = (0, import_react.useState)(false);
	const [endsAtMs, setEndsAtMs] = (0, import_react.useState)(null);
	const [clockOffsetMs, setClockOffsetMs] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		const ref = search.reference || search.trxref;
		if (!ref) return;
		verify({ data: { reference: ref } }).then((r) => {
			if (r.paid) {
				toast.success("Payment confirmed");
				setPaymentFailed(null);
			} else {
				setPaymentFailed(r.status ?? "not paid");
				toast.warning(`Payment status: ${r.status}. You can retry below.`);
			}
		}).catch(() => {});
	}, [search.reference, search.trxref]);
	async function retryPayment() {
		if (!booking || !patient?.email || !user) return;
		setRetrying(true);
		try {
			const { authorizationUrl, reference } = await initPay({ data: {
				bookingId,
				email: patient.email,
				callbackUrl: `${window.location.origin}/consult/${bookingId}`
			} });
			await supabase.from("payment_attempts").insert({
				booking_id: bookingId,
				patient_user_id: user.id,
				reference,
				amount_kobo: booking.session_fee_kobo ?? 0,
				status: "initialized"
			});
			window.location.href = authorizationUrl;
		} catch (e) {
			setRetrying(false);
			toast.error(e?.message ?? "Retry failed");
		}
	}
	(0, import_react.useEffect)(() => {
		(async () => {
			const { data: b } = await supabase.from("bookings").select("*").eq("id", bookingId).maybeSingle();
			setBooking(b);
			if (b) {
				const { data: pr } = await supabase.from("providers").select("*").eq("id", b.provider_id).maybeSingle();
				setProvider(pr);
				const { data: pt } = await supabase.from("patients").select("*").eq("id", b.patient_id).maybeSingle();
				setPatient(pt);
				notify({ data: {
					bookingId,
					kind: "consult_starting"
				} }).catch(() => {});
				logAccess({ data: {
					resource: "consult_chat",
					bookingId,
					patientId: b.patient_id,
					purpose: "Entered secure consulting room"
				} }).catch(() => {});
			}
		})();
	}, [bookingId]);
	(0, import_react.useEffect)(() => {
		const t = setInterval(() => {
			setLatency(50 + Math.round(Math.random() * 200));
			setBandwidth(100 + Math.round(Math.random() * 1500));
		}, 3500);
		return () => clearInterval(t);
	}, []);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		const sync = async () => {
			try {
				const state = await getSessionState({ data: { bookingId } });
				if (cancelled) return;
				setEndsAtMs(Date.parse(state.endsAt));
				setClockOffsetMs(Date.parse(state.serverNow) - Date.now());
				setRemaining(state.remainingSeconds);
				setSessionEnded(state.ended);
			} catch {}
		};
		sync();
		const resync = setInterval(sync, 15e3);
		const onVisible = () => {
			if (document.visibilityState === "visible") sync();
		};
		window.addEventListener("online", sync);
		document.addEventListener("visibilitychange", onVisible);
		return () => {
			cancelled = true;
			clearInterval(resync);
			window.removeEventListener("online", sync);
			document.removeEventListener("visibilitychange", onVisible);
		};
	}, [bookingId]);
	(0, import_react.useEffect)(() => {
		if (endsAtMs === null) return;
		const tick = () => {
			const ms = endsAtMs - (Date.now() + clockOffsetMs);
			setRemaining(Math.max(0, Math.floor(ms / 1e3)));
			if (ms <= 0) setSessionEnded(true);
		};
		tick();
		const t = setInterval(tick, 1e3);
		return () => clearInterval(t);
	}, [endsAtMs, clockOffsetMs]);
	(0, import_react.useEffect)(() => {
		if (sessionEnded) toast.info("This consultation window has ended.");
	}, [sessionEnded]);
	const [warned, setWarned] = (0, import_react.useState)({});
	(0, import_react.useEffect)(() => {
		if (remaining === null || sessionEnded) return;
		for (const mark of [
			300,
			120,
			60
		]) if (remaining <= mark && remaining > mark - 5 && !warned[mark]) {
			setWarned((w) => ({
				...w,
				[mark]: true
			}));
			toast.warning(`${mark / 60} minute${mark > 60 ? "s" : ""} left in this consultation.`);
		}
	}, [
		remaining,
		sessionEnded,
		warned
	]);
	(0, import_react.useEffect)(() => {
		if (bandwidth < 150 && !audioOnly) {
			setAudioOnly(true);
			toast.warning("Network unstable: dropping video resolution. Transitioning to encrypted, high-clarity audio-only VoIP stream.");
		}
	}, [bandwidth, audioOnly]);
	async function orderLabs() {
		if (!user || !booking || !labTests.trim()) return;
		const tests = labTests.split(",").map((s) => s.trim()).filter(Boolean);
		const { error } = await supabase.from("lab_orders").insert({
			booking_id: bookingId,
			patient_user_id: patient?.user_id ?? null,
			provider_user_id: user.id,
			tests,
			clinical_notes: null
		});
		if (error) toast.error(error.message);
		else {
			toast.success("Lab order sent");
			setLabTests("");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteHeader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto max-w-6xl px-4 py-8 space-y-6",
				children: [
					paymentFailed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border-2 border-destructive/40 bg-destructive/5 p-5 flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "font-semibold text-destructive flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "h-4 w-4" }), " Payment not confirmed"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-muted-foreground mt-1",
							children: [
								"Paystack reported status: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: paymentFailed }),
								". Your consultation will unlock once payment succeeds."
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: retryPayment,
							disabled: retrying,
							children: retrying ? "Redirecting…" : "Retry payment"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap justify-between items-end gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-3xl font-bold text-primary",
							children: "Secure Consulting Room"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-muted-foreground text-sm",
							children: [
								"Booking #",
								bookingId.slice(0, 8),
								" · ",
								patient?.full_name ?? "…",
								" ↔ ",
								provider?.full_name ?? "…"
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
									variant: "outline",
									className: "border-accent/40 text-accent gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-3 w-3" }), " P2P TLS"]
								}),
								remaining !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: sessionEnded ? "destructive" : remaining < 120 ? "destructive" : "outline",
									className: "gap-1",
									children: sessionEnded ? "Session ended" : `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")} left`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
									variant: "outline",
									className: "gap-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Signal, { className: "h-3 w-3" }),
										" ",
										latency,
										"ms · ",
										bandwidth,
										"kbps"
									]
								})
							]
						})]
					}),
					endsAtMs !== null && remaining !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${sessionEnded ? "border-destructive/40 bg-destructive/5" : remaining <= 120 ? "border-destructive/40 bg-destructive/5" : "border-accent/40 bg-accent/5"}`,
						"aria-live": "polite",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm font-semibold text-primary",
							children: sessionEnded ? "Room closed — consultation window has ended" : `Consultation in progress · ${Math.floor(remaining / 60)}m ${String(remaining % 60).padStart(2, "0")}s remaining`
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-muted-foreground mt-1",
							children: [
								booking?.duration_minutes ?? 30,
								"-minute session · closes automatically at",
								" ",
								new Date(endsAtMs).toLocaleTimeString([], {
									hour: "2-digit",
									minute: "2-digit"
								})
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-full sm:w-64",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-2 rounded-full bg-muted overflow-hidden",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `h-full transition-all duration-1000 ${sessionEnded || remaining <= 120 ? "bg-destructive" : "bg-accent"}`,
									style: { width: `${Math.max(0, Math.min(100, remaining / ((booking?.duration_minutes ?? 30) * 60 || 1) * 100))}%` }
								})
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "bg-card rounded-2xl border border-border shadow-soft p-6",
						children: sessionEnded ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-center py-10 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-semibold text-primary",
								children: "Consultation window closed"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted-foreground",
								children: [
									"The ",
									booking?.duration_minutes ?? 30,
									"-minute session you booked has ended. Notes and prescriptions remain available below."
								]
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WebRTCConsult, {
							bookingId,
							sessionOpen: !sessionEnded,
							role: user?.id === provider?.user_id ? "provider" : "patient",
							peerName: user?.id === provider?.user_id ? patient?.full_name ?? "Patient" : provider?.full_name ?? "Provider"
						})
					}),
					booking?.consultation_mode === "online" && user?.id && provider?.user_id === user.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: booking.status === "completed" ? "This consultation is marked as completed." : "When the call is over, mark this consultation as completed."
						}), booking.status !== "completed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: () => void finishConsultation(),
							disabled: completing,
							children: completing ? "Completing…" : "End & complete consultation"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConsultChat, { bookingId }),
					booking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookingVitals, {
						bookingId,
						patientId: booking.patient_id ?? null,
						hasAssignedNurse: Boolean(booking.nurse_provider_id)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConsultNotes, {
						bookingId,
						isProvider: Boolean(user?.id && provider?.user_id && user.id === provider.user_id),
						providerUserId: provider?.user_id ?? null,
						patientUserId: patient?.user_id ?? null,
						patientName: patient?.full_name ?? "Patient",
						providerName: provider?.full_name ?? "Provider",
						scheduledAt: booking?.scheduled_at ?? null
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErxPad, {
						bookingId,
						booking,
						patient,
						provider,
						providerUserId: provider?.user_id ?? null,
						currentUserId: user?.id ?? null,
						isProvider: Boolean(user?.id && provider?.user_id && user.id === provider.user_id)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-card rounded-2xl border border-border shadow-soft p-6 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold text-primary",
							children: "Lab Order"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: labTests,
								onChange: (e) => setLabTests(e.target.value),
								placeholder: "e.g. FBC, U&E, Malaria RDT (comma separated)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: orderLabs,
								disabled: !labTests.trim(),
								children: "Send to Lab"
							})]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFooter, {})
		]
	});
}
//#endregion
export { Consult as component };
