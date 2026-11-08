import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const state = vi.hoisted(() => ({
  pathname: "/hospital-radiology",
  hospital: { loading: true, hospital: null as null | { id: string }, jobRole: null as null | string },
  effects: [] as Array<() => unknown>,
  navigate: vi.fn(),
  unauthorized: vi.fn(),
}));

vi.mock("react", async (importOriginal) => ({
  ...await importOriginal<typeof import("react")>(),
  useEffect: (effect: () => unknown) => { state.effects.push(effect); },
}));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => options,
  useNavigate: () => state.navigate,
  useRouterState: () => state.pathname,
  Outlet: () => <div>Workstation</div>,
}));
vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({ session: { user: { id: "radiographer-user" } }, user: { id: "radiographer-user" }, loading: false, primaryRole: "lab_admin", profile: null }),
  ROLE_LABEL: { lab_admin: "Laboratory" },
}));
vi.mock("@/hooks/use-hospital", () => ({ useHospital: () => state.hospital }));
vi.mock("@/hooks/use-hospital-account", () => ({ useHospitalAccount: () => ({ loading: state.hospital.loading, isHospital: true }) }));
vi.mock("@/components/ui/sidebar", () => ({ SidebarProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>, SidebarTrigger: () => null }));
vi.mock("@/components/workspace-navigation", () => ({ WorkspaceNavigationProvider: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock("@/components/app-sidebar", () => ({ AppSidebar: () => null }));
vi.mock("@/components/notification-bell", () => ({ NotificationBell: () => null }));
vi.mock("@/components/account-photo-dialog", () => ({ AccountPhotoDialog: () => null }));
vi.mock("@/components/profile-avatar", () => ({ ProfileAvatar: () => null }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
vi.mock("@/lib/session-guard", () => ({ ensureValidSession: vi.fn(), hardSignOut: vi.fn() }));
vi.mock("@/lib/auth-verify.functions", () => ({ verifyAuthSession: vi.fn() }));
vi.mock("sonner", () => ({ toast: { error: state.unauthorized, info: vi.fn() } }));

import { Route } from "./route";

function renderAndRunGuards() {
  const { component: Layout } = Route as unknown as { component: () => React.ReactNode };
  const markup = renderToStaticMarkup(<Layout />);
  state.effects.forEach((effect) => effect());
  return markup;
}

beforeEach(() => {
  vi.clearAllMocks();
  state.effects = [];
  state.hospital = { loading: true, hospital: null, jobRole: null };
});

describe("hospital workstation login guards", () => {
  it.each(["/hospital-radiology", "/hospital-lab"])("does not redirect %s while hospital membership loads", (path) => {
    state.pathname = path;
    renderAndRunGuards();
    expect(state.navigate).not.toHaveBeenCalled();
    expect(state.unauthorized).not.toHaveBeenCalled();
  });

  it("keeps a linked radiographer on radiology after loading", () => {
    state.pathname = "/hospital-radiology";
    state.hospital = { loading: false, hospital: { id: "hospital-a" }, jobRole: "radiographer" };
    expect(renderAndRunGuards()).toContain("Workstation");
    expect(state.navigate).not.toHaveBeenCalled();
  });

  it("still denies a radiographer access to the laboratory station", () => {
    state.pathname = "/hospital-lab";
    state.hospital = { loading: false, hospital: { id: "hospital-a" }, jobRole: "radiographer" };
    expect(renderAndRunGuards()).not.toContain("Workstation");
  });

  it("still redirects an unlinked lab account away from radiology once loading finishes", () => {
    state.pathname = "/hospital-radiology";
    state.hospital = { loading: false, hospital: null, jobRole: null };
    renderAndRunGuards();
    expect(state.navigate).toHaveBeenCalledWith({ to: "/hospital-lab", replace: true });
  });
});