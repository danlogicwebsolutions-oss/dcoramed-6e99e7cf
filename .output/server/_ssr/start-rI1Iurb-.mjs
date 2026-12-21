import { t as supabase } from "./client-OIWeQEun.mjs";
import { t as createMiddleware } from "./createMiddleware-B_4t7rW1.mjs";
import { t as renderErrorPage } from "./ssr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/start-rI1Iurb-.js
function dedupeSerializationAdapters(deduped, serializationAdapters) {
	for (let i = 0, len = serializationAdapters.length; i < len; i++) {
		const current = serializationAdapters[i];
		if (!deduped.has(current)) {
			deduped.add(current);
			if (current.extends) dedupeSerializationAdapters(deduped, current.extends);
		}
	}
}
var createStart = (getOptions) => {
	return {
		getOptions: async () => {
			const options = await getOptions();
			if (options.serializationAdapters) {
				const deduped = /* @__PURE__ */ new Set();
				dedupeSerializationAdapters(deduped, options.serializationAdapters);
				options.serializationAdapters = Array.from(deduped);
			}
			return options;
		},
		createMiddleware
	};
};
var attachSupabaseAuth = createMiddleware({ type: "function" }).client(async ({ next }) => {
	const { data } = await supabase.auth.getSession();
	const token = data.session?.access_token;
	return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
});
var package_default = {
	name: "tanstack_start_ts",
	"private": true,
	sideEffects: false,
	type: "module",
	scripts: {
		"prebuild": "node scripts/verify-images.js",
		"dev": "vite dev",
		"build": "vite build",
		"build:dev": "vite build --mode development",
		"preview": "vite preview",
		"lint": "eslint .",
		"format": "prettier --write .",
		"deps:guard": "node scripts/dependency-guard.mjs",
		"smoke": "node scripts/smoke-test.mjs",
		"verify": "bunx tsgo --noEmit && vite build && node scripts/smoke-test.mjs"
	},
	dependencies: {
		"@hookform/resolvers": "^5.2.2",
		"@lovable.dev/cloud-auth-js": "^1.1.2",
		"@lovable.dev/email-js": "0.3.1",
		"@lovable.dev/webhooks-js": "0.0.3",
		"@radix-ui/react-accordion": "^1.2.12",
		"@radix-ui/react-alert-dialog": "^1.1.15",
		"@radix-ui/react-aspect-ratio": "^1.1.8",
		"@radix-ui/react-avatar": "^1.1.11",
		"@radix-ui/react-checkbox": "^1.3.3",
		"@radix-ui/react-collapsible": "^1.1.12",
		"@radix-ui/react-context-menu": "^2.2.16",
		"@radix-ui/react-dialog": "^1.1.15",
		"@radix-ui/react-dropdown-menu": "^2.1.16",
		"@radix-ui/react-hover-card": "^1.1.15",
		"@radix-ui/react-label": "^2.1.8",
		"@radix-ui/react-menubar": "^1.1.16",
		"@radix-ui/react-navigation-menu": "^1.2.14",
		"@radix-ui/react-popover": "^1.1.15",
		"@radix-ui/react-progress": "^1.1.8",
		"@radix-ui/react-radio-group": "^1.3.8",
		"@radix-ui/react-scroll-area": "^1.2.10",
		"@radix-ui/react-select": "^2.2.6",
		"@radix-ui/react-separator": "^1.1.8",
		"@radix-ui/react-slider": "^1.3.6",
		"@radix-ui/react-slot": "^1.2.4",
		"@radix-ui/react-switch": "^1.2.6",
		"@radix-ui/react-tabs": "^1.1.13",
		"@radix-ui/react-toggle": "^1.1.10",
		"@radix-ui/react-toggle-group": "^1.1.11",
		"@radix-ui/react-tooltip": "^1.2.8",
		"@react-email/components": "^1.0.12",
		"@react-email/render": "^2.1.0",
		"@supabase/supabase-js": "^2.110.0",
		"@tailwindcss/vite": "^4.2.1",
		"@tanstack/react-query": "^5.101.1",
		"@tanstack/react-router": "1.170.41",
		"@tanstack/react-start": "1.168.60",
		"@tanstack/router-plugin": "1.168.42",
		"class-variance-authority": "^0.7.1",
		"clsx": "^2.1.1",
		"cmdk": "^1.1.1",
		"date-fns": "^4.1.0",
		"embla-carousel-react": "^8.6.0",
		"input-otp": "^1.4.2",
		"jspdf": "^4.2.1",
		"lucide-react": "^0.575.0",
		"qrcode.react": "^4.2.0",
		"react": "^19.2.0",
		"react-day-picker": "^9.14.0",
		"react-dom": "^19.2.0",
		"react-hook-form": "^7.71.2",
		"react-paystack": "^6.0.0",
		"react-resizable-panels": "^4.6.5",
		"recharts": "^2.15.4",
		"sonner": "^2.0.7",
		"tailwind-merge": "^3.5.0",
		"tailwindcss": "^4.2.1",
		"tw-animate-css": "^1.3.4",
		"vaul": "^1.1.2",
		"vite-tsconfig-paths": "^6.0.2",
		"zod": "^3.24.2"
	},
	devDependencies: {
		"@electric-sql/pglite": "^0.5.10",
		"@eslint/js": "^9.32.0",
		"@lovable.dev/vite-tanstack-config": "2.26.5",
		"@types/node": "^22.16.5",
		"@types/react": "^19.2.0",
		"@types/react-dom": "^19.2.0",
		"@vitejs/plugin-react": "^5.2.0",
		"@vitest/coverage-v8": "^4.1.10",
		"drizzle-kit": "^0.31.10",
		"drizzle-orm": "^0.45.2",
		"eslint": "^9.32.0",
		"eslint-config-prettier": "^10.1.1",
		"eslint-plugin-prettier": "^5.2.6",
		"eslint-plugin-react-hooks": "^5.2.0",
		"eslint-plugin-react-refresh": "^0.4.20",
		"globals": "^15.15.0",
		"nitro": "3.0.260603-beta",
		"postgres": "^3.4.9",
		"prettier": "^3.7.3",
		"typescript": "^5.8.3",
		"typescript-eslint": "^8.56.1",
		"vite": "^8.0.16",
		"vitest": "^4.1.10"
	},
	pnpm: { "overrides": { "entities": "4.5.0" } },
	overrides: {
		"js-yaml": "5.2.3",
		"dompurify": "3.4.17"
	},
	resolutions: {
		"js-yaml": "5.2.3",
		"dompurify": "3.4.17"
	}
};
/**
* Runtime dependency integrity check.
*
* Logs the versions of the security-sensitive dependencies actually resolved
* at runtime and warns loudly when they drift from the remediated baseline
* (e.g. a transitive resolution silently pulls a vulnerable js-yaml back in).
*/
var EXPECTED_VERSIONS = {
	"@tanstack/react-start": "1.168.34",
	"@tanstack/react-router": "1.170.18",
	"js-yaml": "5.2.3"
};
function declared(name) {
	const deps = {
		...package_default.dependencies,
		...package_default.devDependencies
	};
	return ((package_default.overrides ?? {})[name] ?? deps[name])?.replace(/^[\^~]/, "");
}
function lt(a, b) {
	const pa = a.split(".").map(Number), pb = b.split(".").map(Number);
	for (let i = 0; i < 3; i++) if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) < (pb[i] ?? 0);
	return false;
}
function checkDependencyIntegrity() {
	const resolved = {};
	const drift = [];
	for (const [name, expected] of Object.entries(EXPECTED_VERSIONS)) {
		const actual = declared(name) ?? null;
		resolved[name] = actual;
		if (!actual || lt(actual, expected)) drift.push({
			name,
			expected,
			actual
		});
	}
	return {
		ok: drift.length === 0,
		resolved,
		drift
	};
}
var reported = false;
/** Call once on startup. Safe on both server and client. */
function reportDependencyIntegrity() {
	if (reported) return;
	reported = true;
	const result = checkDependencyIntegrity();
	console.info("[integrity] resolved dependency versions", result.resolved);
	for (const d of result.drift) console.error(`[integrity] ALERT: ${d.name} resolved to ${d.actual ?? "missing"} but ${d.expected} or newer is required (known vulnerability remediation).`);
	return result;
}
var SECURITY_HEADERS = {
	"Content-Security-Policy": [
		"default-src 'self'",
		`script-src 'self' 'unsafe-inline' blob: https://js.paystack.co https://checkout.paystack.com https://cdn.gpteng.co`,
		"worker-src 'self' blob:",
		"child-src 'self' blob:",
		"manifest-src 'self'",
		"style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
		"font-src 'self' data: https://fonts.gstatic.com",
		"img-src 'self' data: blob: https:",
		"media-src 'self' blob: https:",
		"connect-src 'self' https: wss:",
		"frame-src 'self' https://checkout.paystack.com https://js.paystack.co",
		"frame-ancestors 'self' https://*.lovable.app https://*.lovable.dev https://lovable.dev",
		"form-action 'self' https://checkout.paystack.com",
		"base-uri 'self'",
		"object-src 'none'",
		"upgrade-insecure-requests",
		"report-uri /api/public/csp-report"
	].join("; "),
	"Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
	"X-Frame-Options": "SAMEORIGIN",
	"X-Content-Type-Options": "nosniff",
	"Referrer-Policy": "strict-origin-when-cross-origin",
	"Permissions-Policy": "camera=(self), microphone=(self), geolocation=(), payment=(self), interest-cohort=()",
	"Cross-Origin-Opener-Policy": "same-origin-allow-popups",
	"X-Permitted-Cross-Domain-Policies": "none"
};
function applySecurityHeaders(response) {
	if (!(response.headers.get("content-type") ?? "").includes("text/html")) return response;
	for (const [k, v] of Object.entries(SECURITY_HEADERS)) if (!response.headers.has(k)) response.headers.set(k, v);
	return response;
}
reportDependencyIntegrity();
var errorMiddleware = createMiddleware().server(async ({ request, next }) => {
	if (new URL(request.url).pathname.startsWith("/lovable/")) return next();
	try {
		return await next();
	} catch (error) {
		if (error != null && typeof error === "object" && "statusCode" in error) throw error;
		console.error(error);
		return new Response(renderErrorPage(), {
			status: 500,
			headers: { "content-type": "text/html; charset=utf-8" }
		});
	}
});
var securityHeadersMiddleware = createMiddleware().server(async ({ request, next }) => {
	if (new URL(request.url).pathname.startsWith("/lovable/")) return next();
	const result = await next();
	if (result instanceof Response) return applySecurityHeaders(result);
	if (result?.response instanceof Response) applySecurityHeaders(result.response);
	return result;
});
var startInstance = createStart(() => ({
	functionMiddleware: [attachSupabaseAuth],
	requestMiddleware: [securityHeadersMiddleware, errorMiddleware]
}));
//#endregion
export { startInstance };
