import { Link, useLocation } from "@tanstack/react-router";
import {
  BedDouble,
  Building2,
  CheckCircle2,
  EyeIcon,
  History,
  LayoutDashboard,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

export const appSidebar = {
  hospital_doctor: [],
};

export function AppSidebar() {
  const location = useLocation();

  return (
    <Sidebar side="left" variant="sidebar" collapsible="offcanvas" className="border-r bg-sidebar">
      <SidebarContent className="bg-sidebar">
        {appSidebar.hospital_doctor.map((group: any) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item: any) => {
                  const Icon = item.icon;
                  const isActive =
                    location.pathname === item.to ||
                    location.pathname.startsWith(`${item.to}/`) ||
                    (item.search &&
                      (location.search as Record<string, string | undefined>)?.view ===
                        item.search.view);

                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild isActive={isActive} tooltip={item.title}>
                        <Link to={item.to} search={item.search}>
                          {Icon ? <Icon className="h-4 w-4" /> : null}
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  );
}
