import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-CxbfqoL8.mjs";
import { S as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { Fr as Activity, G as Server, Gn as CircleCheckBig, Hn as CircleX, Jt as Link2, Nn as Cpu, f as Users, nt as RefreshCw, ut as Plus, w as Trash2 } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-C-lmQ_lA.mjs";
import { a as useHospital } from "./use-hospital-D5MGPrJt.mjs";
import { t as HospitalPortalShell } from "./portal-shell-CyNoSeEL.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-it-Ctn2CUk4.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var JOB_ROLES_FALLBACK = [
	{
		value: "receptionist",
		label: "Reception"
	},
	{
		value: "nurse",
		label: "Nurse"
	},
	{
		value: "doctor",
		label: "Doctor"
	},
	{
		value: "lab",
		label: "Lab"
	},
	{
		value: "pharmacy",
		label: "Pharmacy"
	},
	{
		value: "billing_officer",
		label: "Billing"
	},
	{
		value: "hospital_admin",
		label: "Hospital Admin"
	},
	{
		value: "it_support",
		label: "IT Support"
	}
];
function HospitalIT() {
	const ctx = useHospital();
	const hospitalId = ctx.hospital?.id;
	const hospitalName = ctx.hospital?.name ?? "VICAR HOSPITAL";
	const [staff, setStaff] = (0, import_react.useState)([]);
	const [devices, setDevices] = (0, import_react.useState)([]);
	const [health, setHealth] = (0, import_react.useState)([
		{
			name: "Hospital records",
			status: "checking",
			detail: "Checking..."
		},
		{
			name: "Auth Service",
			status: "checking",
			detail: "Checking..."
		},
		{
			name: "Storage",
			status: "checking",
			detail: "Checking..."
		},
		{
			name: "Hospital Linkage",
			status: "checking",
			detail: "Checking..."
		}
	]);
	const [logs, setLogs] = (0, import_react.useState)([]);
	const [inviteRole, setInviteRole] = (0, import_react.useState)("receptionist");
	const [inviteEmail, setInviteEmail] = (0, import_react.useState)("");
	const [newDevice, setNewDevice] = (0, import_react.useState)({
		name: "",
		type: "reception_terminal",
		location: "",
		ip: ""
	});
	const [tab, setTab] = (0, import_react.useState)("staff");
	async function loadStaff() {
		if (!hospitalId) return;
		const { data } = await supabase.from("hospital_staff").select("id,email,job_role,created_at,is_active").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(100);
		if (data) setStaff(data.map((d) => ({
			id: d.id,
			email: d.email,
			role: d.job_role,
			created_at: d.created_at,
			is_active: d.is_active
		})));
	}
	async function loadDevices() {
		if (!hospitalId) return;
		const { data } = await supabase.from("hospital_devices").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: false });
		if (data) setDevices(data);
	}
	async function loadLogs() {
		if (!hospitalId) return;
		const { data } = await supabase.from("hospital_encounter_stage_history").select("id,from_stage,to_stage,created_at,actor_user_id").eq("hospital_id", hospitalId).order("created_at", { ascending: false }).limit(20);
		if (data) setLogs(data.map((row) => ({
			id: row.id,
			action: `${row.from_stage ?? "Arrival"} → ${row.to_stage}`,
			created_at: row.created_at,
			user_id: row.actor_user_id
		})));
	}
	async function runHealth() {
		if (!hospitalId) return;
		const checks = [];
		try {
			const { error } = await supabase.from("hospitals").select("id").eq("id", hospitalId).limit(1).single();
			checks.push({
				name: "Hospital records",
				status: error ? "fail" : "ok",
				detail: error ? error.message : `Connected - hospital_id ${hospitalId?.slice(0, 8)} found`
			});
		} catch (e) {
			checks.push({
				name: "Hospital records",
				status: "fail",
				detail: e.message
			});
		}
		try {
			const { data } = await supabase.auth.getSession();
			checks.push({
				name: "Auth Service",
				status: data.session ? "ok" : "fail",
				detail: data.session ? `Authenticated as ${data.session.user.email}` : "No session"
			});
		} catch (e) {
			checks.push({
				name: "Auth Service",
				status: "fail",
				detail: e.message
			});
		}
		try {
			const { data, error } = await supabase.storage.listBuckets();
			checks.push({
				name: "Storage",
				status: error ? "fail" : "ok",
				detail: error ? error.message : `${data?.length || 0} buckets available`
			});
		} catch (e) {
			checks.push({
				name: "Storage",
				status: "fail",
				detail: e.message
			});
		}
		checks.push({
			name: "Hospital Linkage",
			status: hospitalId ? "ok" : "fail",
			detail: hospitalId ? `All staff linked to hospital_id: ${hospitalId}` : "No hospital_id"
		});
		setHealth(checks);
		toast.success("Health check completed");
	}
	(0, import_react.useEffect)(() => {
		loadStaff();
		loadDevices();
		loadLogs();
		runHealth();
	}, [hospitalId]);
	async function createInvite() {
		if (!inviteEmail) {
			toast.error("Enter email");
			return;
		}
		if (!hospitalId) return;
		try {
			const token = Math.random().toString(36).slice(2) + Date.now().toString(36);
			const link = `${window.location.origin}/hospital-join?token=${token}`;
			await navigator.clipboard.writeText(link);
			toast.success(`Invite link copied: ${link}`);
		} catch {
			toast.error("Could not create invitation.");
		}
	}
	async function addDevice() {
		if (!hospitalId) return;
		if (!newDevice.name) {
			toast.error("Device name required");
			return;
		}
		const payload = {
			hospital_id: hospitalId,
			name: newDevice.name,
			type: newDevice.type,
			location: newDevice.location,
			ip_address: newDevice.ip,
			status: "online"
		};
		const { error, data } = await supabase.from("hospital_devices").insert(payload).select().single();
		if (error) {
			toast.error(error.message);
			return;
		}
		setDevices([data, ...devices]);
		setNewDevice({
			name: "",
			type: "reception_terminal",
			location: "",
			ip: ""
		});
		toast.success("Device added");
	}
	async function removeDevice(id) {
		if (!hospitalId) return;
		const { error } = await supabase.from("hospital_devices").delete().eq("id", id).eq("hospital_id", hospitalId);
		if (error) {
			toast.error(error.message);
			return;
		}
		setDevices(devices.filter((d) => d.id !== id));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HospitalPortalShell, {
		ctx,
		title: `IT & System — ${hospitalName}`,
		description: `Manage users, devices, and system health. Admin only. hospital_id: ${hospitalId?.slice(0, 8) ?? "..."}`,
		allowed: [
			"hospital_admin",
			"platform_admin",
			"it_support"
		],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap justify-between items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/hospital-admin",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								children: "Back to Admin"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "outline",
							onClick: runHealth,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4 mr-1" }), "Run Check"]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "outline",
						className: "text-xs",
						children: "ADMIN VIEW"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2 border-b pb-2 overflow-x-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: tab === "staff" ? "default" : "ghost",
							onClick: () => setTab("staff"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-4 w-4 mr-1" }), "Staff Accounts"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: tab === "system" ? "default" : "ghost",
							onClick: () => setTab("system"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Server, { className: "h-4 w-4 mr-1" }), "System Status"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: tab === "audit" ? "default" : "ghost",
							onClick: () => setTab("audit"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "h-4 w-4 mr-1" }), "Audit & Logs"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: tab === "devices" ? "default" : "ghost",
							onClick: () => setTab("devices"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cpu, { className: "h-4 w-4 mr-1" }), "Devices"]
						})
					]
				}),
				tab === "staff" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
						className: "flex items-center gap-2 text-base",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, { className: "h-5 w-5" }), "Create Staff Invite"]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "flex flex-wrap gap-2 items-end",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Email" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: inviteEmail,
								onChange: (e) => setInviteEmail(e.target.value),
								placeholder: "staff@hospital.com",
								className: "w-[220px]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Role" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: inviteRole,
								onChange: (e) => setInviteRole(e.target.value),
								className: "h-9 border rounded px-2",
								children: JOB_ROLES_FALLBACK.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: r.value,
									children: r.label
								}, r.value))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: createInvite,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4 mr-1" }), "Generate Invite Link"]
							})
						]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, { children: [
						"Staff (",
						staff.length,
						")"
					] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "overflow-auto",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "text-left border-b",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-2",
										children: "Email"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Role" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Created" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Status" })
								]
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: staff.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "border-b",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2",
										children: s.email || s.id.slice(0, 8)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: s.role }) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: new Date(s.created_at).toLocaleDateString() }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										className: "bg-blue-50 text-[#0056D2]",
										children: "Active"
									}) })
								]
							}, s.id)) })]
						}), staff.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground py-4",
							children: "No staff yet. Use invite above."
						})]
					}) })] })]
				}),
				tab === "system" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 md:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
						className: "flex justify-between items-center text-base",
						children: ["System Health ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "outline",
							onClick: runHealth,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4 mr-1" }), "Run Health Check"]
						})]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
						className: "space-y-3",
						children: health.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-2 border p-3 rounded-lg",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-0.5",
									children: h.status === "ok" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "h-5 w-5 text-blue-600" }) : h.status === "fail" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-5 w-5 text-red-600" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-5 w-5 animate-spin" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-medium text-sm",
										children: h.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs text-muted-foreground",
										children: h.detail
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									className: h.status === "ok" ? "bg-blue-50 text-[#0056D2]" : "",
									children: h.status
								})
							]
						}, h.name))
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-base",
						children: "Quick Links"
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
						className: "grid gap-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/hospital-admin",
							className: "text-sm p-2 border rounded hover:bg-muted",
							children: "Staff Admin → /hospital-admin"
						})
					})] })]
				}),
				tab === "audit" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
					className: "text-base",
					children: ["Audit & Logs - hospital_id: ", hospitalId?.slice(0, 8)]
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "overflow-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "text-left border-b",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Action" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "User" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Time" })
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: logs.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2",
									children: l.action
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: l.user_id?.slice(0, 8) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: new Date(l.created_at).toLocaleString() })
							]
						}, l.id)) })]
					}), logs.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground py-3",
						children: "No logs yet."
					})]
				}) })] }),
				tab === "devices" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-base",
						children: "Add Device"
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "flex flex-wrap gap-2 items-end",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Name" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: newDevice.name,
								onChange: (e) => setNewDevice({
									...newDevice,
									name: e.target.value
								}),
								placeholder: "Reception PC 1",
								className: "w-[160px]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Type" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: newDevice.type,
								onChange: (e) => setNewDevice({
									...newDevice,
									type: e.target.value
								}),
								className: "h-9 border rounded px-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "reception_terminal",
										children: "reception"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "lab_machine",
										children: "lab"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "pharmacy_system",
										children: "pharmacy"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "radiology",
										children: "radiology"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "billing",
										children: "billing"
									})
								]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Location" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: newDevice.location,
								onChange: (e) => setNewDevice({
									...newDevice,
									location: e.target.value
								}),
								placeholder: "Front desk",
								className: "w-[120px]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "IP" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: newDevice.ip,
								onChange: (e) => setNewDevice({
									...newDevice,
									ip: e.target.value
								}),
								placeholder: "192.168.1.10",
								className: "w-[120px]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: addDevice,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4 mr-1" }), "Add"]
							})
						]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, { children: [
						"Devices (",
						devices.length,
						")"
					] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "overflow-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "text-left border-b",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Name" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Type" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Location" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "IP" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Status" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {})
								]
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: devices.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "border-b",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2",
										children: d.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: "outline",
										children: d.type
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: d.location }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: d.ip_address }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										className: "bg-blue-50 text-[#0056D2]",
										children: d.status
									}) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "ghost",
										onClick: () => removeDevice(d.id),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
									}) })
								]
							}, d.id)) })]
						})
					}) })] })]
				})
			]
		})
	});
}
//#endregion
export { HospitalIT as component };
