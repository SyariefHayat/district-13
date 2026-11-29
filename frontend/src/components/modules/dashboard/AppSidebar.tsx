import * as React from "react";
import { IconHelp, IconSettings } from "@tabler/icons-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

import { NavMain } from "./NavMain";
import { NavSecondary } from "./NavSecondary";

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
            <a href="#" className="flex items-center justify-center my-2">
              <img
                src="/logo/logo.png"
                alt="District 13"
                className="h-9.25 w-auto object-contain"
              />
            </a>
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
