import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/staff.chat-BNlSnR4W.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function StaffChatSidebar() {
	const [staff, setStaff] = (0, import_react.useState)([]);
	const [selected, setSelected] = (0, import_react.useState)(null);
	const [messages, setMessages] = (0, import_react.useState)([]);
	const [text, setText] = (0, import_react.useState)("");
	const [me, setMe] = (0, import_react.useState)(null);
	const [recording, setRecording] = (0, import_react.useState)(false);
	(0, import_react.useRef)(null);
	(0, import_react.useRef)([]);
	(0, import_react.useEffect)(() => {
		supabase.auth.getUser().then(({ data }) => setMe(data.user));
		const loadStaff = async () => {
			const { data: { user } } = await supabase.auth.getUser();
			const { data } = await supabase.from("staff_presence").select("*").neq("user_id", user?.id ?? "").order("is_online", { ascending: false });
			if (data) setStaff(data);
		};
		const updatePresence = async () => {
			const { data: { user } } = await supabase.auth.getUser();
			if (!user) return;
			await supabase.from("staff_presence").upsert({
				user_id: user.id,
				is_online: true,
				last_seen: (/* @__PURE__ */ new Date()).toISOString(),
				full_name: user.user_metadata?.full_name || user.email,
				role: user.user_metadata?.role || "staff"
			}, { onConflict: "user_id" });
		};
		loadStaff();
		updatePresence();
		const iv = setInterval(updatePresence, 3e4);
		return () => clearInterval(iv);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!selected || !me) return;
		const loadMessages = async () => {
			const { data: { user } } = await supabase.auth.getUser();
			const { data: ex } = await supabase.from("staff_conversations").select("id").or(`and(participant_1.eq.${user?.id},participant_2.eq.${selected.user_id}),and(participant_1.eq.${selected.user_id},participant_2.eq.${user?.id})`).maybeSingle();
			let convId = ex?.id;
			if (!convId) {
				const { data: cr } = await supabase.from("staff_conversations").insert({
					participant_1: user?.id,
					participant_2: selected.user_id
				}).select("id").single();
				convId = cr?.id;
			}
			const { data } = await supabase.from("staff_messages").select("*").eq("conversation_id", convId ?? "").order("created_at");
			if (data) setMessages(data);
		};
		loadMessages();
		const ch = supabase.channel(`chat-${selected.user_id}`).on("postgres_changes", {
			event: "INSERT",
			schema: "public",
			table: "staff_messages"
		}, (p) => setMessages((m) => [...m, p.new])).subscribe();
		return () => {
			supabase.removeChannel(ch);
		};
	}, [selected]);
	const sendMessage = async () => {
		if (!text.trim() || !selected) return;
		const { data: { user } } = await supabase.auth.getUser();
		const { data: ex } = await supabase.from("staff_conversations").select("id").or(`and(participant_1.eq.${user?.id},participant_2.eq.${selected.user_id}),and(participant_1.eq.${selected.user_id},participant_2.eq.${user?.id})`).maybeSingle();
		let convId = ex?.id;
		if (!convId) {
			const { data: cr } = await supabase.from("staff_conversations").insert({
				participant_1: user?.id,
				participant_2: selected.user_id
			}).select("id").single();
			convId = cr?.id;
		}
		await supabase.from("staff_messages").insert({
			conversation_id: convId,
			sender_id: user?.id,
			message_text: text
		});
		setText("");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		style: {
			display: "flex",
			height: "100vh",
			background: "#FEF9EC"
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			style: {
				width: 320,
				background: "white",
				borderRight: "1px solid #F2EAD9"
			},
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				style: { padding: 16 },
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					style: {
						margin: 0,
						color: "#0D5C5B"
					},
					children: "Staff Chat"
				})
			}), staff.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				onClick: () => setSelected(s),
				style: {
					padding: 12,
					display: "flex",
					gap: 12,
					cursor: "pointer",
					background: selected?.user_id === s.user_id ? "#F0F7F7" : "white"
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					style: {
						width: 44,
						height: 44,
						borderRadius: 22,
						background: "#0D5C5B",
						color: "white",
						display: "flex",
						alignItems: "center",
						justifyContent: "center"
					},
					children: s.full_name?.[0]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					style: {
						fontSize: 14,
						fontWeight: 700
					},
					children: s.full_name
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					style: {
						fontSize: 11,
						color: s.is_online ? "#16A34A" : "#888"
					},
					children: s.is_online ? "Online" : "Offline"
				})] })]
			}, s.user_id))]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			style: {
				flex: 1,
				display: "flex",
				flexDirection: "column"
			},
			children: !selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				style: {
					flex: 1,
					display: "flex",
					alignItems: "center",
					justifyContent: "center"
				},
				children: "Select staff to chat"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					style: {
						padding: 16,
						borderBottom: "1px solid #F2EAD9"
					},
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: selected.full_name })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					style: {
						flex: 1,
						padding: 20,
						display: "flex",
						flexDirection: "column",
						gap: 10
					},
					children: messages.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						style: {
							alignSelf: m.sender_id === me?.id ? "flex-end" : "flex-start",
							background: m.sender_id === me?.id ? "#0D5C5B" : "white",
							color: m.sender_id === me?.id ? "white" : "black",
							padding: "10px 14px",
							borderRadius: 18
						},
						children: m.message_text
					}, m.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					style: {
						padding: 12,
						display: "flex",
						gap: 8
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: text,
						onChange: (e) => setText(e.target.value),
						onKeyDown: (e) => e.key === "Enter" && sendMessage(),
						placeholder: "Type message",
						style: {
							flex: 1,
							height: 44,
							borderRadius: 22,
							border: "1px solid #ddd",
							padding: "0 16px"
						}
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: sendMessage,
						style: {
							height: 44,
							padding: "0 20px",
							borderRadius: 22,
							background: "#0D5C5B",
							color: "white",
							border: 0
						},
						children: "Send"
					})]
				})
			] })
		})]
	});
}
var SplitComponent = StaffChatSidebar;
//#endregion
export { SplitComponent as component };
