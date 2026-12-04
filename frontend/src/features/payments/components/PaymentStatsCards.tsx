import * as React from "react";
import {
  IconCoins,
  IconReceipt,
  IconFlame,
  IconCircleCheck,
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
import {
  formatPaymentAmount,
  type PaymentMethodItem,
} from "../data/paymentData";

interface PaymentStatsCardsProps {
  payments: PaymentMethodItem[];
  isLoading?: boolean;
}

export function PaymentStatsCards({
  payments,
  isLoading,
}: PaymentStatsCardsProps) {
  const metrics = React.useMemo(() => {
    const totalMethods = payments.length;

    // 1. Total Volume
    const totalVolume = payments.reduce(
      (sum, p) => sum + (p.totalVolume || 0),
      0
    );

    // 2. Total Transactions
    const totalTransactions = payments.reduce(
      (sum, p) => sum + (p.transactionCount || 0),
      0
    );

    // 3. Top Performer
    const sortedByVolume = [...payments].sort(
      (a, b) => (b.totalVolume || 0) - (a.totalVolume || 0)
    );
    const topMethod = sortedByVolume[0];
    const topMethodShare =
      totalVolume > 0 && topMethod?.totalVolume
        ? ((topMethod.totalVolume / totalVolume) * 100).toFixed(1)
        : "0";

    // 4. Active Methods Ratio
    const activeMethodsCount = payments.filter((p) => p.isActive).length;
    const activeRatio =
      totalMethods > 0
        ? ((activeMethodsCount / totalMethods) * 100).toFixed(1)
        : "0";

    return {
      totalVolume,
      totalTransactions,
      topMethod,
      topMethodShare,
      activeMethodsCount,
      totalMethods,
      activeRatio,
    };
  }, [payments]);

  const kpis = [
    {
      label: "Total Volume Transaksi",
      value: formatPaymentAmount(metrics.totalVolume),
      description: "Total omzet",
      tooltip:
        "Jumlah total nilai transaksi yang tercatat pada seluruh metode pembayaran.",
      icon: IconCoins,
    },
    {
      label: "Total Transaksi",
      value: `${metrics.totalTransactions.toLocaleString("id-ID")} trx`,
      description: "Transaksi berhasil",
      tooltip:
        "Jumlah seluruh transaksi berhasil yang tercatat pada metode pembayaran.",
      icon: IconReceipt,
    },
    {
      label: "Metode Terpopuler",
      value: metrics.topMethod?.name || "-",
      description: `${metrics.topMethodShare}% total omzet`,
      tooltip:
        "Metode pembayaran dengan volume transaksi tertinggi beserta kontribusinya terhadap total omzet.",
      icon: IconFlame,
    },
    {
      label: "Metode Aktif",
      value: `${metrics.activeRatio}%`,
      description: `${metrics.activeMethodsCount} dari ${metrics.totalMethods} aktif`,
      tooltip:
        "Persentase metode pembayaran yang aktif dibandingkan seluruh metode pembayaran.",
      icon: IconCircleCheck,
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
