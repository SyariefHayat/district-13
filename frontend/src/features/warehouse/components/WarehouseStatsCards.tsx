import {
  IconBuildingWarehouse,
  IconBuildingStore,
  IconAlertTriangle,
  IconArrowsTransferUpDown,
  IconInfoCircle,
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
import type { WarehouseInventoryItem } from "../data/warehouseData";

interface WarehouseStatsCardsProps {
  items: WarehouseInventoryItem[];
  isLoading?: boolean;
}

export function WarehouseStatsCards({
  items,
  isLoading,
}: WarehouseStatsCardsProps) {
  const metrics = React.useMemo(() => {
    const totalWarehouseUnits = items.reduce(
      (sum, item) => sum + (item.warehouseStock || 0),
      0
    );
    const totalDisplayUnits = items.reduce(
      (sum, item) => sum + (item.displayStock || 0),
      0
    );
    const needsTransferItems = items.filter(
      (item) => item.displayStock <= 3 && item.warehouseStock > 0
    );
    const lowWarehouseItems = items.filter(
      (item) => item.warehouseStock <= item.minStockThreshold
    );

    return {
      totalWarehouseUnits,
      totalDisplayUnits,
      needsTransferCount: needsTransferItems.length,
      lowWarehouseCount: lowWarehouseItems.length,
      totalSKU: items.length,
    };
  }, [items]);

  const kpis = [
    {
      label: "Total Stok Gudang",
      value: `${metrics.totalWarehouseUnits.toLocaleString("id-ID")} unit`,
      description: `Total ${metrics.totalSKU} SKU`,
      tooltip:
        "Jumlah total unit stok yang tersimpan di gudang dari seluruh SKU terdaftar.",
      icon: IconBuildingWarehouse,
    },
    {
      label: "Stok Etalase Toko",
      value: `${metrics.totalDisplayUnits.toLocaleString("id-ID")} unit`,
      description: "Siap jual di kasir",
      tooltip:
        "Jumlah total unit stok yang tersedia di etalase toko dan siap dijual melalui kasir.",
      icon: IconBuildingStore,
    },
    {
      label: "Perlu Isi Etalase",
      value: `${metrics.needsTransferCount} item`,
      description: "Siap transfer ke etalase",
      tooltip:
        "Jumlah produk dengan stok etalase ≤ 3 unit namun masih memiliki stok di gudang.",
      icon: IconArrowsTransferUpDown,
    },
    {
      label: "Perlu Restock Gudang",
      value: `${metrics.lowWarehouseCount} item`,
      description: "Di bawah batas minimum",
      tooltip:
        "Jumlah produk yang stok gudangnya berada pada atau di bawah batas minimum stok.",
      icon: IconAlertTriangle,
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
