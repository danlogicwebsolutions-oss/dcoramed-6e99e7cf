import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-OIWeQEun.mjs";
import { w as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { i as useAuth } from "./use-auth-Bhzgy-hn.mjs";
import { t as Button } from "./button-0vKodnUi.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { Gn as Camera, Gt as Key, Mt as Lock, Pt as LoaderCircle, hr as ArrowLeft } from "../_libs/lucide-react.mjs";
import { t as Input } from "./input-CGw-VJAt.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as useHospital } from "./use-hospital-BZOZAwVE.mjs";
import { t as useMyAvatar } from "./use-my-avatar-efW0s77M.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/my-profile-ByGCPhdF.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function MyProfile() {
	const { user } = useAuth();
	const ctx = useHospital();
	const router = useRouter();
	const { url, busy, upload } = useMyAvatar();
	const input = (0, import_react.useRef)(null);
	const name = user?.user_metadata?.full_name ?? user?.email ?? "Staff";
	const [currentPass, setCurrentPass] = (0, import_react.useState)("");
	const [newPass, setNewPass] = (0, import_react.useState)("");
	const [confirmPass, setConfirmPass] = (0, import_react.useState)("");
	const [changingPassword, setChangingPassword] = (0, import_react.useState)(false);
	const [passwordError, setPasswordError] = (0, import_react.useState)(null);
	const onFile = async (f) => {
		if (!f) return;
		try {
			await upload(f);
			toast.success("Profile photo updated");
		} catch (e) {
			toast.error(e instanceof Error ? e.message : "Upload failed");
		}
	};
	const changePassword = async () => {
		if (!currentPass || !newPass) return toast.error("Enter both current and new password");
		if (newPass.length < 6) return toast.error("Password must be at least 6 characters");
		if (newPass !== confirmPass) return toast.error("Passwords do not match");
		setChangingPassword(true);
		setPasswordError(null);
		try {
			const { error } = await supabase.auth.updateUser({
				password: newPass,
				current_password: currentPass
			});
			if (error) return toast.error(error.message ?? "Failed to change password");
			toast.success("Password changed successfully!");
			setCurrentPass("");
			setNewPass("");
			setConfirmPass("");
			setChangingPassword(false);
		} catch (e) {
			const msg = e instanceof Error ? e.message : "Failed to change password";
			setPasswordError(msg);
			toast.error(msg);
			setChangingPassword(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "ghost",
				onClick: () => router.history.back(),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "mr-1 h-4 w-4" }), "Back"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto mt-6 max-w-md rounded-2xl bg-vivid-teal p-8 text-center shadow-lg",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative mx-auto h-32 w-32",
						children: [url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: url,
							alt: "Profile",
							className: "h-32 w-32 rounded-full object-cover ring-4 ring-white/40"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex h-32 w-32 items-center justify-center rounded-full bg-accent text-4xl font-bold text-accent-foreground ring-4 ring-white/40",
							children: name.slice(0, 2).toUpperCase()
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => input.current?.click(),
							className: "absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-foreground shadow",
							"aria-label": "Change photo",
							children: busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "h-5 w-5" })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-4 text-xl font-bold",
						children: name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm opacity-80",
						children: ctx.hospital?.name ?? ""
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: input,
						type: "file",
						accept: "image/*",
						className: "hidden",
						onChange: (e) => void onFile(e.target.files?.[0])
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						disabled: busy,
						onClick: () => input.current?.click(),
						className: "mt-6 w-full bg-accent text-accent-foreground hover:bg-accent/90",
						children: url ? "Change profile photo" : "Upload profile photo"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto mt-8 max-w-md rounded-2xl bg-white border border-slate-200 shadow-sm p-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 mb-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-4 w-4 text-slate-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-bold",
							children: "Change Password"
						})]
					}),
					passwordError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "bg-red-50 border border-red-200 rounded-md p-3 mb-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-red-800",
							children: passwordError
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Current Password" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "password",
								required: true,
								value: currentPass,
								onChange: (e) => setCurrentPass(e.target.value),
								placeholder: "Enter your current password",
								className: "mt-1"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "New Password" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "password",
								required: true,
								value: newPass,
								onChange: (e) => setNewPass(e.target.value),
								placeholder: "Enter new password (min. 6 chars)",
								className: "mt-1"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Confirm New Password" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "password",
								required: true,
								value: confirmPass,
								onChange: (e) => setConfirmPass(e.target.value),
								placeholder: "Confirm new password",
								className: "mt-1"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								disabled: busy || changingPassword,
								onClick: () => void changePassword(),
								className: "w-full mt-2",
								children: [changingPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 mr-2 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Key, { className: "h-4 w-4 mr-2" }), changingPassword ? "Saving..." : "Update Password"]
							})
						]
					})
				]
			})
		]
	});
}
//#endregion
export { MyProfile as component };
