import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

import * as React from "react";
import { Link } from "react-router";
import { NavMain } from "./NavMain";
import { NavSecondary } from "./NavSecondary";
import { MenuSearch } from "./MenuSearch";
import { IconHelp, IconSettings } from "@tabler/icons-react";

const footerItems = [
  { title: "Pengaturan", url: "/dashboard/settings", icon: IconSettings },
  { title: "Pusat Bantuan", url: "/dashboard/help", icon: IconHelp },
];

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader className="relative z-20 bg-sidebar">
        <SidebarMenu>
          <SidebarMenuItem>
            <Link
              to="/dashboard"
              className="my-2 flex items-center justify-center"
            >
              <img
                src="/logo/logo.png"
                alt="District 13"
                className="h-9.25 w-auto object-contain"
              />
            </Link>
          </SidebarMenuItem>
        </SidebarMenu>
        <div className="relative z-10 mt-3 px-2 after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-4 after:bg-linear-to-b after:from-sidebar after:to-transparent">
          <MenuSearch />
        </div>
      </SidebarHeader>
      <SidebarContent className="relative overflow-hidden">
        <div className="no-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto">
          <NavMain />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-4 bg-linear-to-t from-sidebar to-transparent"
        />
      </SidebarContent>
      <SidebarFooter>
        <NavSecondary items={footerItems} />
      </SidebarFooter>
    </Sidebar>
  );
}
