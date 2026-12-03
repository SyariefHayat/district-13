import * as React from "react";
import {
  IconCheck,
  IconDeviceLaptop,
  IconInfoCircle,
  IconShieldLock,
  IconUsers,
} from "@tabler/icons-react";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { UserItem } from "../data/userData";

interface UserStatsCardsProps {
  users: UserItem[];
  isLoading?: boolean;
}

export function UserStatsCards({ users, isLoading }: UserStatsCardsProps) {
  const metrics = React.useMemo(() => {
    const totalUsers = users.length;
    const activeCount = users.filter((u) => u.isActive).length;
    const cashierCount = users.filter((u) => u.role === "CASHIER").length;
    const adminCount = users.filter((u) => u.role === "ADMIN").length;
    const ownerCount = users.filter((u) => u.role === "OWNER").length;
    const adminOwnerCount = adminCount + ownerCount;

    const activeShare =
      totalUsers > 0 ? ((activeCount / totalUsers) * 100).toFixed(1) : "0";
    const cashierShare =
      totalUsers > 0 ? ((cashierCount / totalUsers) * 100).toFixed(1) : "0";

    return {
      totalUsers,
      activeCount,
      cashierCount,
      adminCount,
      ownerCount,
      adminOwnerCount,
      activeShare,
      cashierShare,
    };
  }, [users]);

  const kpis = [
    {
      label: "Total Karyawan",
      value: `${metrics.totalUsers} staf`,
      description: "Seluruh staf terdaftar",
      tooltip: "Jumlah seluruh akun pengguna yang terdaftar di sistem.",
      icon: IconUsers,
    },
    {
      label: "Karyawan Aktif",
      value: `${metrics.activeCount} staf`,
      description: `${metrics.activeShare}% dari total staf`,
      tooltip: "Jumlah karyawan dengan status akun aktif.",
      icon: IconCheck,
    },
    {
      label: "Staf Kasir",
      value: `${metrics.cashierCount} kasir`,
      description: `${metrics.cashierShare}% staf operasional POS`,
      tooltip: "Jumlah akun kasir yang mengoperasikan sistem POS.",
      icon: IconDeviceLaptop,
    },
    {
      label: "Akses Manajerial",
      value: `${metrics.adminOwnerCount} staf`,
      description: `${metrics.adminCount} ADMIN, ${metrics.ownerCount} OWNER`,
      tooltip: "Jumlah akun administrator dan pemilik dengan akses manajerial.",
      icon: IconShieldLock,
    },
  ];

  return (
    <TooltipProvider>
      <div className="grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-none dark:*:data-[slot=card]:bg-card">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} className="@container/card">
              <CardHeader className="min-w-0">
                <CardDescription className="flex min-w-0 items-center gap-2">
                  <Icon className="size-4 shrink-0" />
                  <span className="truncate">{kpi.label}</span>
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <button
                          type="button"
                          aria-label={`Informasi ${kpi.label}`}
                          className="ml-auto inline-flex shrink-0 cursor-help items-center text-muted-foreground/70 transition-colors hover:text-foreground"
                        >
                          <IconInfoCircle className="size-4" />
                        </button>
                      }
                    />
                    <TooltipContent side="top" className="max-w-60 text-pretty">
                      {kpi.tooltip}
                    </TooltipContent>
                  </Tooltip>
                </CardDescription>
                <CardTitle
                  title={isLoading ? undefined : kpi.value}
                  className="truncate text-2xl font-semibold tabular-nums @[250px]/card:text-3xl"
                >
                  {isLoading ? <Skeleton className="h-8 w-36" /> : kpi.value}
                </CardTitle>
              </CardHeader>
              <CardFooter className="min-w-0 items-center gap-2 text-sm text-muted-foreground">
                {isLoading ? (
                  <Skeleton className="h-5 w-32" />
                ) : (
                  <span title={kpi.description} className="min-w-0 truncate">
                    {kpi.description}
                  </span>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </TooltipProvider>
  );
}
