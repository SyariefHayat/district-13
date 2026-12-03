import {
  IconCheck,
  IconCoins,
  IconEyeOff,
  IconInfoCircle,
  IconLayersIntersect,
} from "@tabler/icons-react";

import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import * as React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatIDR, type AddonItem } from "../data/addonData";

interface AddonStatsCardsProps {
  addons: AddonItem[];
  isLoading?: boolean;
}

export function AddonStatsCards({ addons, isLoading }: AddonStatsCardsProps) {
  const metrics = React.useMemo(() => {
    const totalAddons = addons.length;
    const activeCount = addons.filter((a) => a.isActive).length;
    const inactiveCount = addons.filter((a) => !a.isActive).length;
    const avgPrice =
      totalAddons > 0
        ? Math.round(
            addons.reduce((sum, item) => sum + item.price, 0) / totalAddons
          )
        : 0;
    const activeShare =
      totalAddons > 0 ? ((activeCount / totalAddons) * 100).toFixed(0) : "0";

    return {
      totalAddons,
      activeCount,
      inactiveCount,
      avgPrice,
      activeShare,
    };
  }, [addons]);

  const kpis = [
    {
      label: "Total Add-ons",
      value: `${metrics.totalAddons} item`,
      description: "Pilihan tambahan menu terdaftar",
      tooltip:
        "Jumlah seluruh opsi tambahan menu yang terdaftar dalam katalog add-ons.",
      icon: IconLayersIntersect,
    },
    {
      label: "Add-ons Aktif",
      value: `${metrics.activeCount} item`,
      description: `${metrics.activeShare}% dari total katalog add-ons`,
      tooltip:
        "Jumlah opsi add-on yang berstatus aktif dan tersedia untuk dipilih di POS & kasir.",
      icon: IconCheck,
    },
    {
      label: "Add-ons Nonaktif",
      value: `${metrics.inactiveCount} item`,
      description: "Disembunyikan dari POS & kasir",
      tooltip:
        "Jumlah opsi add-on yang dinonaktifkan sehingga tidak tampil di POS & kasir.",
      icon: IconEyeOff,
    },
    {
      label: "Rata-rata Harga",
      value: formatIDR(metrics.avgPrice),
      description: "Biaya tambahan per opsi add-on",
      tooltip:
        "Rata-rata biaya tambahan dari seluruh opsi add-on yang terdaftar.",
      icon: IconCoins,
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
              <CardFooter className="text-sm text-muted-foreground">
                {isLoading ? (
                  <Skeleton className="h-5 w-32" />
                ) : (
                  <span className="text-xs text-muted-foreground">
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
