import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { C as useNavigate, x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-Bhzgy-hn.mjs";
import { Bt as LayoutGrid, Dn as Clock, Lt as ListChecks, Pt as LoaderCircle, Q as RefreshCw, T as Syringe, U as SendHorizontal, W as Search, an as Flag, b as TriangleAlert, d as Users, en as Heart, ir as Bell, k as SquareCheckBig, n as X, on as FileText, p as UserRound, sr as BedDouble, st as Pill, tn as HeartPulse } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { m as Tooltip, o as XAxis, p as ResponsiveContainer, s as Area, t as AreaChart } from "../_libs/recharts+[...].mjs";
import { a as useHospital } from "./use-hospital-BZOZAwVE.mjs";
import { n as useHospitalLogo } from "./use-hospital-logo-De3tFTtZ.mjs";
import { t as useMyAvatar } from "./use-my-avatar-efW0s77M.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-nurse-dashboard-Bl4HDl7z.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var db = supabase;
function initials(name) {
	return (name || "?").split(" ").filter(Boolean).slice(0, 2).map((s) => s[0]?.toUpperCase()).join("");
}
function hhmm(iso) {
	return iso ? new Date(iso).toLocaleTimeString([], {
		hour: "2-digit",
		minute: "2-digit"
	}) : "—";
}
function age(dob) {
	return dob ? Math.floor((Date.now() - new Date(dob).getTime()) / (365.25 * 864e5)) : null;
}
function waitMin(iso) {
	return Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 6e4));
}
function priority(waited) {
	if (waited >= 45) return {
		label: "HIGH",
		cls: "bg-destructive text-destructive-foreground"
	};
	if (waited >= 20) return {
		label: "MEDIUM",
		cls: "bg-accent text-accent-foreground"
	};
	return {
		label: "LOW",
		cls: "bg-primary text-primary-foreground"
	};
}
var EMPTY = {
	patient: "",
	temperature_c: "",
	pulse_bpm: "",
	bp: "",
	spo2_percent: "",
	respiratory_rate: "",
	pain_score: "",
	notes: ""
};
function NurseDashboard() {
	const ctx = useHospital();
	const { url: avatarUrl } = useMyAvatar();
	const { user } = useAuth();
	const navigate = useNavigate();
	const hospitalId = ctx.hospital?.id ?? null;
	const logoUrl = useHospitalLogo(ctx.hospital?.logo_path ?? null);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [staff, setStaff] = (0, import_react.useState)(null);
	const [department, setDepartment] = (0, import_react.useState)(null);
	const [triage, setTriage] = (0, import_react.useState)([]);
	const [openCount, setOpenCount] = (0, import_react.useState)(0);
	const [admittedToday, setAdmittedToday] = (0, import_react.useState)(0);
	const [wards, setWards] = (0, import_react.useState)([]);
	const [meds, setMeds] = (0, import_react.useState)([]);
	const [vitals, setVitals] = (0, import_react.useState)([]);
	const [form, setForm] = (0, import_react.useState)({ ...EMPTY });
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [search, setSearch] = (0, import_react.useState)("");
	const [updatedAt, setUpdatedAt] = (0, import_react.useState)(/* @__PURE__ */ new Date());
	const load = (0, import_react.useCallback)(async () => {
		if (!hospitalId || !user) {
			setLoading(false);
			return;
		}
		setLoading(true);
		const today = /* @__PURE__ */ new Date();
		today.setHours(0, 0, 0, 0);
		try {
			const [st, tri, open, adm, wd, md, vt] = await Promise.all([
				db.from("hospital_staff").select("id, full_name, staff_code, department_id").eq("hospital_id", hospitalId).eq("user_id", user.id).maybeSingle(),
				db.from("hospital_encounters").select("id, created_at, chief_complaint, patient:hospital_patients(id, full_name, mrn, date_of_birth)").eq("hospital_id", hospitalId).eq("status", "open").eq("stage", "triage").order("created_at"),
				db.from("hospital_encounters").select("id", {
					count: "exact",
					head: true
				}).eq("hospital_id", hospitalId).eq("status", "open"),
				db.from("hospital_admissions").select("id", {
					count: "exact",
					head: true
				}).eq("hospital_id", hospitalId).gte("admitted_at", today.toISOString()),
				db.from("hospital_wards").select("id, ward_name, total_beds, occupied_beds").eq("hospital_id", hospitalId).order("ward_name"),
				db.from("hospital_prescriptions").select("id, medication, dosage, route, frequency, created_at, encounter:hospital_encounters(patient:hospital_patients(full_name, mrn))").eq("hospital_id", hospitalId).eq("injection_status", "pending").order("created_at").limit(6),
				db.from("hospital_vitals").select("id, created_at, pulse_bpm, spo2_percent, temperature_c").eq("hospital_id", hospitalId).gte("created_at", (/* @__PURE__ */ new Date(Date.now() - 4 * 36e5)).toISOString()).order("created_at")
			]);
			if (tri.error) throw tri.error;
			setStaff(st.data ?? null);
			if (st.data?.department_id) {
				const { data } = await db.from("hospital_departments").select("name").eq("id", st.data.department_id).maybeSingle();
				setDepartment(data?.name ?? null);
			}
			setTriage(tri.data ?? []);
			setOpenCount(open.count ?? 0);
			setAdmittedToday(adm.count ?? 0);
			setWards(wd.data ?? []);
			setMeds(md.data ?? []);
			setVitals(vt.data ?? []);
			setUpdatedAt(/* @__PURE__ */ new Date());
		} catch (e) {
			toast.error(e.message ?? "Could not load the nurse dashboard");
		} finally {
			setLoading(false);
		}
	}, [hospitalId, user]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => {
		if (!hospitalId) return;
		const ch = supabase.channel(`nurse-dash-${hospitalId}`).on("postgres_changes", {
			event: "*",
			schema: "public",
			table: "hospital_encounters",
			filter: `hospital_id=eq.${hospitalId}`
		}, () => void load()).subscribe();
		return () => {
			supabase.removeChannel(ch);
		};
	}, [hospitalId, load]);
	const occupancy = (0, import_react.useMemo)(() => {
		const total = wards.reduce((s, w) => s + (w.total_beds ?? 0), 0);
		const used = wards.reduce((s, w) => s + (w.occupied_beds ?? 0), 0);
		return {
			total,
			used,
			pct: total ? Math.round(used / total * 100) : 0
		};
	}, [wards]);
	const latest = vitals[vitals.length - 1] ?? null;
	const trend = vitals.filter((v) => v.pulse_bpm != null).map((v) => ({
		t: hhmm(v.created_at),
		hr: Number(v.pulse_bpm)
	}));
	const critical = triage.filter((r) => waitMin(r.created_at) >= 45).length + wards.filter((w) => w.total_beds && w.occupied_beds >= w.total_beds).length;
	const visible = triage.filter((r) => !search.trim() || [
		r.patient?.full_name,
		r.patient?.mrn,
		r.chief_complaint
	].some((v) => String(v ?? "").toLowerCase().includes(search.toLowerCase())));
	const submitVitals = async (sendToDoctor) => {
		if (!hospitalId) return;
		if (!form.patient) return toast.error("Choose a patient from the triage queue");
		const payload = {
			hospital_id: hospitalId,
			encounter_id: form.patient,
			notes: form.notes.trim() || null
		};
		for (const k of [
			"temperature_c",
			"pulse_bpm",
			"spo2_percent",
			"respiratory_rate",
			"pain_score"
		]) {
			const v = form[k];
			if (v !== "" && !isNaN(Number(v))) payload[k] = Number(v);
		}
		if (form.bp) {
			const [s, d] = form.bp.split("/").map((x) => Number(x.trim()));
			if (!isNaN(s)) payload.systolic_bp = s;
			if (!isNaN(d)) payload.diastolic_bp = d;
		}
		setBusy(true);
		try {
			const { error } = await db.from("hospital_vitals").insert(payload);
			if (error) throw error;
			if (sendToDoctor) {
				const { error: e2 } = await db.from("hospital_encounters").update({
					stage: "doctor",
					status: "open"
				}).eq("id", form.patient).eq("hospital_id", hospitalId);
				if (e2) throw e2;
			}
			toast.success(sendToDoctor ? "Vitals saved and patient sent to doctor" : "Vitals saved");
			setForm({ ...EMPTY });
			load();
		} catch (e) {
			toast.error(e.message);
		} finally {
			setBusy(false);
		}
	};
	if (ctx.loading || loading && hospitalId && !triage.length && !wards.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-7 w-7 animate-spin text-primary" })
	});
	if (!hospitalId) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background p-6 text-center text-muted-foreground",
		children: "Your account isn't linked to a hospital yet. Ask your hospital administrator to add you as staff."
	});
	const nurseName = staff?.full_name || user?.user_metadata?.full_name || user?.email || "Nurse";
	const card = "rounded-2xl border border-border bg-card shadow-sm";
	const field = "w-full rounded-lg border border-border bg-muted/50 px-3 py-2 text-sm outline-none focus:border-primary";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-muted p-3 sm:p-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-[1400px] overflow-hidden rounded-3xl bg-background shadow-xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex flex-wrap items-center gap-4 bg-primary px-5 py-5 text-primary-foreground sm:px-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [logoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: logoUrl,
							alt: ctx.hospital?.name ?? "Hospital logo",
							className: "h-12 w-12 rounded-lg bg-card object-contain p-1"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex h-12 w-12 items-center justify-center rounded-lg bg-primary-foreground/15",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeartPulse, { className: "h-6 w-6 text-accent" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xl font-bold uppercase tracking-wide sm:text-2xl",
							children: ctx.hospital?.name || "Hospital"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs font-medium uppercase tracking-[0.2em] text-primary-foreground/80",
							children: "Nurse Dashboard"
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ml-auto flex flex-wrap items-center gap-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2 rounded-lg bg-primary-foreground/10 px-3 py-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: search,
										onChange: (e) => setSearch(e.target.value),
										placeholder: "Search patient...",
										className: "w-40 bg-transparent text-sm outline-none placeholder:text-primary-foreground/60"
									}),
									search && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => setSearch(""),
										"aria-label": "Clear search",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => document.getElementById("triage-queue")?.scrollIntoView({ behavior: "smooth" }),
								className: "relative",
								"aria-label": "Patients waiting",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "h-6 w-6" }), triage.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "absolute -right-2 -top-2 rounded-full bg-destructive px-1.5 text-[10px] font-bold text-destructive-foreground",
									children: triage.length
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-right",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-semibold",
									children: nurseName
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs text-primary-foreground/80",
									children: ["On Duty • Staff No. ", staff?.staff_code || "—"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex h-11 w-11 items-center justify-center rounded-full bg-accent font-bold text-accent-foreground",
								children: initials(nurseName)
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-5 p-4 sm:p-6 lg:grid-cols-[1fr_1.4fr_1.2fr]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `${card} p-5`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mb-3 text-sm font-medium uppercase tracking-wide text-muted-foreground",
									children: "Navigation"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-1",
									children: [
										{
											label: "Dashboard",
											icon: LayoutGrid,
											go: () => window.scrollTo({
												top: 0,
												behavior: "smooth"
											}),
											active: true
										},
										{
											label: "Patients",
											icon: Users,
											go: () => navigate({ to: "/hospital-patients" })
										},
										{
											label: "Triage",
											icon: Flag,
											go: () => navigate({ to: "/hospital-nurse" })
										},
										{
											label: "Vitals Entry",
											icon: HeartPulse,
											go: () => document.getElementById("vitals-form")?.scrollIntoView({ behavior: "smooth" })
										},
										{
											label: "Medications",
											icon: Pill,
											go: () => navigate({ to: "/hospital-injections" })
										},
										{
											label: "Ward Management",
											icon: BedDouble,
											go: () => navigate({ to: "/hospital-wards" })
										},
										{
											label: "Patient Monitoring",
											icon: Heart,
											go: () => navigate({ to: "/hospital-icu" })
										},
										{
											label: "Tasks",
											icon: ListChecks,
											go: () => document.getElementById("nurse-tasks")?.scrollIntoView({ behavior: "smooth" })
										},
										{
											label: "Reports",
											icon: FileText,
											go: () => navigate({ to: "/hospital-injections" })
										}
									].map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: l.go,
										className: `flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium ${l.active ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `flex h-8 w-8 items-center justify-center rounded-lg ${l.active ? "bg-white/20" : [
												"bg-vivid-teal",
												"bg-vivid-amber",
												"bg-vivid-violet",
												"bg-vivid-rose",
												"bg-vivid-sky"
											][l.label.length % 5]}`,
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(l.icon, { className: "h-4 w-4" })
										}), l.label]
									}, l.label))
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-vivid-teal p-5 shadow-lg",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/my-profile",
											"aria-label": "Change profile photo",
											children: avatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: avatarUrl,
												alt: "",
												className: "h-14 w-14 rounded-full object-cover ring-4 ring-white/30"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex h-14 w-14 items-center justify-center rounded-full bg-accent text-lg font-bold text-accent-foreground ring-4 ring-white/30",
												children: initials(nurseName)
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs opacity-80",
												children: "My Shift"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-semibold",
												children: nurseName
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs opacity-80",
												children: department || "Nursing"
											})
										] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-3 flex flex-wrap gap-2 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "rounded-md bg-white/20 px-2 py-1",
											children: ["Staff No: ", staff?.staff_code || "—"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "rounded-md bg-white/20 px-2 py-1",
											children: ["Dept: ", department || "Nursing"]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/my-profile",
										className: "mt-4 block rounded-lg bg-accent py-2 text-center text-sm font-semibold text-accent-foreground hover:opacity-90",
										children: "View Profile"
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-2 gap-3 sm:grid-cols-4",
								children: [
									{
										label: "Patients Under Care",
										value: openCount,
										sub: `+${admittedToday} admitted today`,
										cls: "bg-vivid-teal",
										icon: UserRound,
										to: "/hospital-patients"
									},
									{
										label: "Pending Vitals",
										value: triage.length,
										sub: "In triage",
										cls: "bg-vivid-amber",
										icon: HeartPulse,
										to: "/hospital-nurse"
									},
									{
										label: "Meds Due",
										value: meds.length,
										sub: meds[0] ? `Next: ${meds[0].medication}` : "None pending",
										cls: "bg-vivid-violet",
										icon: Syringe,
										to: "/hospital-injections"
									},
									{
										label: "Critical Alerts",
										value: critical,
										sub: "High priority",
										cls: "bg-vivid-rose",
										icon: TriangleAlert,
										to: "/hospital-nurse"
									}
								].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: m.to,
									className: `relative block overflow-hidden rounded-2xl p-4 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl ${m.cls}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(m.icon, { className: "absolute -right-2 -top-2 h-14 w-14 opacity-20" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-xs font-semibold opacity-90",
											children: m.label
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-3xl font-extrabold",
											children: m.value
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-1 flex items-center gap-1 truncate text-[11px] opacity-90",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(m.icon, { className: "h-3 w-3 shrink-0" }), m.sub]
										})
									]
								}, m.label))
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								id: "triage-queue",
								className: `${card} p-5`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
											className: "flex items-center gap-2 text-lg font-bold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-6 w-1.5 rounded-full bg-vivid-rose" }), "Triage Queue"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-muted-foreground",
											children: ["Updated ", hhmm(updatedAt.toISOString())]
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex gap-2",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => void load(),
												className: "rounded-lg border border-border p-2 hover:bg-muted",
												"aria-label": "Refresh",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `h-4 w-4 ${loading ? "animate-spin" : ""}` })
											})
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-3 divide-y divide-border",
										children: [visible.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "py-6 text-center text-sm text-muted-foreground",
											children: "No patients waiting for triage."
										}), visible.map((r) => {
											const w = waitMin(r.created_at);
											const pr = priority(w);
											const a = age(r.patient?.date_of_birth);
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => setForm((f) => ({
													...f,
													patient: r.id
												})),
												className: `flex w-full items-center gap-3 py-3 text-left hover:bg-muted/50 ${form.patient === r.id ? "bg-muted" : ""}`,
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: `rounded px-2 py-0.5 text-[10px] font-bold ${pr.cls}`,
														children: pr.label
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "min-w-0 flex-1",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "truncate text-sm font-semibold",
															children: [
																r.patient?.full_name,
																" — ",
																r.chief_complaint || "No complaint"
															]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "text-xs text-muted-foreground",
															children: [
																r.patient?.mrn,
																a != null ? ` • Age ${a}` : "",
																" • Wait: ",
																w,
																"m"
															]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-xs text-muted-foreground",
														children: hhmm(r.created_at)
													})
												]
											}, r.id);
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										id: "vitals-form",
										className: "mt-5 border-t border-border pt-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
												className: "flex items-center gap-2 text-lg font-bold",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-6 w-1.5 rounded-full bg-vivid-sky" }), "Vitals Entry Form"]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mb-3 text-xs text-muted-foreground",
												children: "Record latest patient vitals"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "grid grid-cols-[1fr_1.3fr] items-center gap-x-4 gap-y-2 text-sm",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "Patient" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
														className: field,
														value: form.patient,
														onChange: (e) => setForm({
															...form,
															patient: e.target.value
														}),
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "",
															children: "Select from triage queue"
														}), triage.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
															value: r.id,
															children: [
																r.patient?.full_name,
																" (",
																r.patient?.mrn,
																")"
															]
														}, r.id))]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "Temperature (°C)" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														className: field,
														inputMode: "decimal",
														placeholder: "37.2",
														value: form.temperature_c,
														onChange: (e) => setForm({
															...form,
															temperature_c: e.target.value
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "Heart Rate (bpm)" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														className: field,
														inputMode: "numeric",
														placeholder: "82",
														value: form.pulse_bpm,
														onChange: (e) => setForm({
															...form,
															pulse_bpm: e.target.value
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "Blood Pressure" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														className: field,
														placeholder: "120/80",
														value: form.bp,
														onChange: (e) => setForm({
															...form,
															bp: e.target.value
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "SpO₂ (%)" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														className: field,
														inputMode: "numeric",
														placeholder: "96",
														value: form.spo2_percent,
														onChange: (e) => setForm({
															...form,
															spo2_percent: e.target.value
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "Resp Rate (bpm)" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														className: field,
														inputMode: "numeric",
														placeholder: "18",
														value: form.respiratory_rate,
														onChange: (e) => setForm({
															...form,
															respiratory_rate: e.target.value
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { children: "Pain Scale (0-10)" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
														className: field,
														value: form.pain_score,
														onChange: (e) => setForm({
															...form,
															pain_score: e.target.value
														}),
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: "",
															children: "—"
														}), Array.from({ length: 11 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
															value: i,
															children: i
														}, i))]
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "mt-3 block text-sm",
												children: "Notes"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
												rows: 2,
												className: field,
												placeholder: "Enter notes, symptoms, observations...",
												value: form.notes,
												onChange: (e) => setForm({
													...form,
													notes: e.target.value
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-3 grid grid-cols-[1fr_1.4fr] gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													onClick: () => setForm({ ...EMPTY }),
													className: "rounded-lg bg-muted py-2.5 text-sm font-semibold",
													children: "Clear"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													disabled: busy,
													onClick: () => void submitVitals(true),
													className: "flex items-center justify-center gap-1 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SendHorizontal, { className: "h-4 w-4" }), "Submit Vitals"]
												})]
											})
										]
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `${card} space-y-6 p-5`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
										className: "flex items-center gap-2 text-lg font-bold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-6 w-1.5 rounded-full bg-vivid-teal" }), "Ward Management"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Occupancy Overview"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-3 flex justify-between text-sm font-semibold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Total Occupancy" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											occupancy.used,
											"/",
											occupancy.total,
											" Beds • ",
											occupancy.pct,
											"%"
										] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-1 h-2.5 rounded-full bg-muted",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-2.5 rounded-full bg-vivid-teal",
											style: { width: `${occupancy.pct}%` }
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-3 space-y-2",
										children: [wards.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-muted-foreground",
											children: "No wards set up yet."
										}), wards.map((w) => {
											const full = w.total_beds && w.occupied_beds >= w.total_beds;
											const tight = !full && w.total_beds && w.occupied_beds / w.total_beds >= .8;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
												to: "/hospital-wards",
												className: "flex items-center justify-between text-sm hover:underline",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													w.ward_name,
													" – ",
													w.occupied_beds ?? 0,
													"/",
													w.total_beds ?? 0,
													" Beds"
												] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `rounded px-2 py-0.5 text-[11px] font-semibold ${full ? "bg-destructive text-destructive-foreground" : tight ? "bg-accent text-accent-foreground" : "bg-primary/15 text-primary"}`,
													children: full ? "Full" : tight ? "Critical" : "Available"
												})]
											}, w.id);
										})]
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
										className: "flex items-center gap-2 text-lg font-bold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-6 w-1.5 rounded-full bg-vivid-violet" }), "Medication Administration"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Upcoming & Due Medications"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-3 space-y-3",
										children: [meds.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-muted-foreground",
											children: "No injections or IV medicines due."
										}), meds.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-4 w-4 shrink-0 text-muted-foreground" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0 flex-1 text-sm",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "truncate font-semibold",
														children: [m.medication, m.dosage ? ` — ${m.dosage}` : ""]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "truncate text-xs text-muted-foreground",
														children: [
															m.encounter?.patient?.full_name ?? "Patient",
															" • ",
															m.route || "—",
															" • ",
															m.frequency || ""
														]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													onClick: () => navigate({ to: "/hospital-injections" }),
													className: `rounded-lg px-3 py-1.5 text-xs font-semibold ${i === 0 ? "bg-primary text-primary-foreground" : "border border-primary text-primary"}`,
													children: "Administer"
												})
											]
										}, m.id))]
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
										className: "flex items-center gap-2 text-lg font-bold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-6 w-1.5 rounded-full bg-vivid-sky" }), "Patient Monitoring"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-primary",
										children: "Latest recorded vitals • last 4 hours"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-2 grid grid-cols-3 text-sm",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs text-muted-foreground",
												children: "Heart Rate"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "font-semibold",
												children: [latest?.pulse_bpm ?? "—", " bpm"]
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs text-muted-foreground",
												children: "SpO₂"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "font-semibold",
												children: [latest?.spo2_percent ?? "—", "%"]
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs text-muted-foreground",
												children: "Temp"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "font-semibold",
												children: [latest?.temperature_c ?? "—", "°C"]
											})] })
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-2 h-20",
										children: trend.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
											width: "100%",
											height: "100%",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
												data: trend,
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
														dataKey: "t",
														hide: true
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
														type: "monotone",
														dataKey: "hr",
														stroke: "var(--primary)",
														fill: "var(--primary)",
														fillOpacity: .15
													})
												]
											})
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "pt-6 text-center text-xs text-muted-foreground",
											children: "Not enough readings for a trend yet."
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs text-muted-foreground",
										children: "HR Trend — Last 4h"
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									id: "nurse-tasks",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
										className: "flex items-center gap-2 text-lg font-bold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-6 w-1.5 rounded-full bg-vivid-amber" }), "Upcoming Tasks"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-2 space-y-2",
										children: [
											triage.length === 0 && meds.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm text-muted-foreground",
												children: "No pending tasks."
											}),
											triage.slice(0, 3).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => setForm((f) => ({
													...f,
													patient: r.id
												})),
												className: "flex w-full items-start gap-2 text-left text-sm",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquareCheckBig, { className: "mt-0.5 h-4 w-4 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "font-semibold",
													children: ["Record vitals — ", r.patient?.full_name]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-xs text-muted-foreground",
													children: [
														"Waiting ",
														waitMin(r.created_at),
														" min"
													]
												})] })]
											}, r.id)),
											meds.slice(0, 2).map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
												to: "/hospital-injections",
												className: "flex items-start gap-2 text-sm",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquareCheckBig, { className: "mt-0.5 h-4 w-4 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "font-semibold",
													children: ["Give ", m.medication]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-xs text-muted-foreground",
													children: m.encounter?.patient?.full_name ?? "Patient"
												})] })]
											}, m.id))
										]
									})]
								})
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
					className: "border-t border-border bg-muted/50 py-3 text-center text-xs text-muted-foreground",
					children: [
						ctx.hospital?.name || "Hospital",
						" Nurse Station • Last sync ",
						hhmm(updatedAt.toISOString())
					]
				})
			]
		})
	});
}
//#endregion
export { NurseDashboard as component };
