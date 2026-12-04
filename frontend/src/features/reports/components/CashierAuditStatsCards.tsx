import * as React from "react";
import {
  IconUsers,
  IconReceipt,
  IconScale,
  IconShieldCheck,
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
import { type CashierAuditSummary } from "../data/cashierAuditData";

interface CashierAuditStatsCardsProps {
  summary: CashierAuditSummary;
  isLoading?: boolean;
}

export function CashierAuditStatsCards({
  summary,
  isLoading,
}: CashierAuditStatsCardsProps) {
  const kpis = React.useMemo(() => {
    return [
      {
        label: "Total Kasir Aktif",
        value: `${summary.totalCashiers} Kasir`,
        description: "Kasir bertugas teraudit",
        tooltip: "Jumlah kasir aktif yang tercatat dalam data audit.",
        icon: IconUsers,
      },
      {
        label: "Total Transaksi",
        value: `${summary.totalTransactions.toLocaleString("id-ID")} Transaksi`,
        description: "Akumulasi nota diproses",
        tooltip: "Total transaksi yang diproses oleh seluruh kasir.",
        icon: IconReceipt,
      },
      {
        label: "Total Selisih Kas",
        value:
          summary.totalDifference > 0
            ? `+${formatIDR(summary.totalDifference)}`
            : formatIDR(summary.totalDifference),
        description: "Net selisih kas fisik",
        tooltip: "Selisih bersih antara kas fisik dan jumlah yang seharusnya.",
        icon: IconScale,
        diffColor:
          summary.totalDifference < 0
            ? "text-rose-600 dark:text-rose-400"
            : summary.totalDifference > 0
              ? "text-emerald-600 dark:text-emerald-400"
              : undefined,
      },
      {
        label: "Rata-rata Akurasi",
        value: `${summary.averageAccuracy}%`,
        description: "Tingkat akurasi rekonsiliasi",
        tooltip: "Rata-rata akurasi rekonsiliasi kas seluruh kasir.",
        icon: IconShieldCheck,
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
                  className={`truncate text-2xl font-semibold tabular-nums @[250px]/card:text-3xl ${kpi.diffColor || ""}`}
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
