import type { ErrorComponentProps } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, useRef, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Toaster } from "@/components/ui/sonner";
import { TopBar } from "@/components/TopBar";
import { AuthProvider } from "@/hooks/use-auth";
import { CookieConsent } from "@/components/cookie-consent";
import { AccessibilityProvider } from "@/hooks/use-accessibility";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "D-Coramed Telemedicine — Nigeria's NDPA-Compliant Care Marketplace" },
      { name: "description", content: "Book NDPA-compliant online consultations with MDCN-verified Nigerian doctors and licensed hospitals. Secure Paystack payments. Operated by Dan Logic Web Solutions." },
      { name: "author", content: "Dan Logic Web Solutions" },
      { name: "theme-color", content: "#0F172A" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: "D-Coramed" },
      { name: "google-site-verification", content: "zF9hqNRNjwiBg7K8DxXSTCWWmPuEOofjbYUfyZk9HYM" },
      { name: "google-site-verification", content: "LOe5VyDMdeyDBSN5MIz4I7AZPBUBMericf9oMubwS3w" },
      { property: "og:title", content: "D-Coramed Telemedicine — Nigeria's NDPA-Compliant Care Marketplace" },
      { property: "og:description", content: "Book NDPA-compliant online consultations with MDCN-verified Nigerian doctors and licensed hospitals. Secure Paystack payments. Operated by Dan Logic Web Solutions." },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "D-Coramed" },
      { property: "og:url", content: "https://www.dcoramed.com/" },
      { property: "og:image", content: "https://prchsvhvcjfhkfcpincq.supabase.co/storage/v1/object/public/public-images/og-team.jpg" },
      { property: "og:image:secure_url", content: "https://prchsvhvcjfhkfcpincq.supabase.co/storage/v1/object/public/public-images/og-team.jpg" },
      { property: "og:image:type", content: "image/jpeg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "D-Coramed Telemedicine — Nigeria's NDPA-Compliant Care Marketplace" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "D-Coramed Telemedicine — Nigeria's NDPA-Compliant Care Marketplace" },
      { name: "twitter:description", content: "Book NDPA-compliant online consultations with MDCN-verified Nigerian doctors and licensed hospitals. Secure Paystack payments. Operated by Dan Logic Web Solutions." },
      { name: "twitter:image", content: "https://prchsvhvcjfhkfcpincq.supabase.co/storage/v1/object/public/public-images/og-team.jpg" },
      { name: "twitter:image:alt", content: "D-Coramed Telemedicine" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "manifest", href: "/manifest.json" },
      { rel: "icon", href: "/icons/icon-192.png", type: "image/png", sizes: "192x192" },
      { rel: "apple-touch-icon", href: "/icons/icon-512.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" },
    ],
    // ✅ PAYSTACK - loads on every page so patient Pay works
    scripts: [
      { src: "https://js.paystack.co/v1/inline.js" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
        {/* ✅ PAYSTACK INLINE - direct script tag, backup if head scripts don't load */}
        <script src="https://js.paystack.co/v1/inline.js"></script>
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const mainRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    mainRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);

  // ✅ PAYSTACK - ensure it is loaded even if head script was blocked
  useEffect(() => {
    if ((window as any).PaystackPop) return;
    if (document.querySelector('script[src="https://js.paystack.co/v1/inline.js"]')) return;
    const s = document.createElement("script");
    s.src = "https://js.paystack.co/v1/inline.js";
    s.async = true;
    document.head.appendChild(s);
  }, []);

  // Manifest-only installability needs no worker; retire the old app-shell worker.
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      void navigator.serviceWorker.getRegistrations().then(async (registrations) => {
        await Promise.allSettled(registrations.filter((registration) =>
          [registration.active, registration.waiting, registration.installing].some((worker) =>
            worker && new URL(worker.scriptURL).origin === window.location.origin && new URL(worker.scriptURL).pathname === '/sw.js'
          )
        ).map((registration) => registration.unregister()));
      }).catch(() => {});
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AccessibilityProvider>
        <AuthProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          >
            Skip to main content
          </a>
          <TopBar />
          <div
            id="main-content"
            ref={mainRef}
            tabIndex={-1}
            className="outline-none"
          >
            <Outlet />
          </div>
          <div aria-live="polite" aria-atomic="true" className="sr-only">
            {`Navigated to ${pathname}`}
          </div>
          <Toaster position="top-center" richColors closeButton />
          <CookieConsent />
        </AuthProvider>
      </AccessibilityProvider>
    </QueryClientProvider>
  );
}
