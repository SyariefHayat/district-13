import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { NavUser } from "./NavUser";
import { ModeToggle } from "./ModeToggle";
import { IconBell, IconWifi, IconWifiOff } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { dashboardMenu } from "@/constants/dashboard-menu";
import { useConnectivity } from "@/context/connectivity-context";

type SiteHeaderProps = {
  isLoading?: boolean;
  breadcrumbTitle?: string | null;
  user: {
    name: string;
    role: string;
    onLogout: () => void;
  };
};

export function SiteHeader({
  user,
  isLoading,
  breadcrumbTitle,
}: SiteHeaderProps) {
  const { pathname } = useLocation();
  const { isOnline, checkConnectivity } = useConnectivity();
  const isAddProductPage = pathname === "/dashboard/products/new";
  const isProductEditPage =
    pathname === "/dashboard/products/edit" ||
    /^\/dashboard\/products\/[^/]+\/edit$/.test(pathname);
  const isProductDetailPage =
    /^\/dashboard\/products\/[^/]+$/.test(pathname) &&
    !isAddProductPage &&
    pathname !== "/dashboard/products/edit";
  const isProductListChildPage =
    isAddProductPage || isProductEditPage || isProductDetailPage;
  const directItem = dashboardMenu.find(
    (item) => "url" in item && item.url === pathname
  );
  const nestedItem = dashboardMenu.find(
    (item) =>
      "items" in item &&
      item.items.some(
        (subItem) =>
          subItem.url === pathname ||
          (isProductListChildPage && subItem.url === "/dashboard/products")
      )
  );
  const currentTitle =
    (isProductEditPage || isProductDetailPage ? breadcrumbTitle : undefined) ??
    (isAddProductPage
      ? "Tambah Produk"
      : isProductEditPage
        ? "Ubah Produk"
        : isProductDetailPage
          ? "Detail Produk"
          : undefined) ??
    directItem?.title ??
    (nestedItem && "items" in nestedItem
      ? nestedItem.items.find((item) => item.url === pathname)?.title
      : undefined) ??
    pathname.split("/").filter(Boolean).at(-1) ??
    "Ringkasan";

  return (
    <header className="sticky top-0 z-40 isolate flex h-(--header-height) shrink-0 items-center border-b bg-background after:pointer-events-none after:absolute after:inset-x-0 after:top-[calc(100%+1px)] after:h-4 after:bg-linear-to-b after:from-background after:to-transparent">
      <div className="flex w-full min-w-0 items-center gap-3 px-3 sm:px-4 lg:px-6">
        <SidebarTrigger className="size-auto shrink-0 cursor-pointer border-0 bg-transparent p-0 hover:bg-transparent dark:hover:bg-transparent" />
        <Separator orientation="vertical" className="h-5 shrink-0 my-auto" />

        <Breadcrumb className="min-w-0">
          <BreadcrumbList className="flex-nowrap">
            <BreadcrumbItem className="shrink-0">
              <Link
                to="/dashboard"
                data-slot="breadcrumb-link"
                className="transition-colors hover:text-foreground"
              >
                Dashboard
              </Link>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            {nestedItem && "items" in nestedItem && (
              <>
                <BreadcrumbItem className="hidden min-w-0 sm:inline-flex">
                  <span className="truncate">{nestedItem.title}</span>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden sm:block" />
              </>
            )}
            {isProductListChildPage && (
              <>
                <BreadcrumbItem className="hidden min-w-0 sm:inline-flex">
                  <Link
                    to="/dashboard/products"
                    data-slot="breadcrumb-link"
                    className="truncate transition-colors hover:text-foreground"
                  >
                    Produk
                  </Link>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden sm:block" />
              </>
            )}
            {isProductEditPage && (
              <>
                <BreadcrumbItem className="hidden min-w-0 sm:inline-flex">
                  <span>Edit</span>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden sm:block" />
              </>
            )}
            <BreadcrumbItem className="min-w-0">
              <BreadcrumbPage className="truncate">
                {currentTitle}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => void checkConnectivity()}
                    aria-label={
                      isOnline
                        ? "Terhubung ke server"
                        : "Koneksi terputus, klik untuk cek ulang"
                    }
                    className="shrink-0"
                  >
                    {isOnline ? (
                      <IconWifi className="size-4.5 text-emerald-500" />
                    ) : (
                      <IconWifiOff className="size-4.5 text-destructive" />
                    )}
                  </Button>
                }
              />
              <TooltipContent side="bottom">
                {isOnline
                  ? "Terhubung ke server"
                  : "Koneksi terputus — klik untuk cek ulang"}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Buka notifikasi"
                  className="shrink-0 relative"
                >
                  <IconBell className="size-4.5" />
                  <span
                    aria-hidden="true"
                    className="absolute top-0 right-0 flex size-2"
                  >
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-red-300 opacity-75" />
                    <span className="relative inline-flex size-2 rounded-full bg-red-400" />
                  </span>
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="w-72" sideOffset={8}>
              <DropdownMenuGroup>
                <DropdownMenuLabel>Notifikasi</DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <div className="px-3 py-8 text-center">
                <p className="text-sm font-medium">Tidak ada notifikasi</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Notifikasi terbaru akan muncul di sini.
                </p>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
          <ModeToggle />
          <Separator
            orientation="vertical"
            className="h-5 shrink-0 my-auto mr-2"
          />
          {isLoading ? (
            <Skeleton className="size-8 rounded-full" />
          ) : (
            <NavUser user={user} />
          )}
        </div>
      </div>
    </header>
  );
}
