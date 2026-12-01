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
import { IconHelp, IconSettings } from "@tabler/icons-react";

const footerItems = [
  { title: "Pengaturan", url: "/dashboard/settings", icon: IconSettings },
  { title: "Pusat Bantuan", url: "/dashboard/help", icon: IconHelp },
];

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <Link
              to="/dashboard"
              className="flex items-center justify-center my-2"
            >
              <img
                src="/logo/logo.png"
                alt="District 13"
                className="h-9.25 w-auto object-contain"
              />
            </Link>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain />
      </SidebarContent>
      <SidebarFooter>
        <NavSecondary items={footerItems} />
      </SidebarFooter>
    </Sidebar>
  );
}
