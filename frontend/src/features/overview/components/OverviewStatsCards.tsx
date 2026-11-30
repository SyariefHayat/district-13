import {
  IconCash,
  IconCoin,
  IconInfoCircle,
  IconReceipt,
  IconShoppingCart,
  IconTrendingDown,
  IconTrendingUp,
} from "@tabler/icons-react";

import { Badge } from "@/components/ui/badge";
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
import { type KpiItem } from "../data/overviewData";

const defaultKpis: KpiItem[] = [
  {
    label: "Sales",
    value: "Rp 12.450.000",
    trend: "+8.4%",
    trendDescription: "vs kemarin",
    trendPositive: true,
  },
  {
    label: "Net Profit",
    value: "Rp 3.240.000",
    trend: "+6.2%",
    trendDescription: "vs kemarin",
    trendPositive: true,
  },
  {
    label: "Transactions",
    value: "186",
    trend: "+12.0%",
    trendDescription: "vs kemarin",
    trendPositive: true,
  },
  {
    label: "Avg Transaction",
    value: "Rp 67.000",
    trend: "+3.1%",
    trendDescription: "vs kemarin",
    trendPositive: true,
  },
];

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Sales: IconShoppingCart,
  "Net Profit": IconCoin,
  Transactions: IconReceipt,
  "Avg Transaction": IconCash,
};

const tooltipMap: Record<string, string> = {
  Sales:
    "Total nilai penjualan dari seluruh transaksi selesai pada periode yang dipilih (setelah diskon).",
  "Net Profit":
    "Total penjualan pada periode yang dipilih dikurangi total diskon transaksi.",
  Transactions:
    "Jumlah seluruh transaksi berstatus selesai yang tercatat pada periode yang dipilih.",
  "Avg Transaction":
    "Rata-rata nilai per transaksi, dihitung dari total penjualan dibagi jumlah transaksi selesai.",
};

interface OverviewStatsCardsProps {
  kpis?: KpiItem[];
  isLoading?: boolean;
}

export function OverviewStatsCards({
  kpis = defaultKpis,
  isLoading,
}: OverviewStatsCardsProps) {
  return (
    <TooltipProvider>
      <div className="grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-none dark:*:data-[slot=card]:bg-card">
        {kpis.map((kpi) => {
          const Icon = iconMap[kpi.label] ?? IconShoppingCart;
          const tooltipText =
            tooltipMap[kpi.label] ??
            "Metrik ringkasan berdasarkan transaksi selesai pada periode yang dipilih.";
          return (
            <Card key={kpi.label} className="@container/card">
              <CardHeader>
                <CardDescription className="flex items-center gap-2">
                  <Icon className="size-4" />
                  <span>{kpi.label}</span>
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <button
                          type="button"
                          aria-label={`Informasi ${kpi.label}`}
                          className="ml-auto inline-flex cursor-help items-center text-muted-foreground/70 transition-colors hover:text-foreground"
                        >
                          <IconInfoCircle className="size-4" />
                        </button>
                      }
                    />
                    <TooltipContent side="top" className="max-w-60 text-pretty">
                      {tooltipText}
                    </TooltipContent>
                  </Tooltip>
                </CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                  {isLoading ? <Skeleton className="h-8 w-36" /> : kpi.value}
                </CardTitle>
              </CardHeader>
              <CardFooter className="text-sm text-muted-foreground">
                {isLoading ? (
                  <Skeleton className="h-5 w-32" />
                ) : (
                  <>
                    <Badge
                      variant="outline"
                      className={
                        kpi.trendPositive
                          ? "border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                          : "border-rose-500/30 text-rose-600 dark:text-rose-400"
                      }
                    >
                      {kpi.trendPositive ? (
                        <IconTrendingUp className="size-4" />
                      ) : (
                        <IconTrendingDown className="size-4" />
                      )}
                      {kpi.trend}
                    </Badge>
                    {kpi.trendDescription && (
                      <span className="ml-2">{kpi.trendDescription}</span>
                    )}
                  </>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </TooltipProvider>
  );
}
