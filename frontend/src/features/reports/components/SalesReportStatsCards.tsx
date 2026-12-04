import * as React from "react";
import {
  IconCoin,
  IconReceiptTax,
  IconWallet,
  IconChartPie,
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
import { formatIDR, type SalesReportSummary } from "../data/salesReportData";

interface SalesReportStatsCardsProps {
  summary: SalesReportSummary;
  isLoading?: boolean;
}

export function SalesReportStatsCards({
  summary,
  isLoading,
}: SalesReportStatsCardsProps) {
  const kpis = React.useMemo(() => {
    return [
      {
        label: "Penjualan Kotor (Gross)",
        value: formatIDR(summary.grossSales),
        description: "Total omzet kotor",
        tooltip: "Total nilai penjualan sebelum diskon.",
        icon: IconCoin,
      },
      {
        label: "Total Diskon",
        value: formatIDR(summary.discountTotal),
        description: `${summary.transactionCount.toLocaleString("id-ID")} transaksi`,
        tooltip: "Total diskon yang diberikan pada transaksi penjualan.",
        icon: IconReceiptTax,
      },
      {
        label: "Penjualan Bersih (Net)",
        value: formatIDR(summary.netSales),
        description: "Total omzet bersih",
        tooltip: "Nilai penjualan setelah dikurangi diskon.",
        icon: IconWallet,
      },
      {
        label: "Rata-rata Transaksi (AOV)",
        value: formatIDR(summary.averageTransactionValue),
        description: "Rata-rata per transaksi",
        tooltip: "Rata-rata nilai penjualan bersih untuk setiap transaksi.",
        icon: IconChartPie,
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
