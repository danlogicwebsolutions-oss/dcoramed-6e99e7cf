import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-oI6wqyqc.mjs";
import { J as Search, K as Send, Mt as MessagesSquare, er as CheckCheck, kr as ArrowLeft, nt as RefreshCw } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-staff-chat-Dpa7efub.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function initials(name) {
	return (String(name || "?").trim() || "?").split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]?.toUpperCase()).join("") || "?";
}
function fmtTime(iso) {
	if (!iso) return "";
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return "";
	return d.toLocaleTimeString("en-NG", {
		hour: "2-digit",
		minute: "2-digit"
	});
}
function fmtDay(iso) {
	if (!iso) return "";
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return "";
	const today = /* @__PURE__ */ new Date();
	if (d.toDateString() === today.toDateString()) return "Today";
	const y = new Date(today);
	y.setDate(today.getDate() - 1);
	if (d.toDateString() === y.toDateString()) return "Yesterday";
	return d.toLocaleDateString("en-NG", {
		day: "2-digit",
		month: "short",
		year: "numeric"
	});
}
function msgSender(m) {
	return m.sender_id ?? m.sender_user_id ?? m.from_user_id ?? m.sender ?? m.from_id ?? null;
}
function msgReceiver(m) {
	return m.receiver_id ?? m.receiver_user_id ?? m.recipient_id ?? m.to_user_id ?? m.receiver ?? m.to_id ?? null;
}
function msgText(m) {
	return String(m.message ?? m.content ?? m.body ?? m.text ?? "").trim();
}
function msgTime(m) {
	return m.created_at ?? m.createdAt ?? m.sent_at ?? null;
}
function staffUserId(s) {
	return s.user_id ?? s.userId ?? s.auth_user_id ?? null;
}
function staffName(s) {
	return s.full_name ?? s.name ?? s.display_name ?? "Staff";
}
function staffRole(s) {
	return s.job_role ?? s.jobRole ?? s.role ?? s.position ?? s.designation ?? "";
}
function staffDept(s) {
	return s.department ?? s.department_name ?? s.dept ?? "";
}
function StaffChat() {
	const ctx = useHospital();
	const { user } = useAuth();
	const hospitalId = ctx.hospital?.id ?? null;
	const [myStaff, setMyStaff] = (0, import_react.useState)(null);
	const [myStaffChecked, setMyStaffChecked] = (0, import_react.useState)(false);
	const [staffList, setStaffList] = (0, import_react.useState)([]);
	const [staffLoading, setStaffLoading] = (0, import_react.useState)(false);
	const [search, setSearch] = (0, import_react.useState)("");
	const [selectedUserId, setSelectedUserId] = (0, import_react.useState)(null);
	const [messages, setMessages] = (0, import_react.useState)([]);
	const [msgLoading, setMsgLoading] = (0, import_react.useState)(false);
	const [draft, setDraft] = (0, import_react.useState)("");
	const [sending, setSending] = (0, import_react.useState)(false);
	const [loadError, setLoadError] = (0, import_react.useState)(null);
	const bottomRef = (0, import_react.useRef)(null);
	const selectedUserIdRef = (0, import_react.useRef)(null);
	selectedUserIdRef.current = selectedUserId;
	const selectedStaff = (0, import_react.useMemo)(() => staffList.find((s) => staffUserId(s) === selectedUserId) ?? null, [staffList, selectedUserId]);
	const effectiveHospitalId = myStaff?.hospital_id ?? hospitalId ?? null;
	const loadStaff = (0, import_react.useCallback)(async () => {
		if (!user) return;
		setStaffLoading(true);
		setLoadError(null);
		try {
			let me = null;
			const meRes = await supabase.from("hospital_staff").select("*").eq("user_id", user.id).maybeSingle();
			if (!meRes.error) me = meRes.data ?? null;
			else {
				const allMe = await supabase.from("hospital_staff").select("*").eq("user_id", user.id).limit(5);
				if (!allMe.error && Array.isArray(allMe.data) && allMe.data.length) me = allMe.data[0];
				else if (meRes.error) throw meRes.error;
			}
			setMyStaff(me);
			setMyStaffChecked(true);
			if (!me) {
				setStaffList([]);
				return;
			}
			if (me.is_active === false) {
				setStaffList([]);
				return;
			}
			const hid = me.hospital_id ?? hospitalId ?? null;
			let list = [];
			if (hid) {
				const r = await supabase.from("hospital_staff").select("*").eq("hospital_id", hid).order("full_name", { ascending: true }).limit(500);
				if (!r.error) list = r.data ?? [];
				else {
					const r2 = await supabase.from("hospital_staff").select("*").order("full_name", { ascending: true }).limit(500);
					if (!r2.error) list = (r2.data ?? []).filter((s) => String(s.hospital_id ?? "") === String(hid));
					else throw r2.error;
				}
			}
			if (!list.length) {
				const rAll = await supabase.from("hospital_staff").select("*").order("full_name", { ascending: true }).limit(500);
				if (!rAll.error) list = rAll.data ?? [];
			}
			const cleaned = (list ?? []).filter((s) => staffUserId(s) && String(staffUserId(s)) !== String(user.id)).filter((s) => s.is_active !== false).sort((a, b) => String(staffName(a)).localeCompare(String(staffName(b))));
			const seen = /* @__PURE__ */ new Set();
			const deduped = [];
			for (const s of cleaned) {
				const k = String(staffUserId(s));
				if (seen.has(k)) continue;
				seen.add(k);
				deduped.push(s);
			}
			setStaffList(deduped);
		} catch (e) {
			setLoadError(e?.message || "Could not load staff list");
			toast.error(e?.message || "Could not load staff list");
		} finally {
			setStaffLoading(false);
		}
	}, [user, hospitalId]);
	const loadMessages = (0, import_react.useCallback)(async (otherUserId) => {
		if (!user || !otherUserId) {
			setMessages([]);
			return;
		}
		setMsgLoading(true);
		try {
			let data = [];
			const hid = effectiveHospitalId;
			let res = null;
			if (hid) {
				res = await supabase.from("hospital_staff_messages").select("*").eq("hospital_id", hid).order("created_at", { ascending: true }).limit(500);
				if (res.error && /hospital_id/i.test(String(res.error.message || ""))) res = await supabase.from("hospital_staff_messages").select("*").order("created_at", { ascending: true }).limit(500);
			} else res = await supabase.from("hospital_staff_messages").select("*").order("created_at", { ascending: true }).limit(500);
			if (res?.error) throw res.error;
			data = res?.data ?? [];
			const mine = String(user.id);
			const other = String(otherUserId);
			const convo = data.filter((m) => {
				const s = String(msgSender(m) ?? "");
				const r = String(msgReceiver(m) ?? "");
				return s === mine && r === other || s === other && r === mine;
			});
			convo.sort((a, b) => {
				return new Date(msgTime(a) || 0).getTime() - new Date(msgTime(b) || 0).getTime();
			});
			setMessages(convo);
			try {
				if (convo.filter((m) => String(msgReceiver(m)) === mine && m.is_read !== true).length) await supabase.from("hospital_staff_messages").update({ is_read: true }).eq("hospital_id", hid ?? "").eq("receiver_id", mine).eq("sender_id", other);
			} catch {}
		} catch (e) {
			toast.error(e?.message || "Could not load messages");
		} finally {
			setMsgLoading(false);
		}
	}, [user, effectiveHospitalId]);
	(0, import_react.useEffect)(() => {
		loadStaff();
	}, [loadStaff]);
	(0, import_react.useEffect)(() => {
		loadMessages(selectedUserId);
	}, [selectedUserId, loadMessages]);
	(0, import_react.useEffect)(() => {
		if (!effectiveHospitalId) return;
		const ch = supabase.channel(`staff-chat-${effectiveHospitalId}`).on("postgres_changes", {
			event: "INSERT",
			schema: "public",
			table: "hospital_staff_messages",
			filter: `hospital_id=eq.${effectiveHospitalId}`
		}, () => {
			const other = selectedUserIdRef.current;
			if (other) loadMessages(other);
		}).subscribe();
		return () => {
			supabase.removeChannel(ch);
		};
	}, [effectiveHospitalId, loadMessages]);
	(0, import_react.useEffect)(() => {
		bottomRef.current?.scrollIntoView({
			behavior: "smooth",
			block: "end"
		});
	}, [messages.length, selectedUserId]);
	const visibleStaff = (0, import_react.useMemo)(() => {
		const q = search.trim().toLowerCase();
		if (!q) return staffList;
		return staffList.filter((s) => `${staffName(s)} ${staffRole(s)} ${staffDept(s)}`.toLowerCase().includes(q));
	}, [staffList, search]);
	async function sendMessage() {
		const text = draft.trim();
		if (!text) return;
		if (!user) {
			toast.error("You must be signed in");
			return;
		}
		if (!selectedUserId) {
			toast.error("Choose a staff member first");
			return;
		}
		if (!myStaff) {
			toast.error("Your account is not linked as hospital staff");
			return;
		}
		if (!effectiveHospitalId) {
			toast.error("No hospital linked to your staff record");
			return;
		}
		setSending(true);
		try {
			const base = {
				hospital_id: effectiveHospitalId,
				sender_id: user.id,
				receiver_id: selectedUserId
			};
			const attempts = [
				{
					...base,
					message: text
				},
				{
					...base,
					content: text
				},
				{
					hospital_id: effectiveHospitalId,
					sender_user_id: user.id,
					receiver_user_id: selectedUserId,
					message: text
				},
				{
					...base,
					body: text
				},
				{
					...base,
					text
				}
			];
			let lastErr = null;
			let ok = false;
			for (const payload of attempts) {
				const res = await supabase.from("hospital_staff_messages").insert(payload).select("*").maybeSingle();
				if (!res.error) {
					ok = true;
					if (res.data) setMessages((prev) => [...prev, res.data]);
					break;
				}
				lastErr = res.error;
				const msg = String(res.error.message || "");
				if (!/column .*does not exist|column .*not found|schema cache|Could not find/i.test(msg)) break;
			}
			if (!ok) throw lastErr || /* @__PURE__ */ new Error("Could not send message");
			setDraft("");
			loadMessages(selectedUserId);
		} catch (e) {
			toast.error(e?.message || "Could not send message");
		} finally {
			setSending(false);
		}
	}
	if (!myStaffChecked && !staffLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-[#EEF6FF] text-sm text-slate-500",
		children: "Loading staff chat…"
	});
	const notStaff = myStaffChecked && !myStaff;
	const blocked = myStaff && myStaff.is_active === false;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-[#EEF6FF] p-3 sm:p-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-[1200px] overflow-hidden rounded-3xl bg-white shadow-xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-3 bg-[#0056D2] px-5 py-4 text-white",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex h-11 w-11 items-center justify-center rounded-xl bg-white/20",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessagesSquare, { className: "h-6 w-6" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-xl font-bold",
							children: "Staff Chat"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-white/80",
							children: [
								"Chat with any hospital staff member • ",
								myStaff ? staffName(myStaff) : "Staff",
								" ",
								myStaff && staffRole(myStaff) ? `• ${staffRole(myStaff)}` : ""
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							loadStaff();
							if (selectedUserId) loadMessages(selectedUserId);
						},
						className: "flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-bold text-[#0056D2] hover:bg-[#EFF6FF]",
						"aria-label": "Refresh",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" }), " Refresh"]
					})
				]
			}), notStaff ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-6 text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-bold text-slate-900",
					children: "Your account is not linked as hospital staff yet."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-slate-500",
					children: "Ask your hospital administrator to add you in hospital_staff with your user_id. Staff Chat uses hospital_staff only — no role list."
				})]
			}) : blocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-6 text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-bold text-red-700",
					children: "Your staff account is inactive."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-slate-500",
					children: "Ask your hospital administrator to set is_active = true in hospital_staff."
				})]
			}) : loadError && !staffList.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-6 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-bold text-red-700",
						children: "Could not load staff list"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-slate-500",
						children: loadError
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => void loadStaff(),
						className: "mt-3 rounded-full bg-[#0056D2] px-5 py-2 text-sm font-bold text-white",
						children: "Retry"
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid md:grid-cols-[300px_1fr]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `border-r border-slate-200 ${selectedUserId ? "hidden md:block" : "block"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-2.5 h-4 w-4 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: search,
								onChange: (e) => setSearch(e.target.value),
								placeholder: "Search staff…",
								className: "w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 pl-9 text-sm outline-none focus:border-[#0056D2]"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 px-1 text-xs font-bold text-slate-500",
							children: [visibleStaff.length, " staff • Tap a name to chat"]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "max-h-[70vh] overflow-y-auto pb-3",
						children: [
							staffLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "p-4 text-center text-sm text-slate-500",
								children: "Loading staff…"
							}) : null,
							!staffLoading && visibleStaff.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "p-4 text-center text-sm text-slate-500",
								children: search.trim() ? `No staff match “${search.trim()}”.` : "No other staff found."
							}) : null,
							visibleStaff.map((s) => {
								const uid = String(staffUserId(s));
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setSelectedUserId(uid),
									className: `flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-[#EFF6FF] ${uid === String(selectedUserId) ? "bg-[#EFF6FF] border-l-4 border-[#0056D2]" : ""}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0056D2] text-xs font-bold text-white",
										children: initials(staffName(s))
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "min-w-0 flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block truncate text-sm font-bold text-slate-900",
											children: staffName(s)
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block truncate text-xs text-slate-500",
											children: [staffRole(s), staffDept(s)].filter(Boolean).join(" • ") || "Staff"
										})]
									})]
								}, uid);
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `flex min-h-[70vh] flex-col ${selectedUserId ? "flex" : "hidden md:flex"}`,
					children: !selectedUserId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-1 flex-col items-center justify-center p-8 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessagesSquare, { className: "mb-2 h-10 w-10 text-slate-300" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-bold text-slate-900",
								children: "Choose a staff member"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-slate-500",
								children: "Tap any name on the left to start chatting."
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3 border-b border-slate-200 px-4 py-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setSelectedUserId(null),
									className: "md:hidden rounded-full border border-slate-200 p-2",
									"aria-label": "Back to staff list",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "flex h-10 w-10 items-center justify-center rounded-full bg-[#0056D2] text-xs font-bold text-white",
									children: initials(selectedStaff ? staffName(selectedStaff) : "?")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-sm font-bold text-slate-900",
										children: selectedStaff ? staffName(selectedStaff) : "Staff"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-xs text-slate-500",
										children: selectedStaff ? [staffRole(selectedStaff), staffDept(selectedStaff)].filter(Boolean).join(" • ") : ""
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => void loadMessages(selectedUserId),
									className: "rounded-full border border-slate-200 p-2",
									"aria-label": "Refresh messages",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" })
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 space-y-3 overflow-y-auto bg-[#F8FAFC] p-4",
							children: [
								msgLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "py-8 text-center text-sm text-slate-500",
									children: "Loading messages…"
								}) : null,
								!msgLoading && messages.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-10 text-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-bold text-slate-900",
										children: "No messages yet"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 text-sm text-slate-500",
										children: [
											"Say hello to ",
											selectedStaff ? staffName(selectedStaff) : "this staff member",
											"."
										]
									})]
								}) : null,
								messages.map((m, idx) => {
									const mine = String(msgSender(m)) === String(user?.id);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [idx === 0 || fmtDay(msgTime(messages[idx - 1])) !== fmtDay(msgTime(m)) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "my-2 text-center text-[11px] font-bold text-slate-400",
										children: fmtDay(msgTime(m))
									}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: `flex ${mine ? "justify-end" : "justify-start"}`,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: `max-w-[80%] rounded-2xl px-3 py-2 text-sm shadow-sm ${mine ? "bg-[#0056D2] text-white rounded-br-sm" : "bg-white text-slate-900 border border-slate-200 rounded-bl-sm"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "whitespace-pre-wrap break-words",
												children: msgText(m)
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: `mt-1 flex items-center justify-end gap-1 text-[11px] ${mine ? "text-white/70" : "text-slate-400"}`,
												children: [
													fmtTime(msgTime(m)),
													" ",
													mine ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckCheck, { className: "h-3 w-3" }) : null
												]
											})]
										})
									})] }, m.id ?? idx);
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: bottomRef })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: (e) => {
								e.preventDefault();
								sendMessage();
							},
							className: "flex items-center gap-2 border-t border-slate-200 p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: draft,
								onChange: (e) => setDraft(e.target.value),
								placeholder: `Message ${selectedStaff ? staffName(selectedStaff) : ""}…`,
								className: "flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-[#0056D2]"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: sending || !draft.trim(),
								className: "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0056D2] text-white disabled:opacity-50",
								"aria-label": "Send message",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" })
							})]
						})
					] })
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mx-auto mt-3 max-w-[1200px] text-center text-xs text-slate-400",
			children: "Staff Chat uses hospital_staff_messages only. If messages do not appear, paste _authenticated.tsx from the last turn too — it contains the Staff Chat bypass."
		})]
	});
}
//#endregion
export { StaffChat as component };
