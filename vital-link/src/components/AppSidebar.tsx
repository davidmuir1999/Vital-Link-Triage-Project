"use client";

import {
  Activity,
  LayoutDashboard,
  Bed,
  BedDouble,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "./ui/sidebar";
import LogoutButton from "./LogoutButton";
import { Session } from "next-auth";
import { roleLabel } from "../lib/format";

// Mirrors the route permissions enforced in proxy.ts.
const navItems = [
  { title: "Overview", url: "/dashboard", icon: LayoutDashboard, roles: null },
  { title: "Triage admission", url: "/triage", icon: Activity, roles: ["TRIAGE_NURSE"] },
  { title: "Bed bureau", url: "/ops", icon: Bed, roles: ["SITE_MANAGER"] },
  { title: "Wards", url: "/ward", icon: BedDouble, roles: ["DOCTOR", "WARD_NURSE"] },
  { title: "Cleaning", url: "/cleaning", icon: Sparkles, roles: ["CLEANER"] },
];

export function AppSidebar({ session }: { session: Session | null }) {
  const pathname = usePathname();
  const role = session?.user?.role;
  const name = session?.user?.name ?? "Staff member";
  const visibleItems = navItems.filter(
    (item) => !item.roles || (role && item.roles.includes(role))
  );

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-14 justify-center border-b px-2">
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-foreground"
        >
          <Activity className="size-4 shrink-0 text-primary" strokeWidth={2.25} />
          <span className="truncate text-sm font-semibold group-data-[collapsible=icon]:hidden">
            Vital Link
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {visibleItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    tooltip={item.title}
                    isActive={pathname.startsWith(item.url)}
                  >
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t p-2">
        <div className="flex items-center gap-2.5 px-1 py-1">
          <span
            aria-hidden
            className="flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-medium text-secondary-foreground"
          >
            {name[0]}
          </span>
          <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
            <p className="truncate text-sm font-medium text-foreground">{name}</p>
            <p className="truncate text-xs text-muted-foreground">{roleLabel(role)}</p>
          </div>
        </div>
        <LogoutButton />
      </SidebarFooter>
    </Sidebar>
  );
}
