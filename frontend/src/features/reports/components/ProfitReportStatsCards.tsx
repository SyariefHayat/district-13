import * as React from "react";
import {
  IconTrendingUp,
  IconPercentage,
  IconReceiptTax,
  IconWallet,
  IconInfoCircle,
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
import { formatIDR } from "../data/salesReportData";
import { type ProfitReportSummary } from "../data/profitReportData";

interface ProfitReportStatsCardsProps {
  summary: ProfitReportSummary;
  isLoading?: boolean;
}

export function ProfitReportStatsCards({
  summary,
  isLoading,
}: ProfitReportStatsCardsProps) {
  const kpis = React.useMemo(() => {
    return [
      {
        label: "Total Laba Kotor",
        value: formatIDR(summary.grossProfit),
        description: "Total keuntungan bersih",
        tooltip: "Total laba kotor yang diperoleh dari penjualan produk.",
        icon: IconTrendingUp,
      },
      {
        label: "Margin Keuntungan",
        value: `${summary.profitMargin}%`,
        description: "Rasio laba terhadap omzet",
        tooltip: "Persentase laba dibandingkan dengan omzet penjualan.",
        icon: IconPercentage,
      },
      {
        label: "Total Modal (HPP)",
        value: formatIDR(summary.totalCogs),
        description: "Beban pokok penjualan",
        tooltip:
          "Total modal barang yang telah terjual (harga pokok penjualan).",
        icon: IconReceiptTax,
      },
      {
        label: "Omzet Penjualan",
        value: formatIDR(summary.netRevenue),
        description: "Total pendapatan bersih",
        tooltip: "Pendapatan penjualan bersih setelah pengurangan diskon.",
        icon: IconWallet,
      },
    ];
  }, [summary]);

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
