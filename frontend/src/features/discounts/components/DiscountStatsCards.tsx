import * as React from "react";
import {
  IconChartPie,
  IconCoin,
  IconFlame,
  IconInfoCircle,
  IconReceipt,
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
import { formatIDR, type DiscountItem } from "../data/discountData";

interface DiscountStatsCardsProps {
  discounts: DiscountItem[];
  isLoading?: boolean;
}

export function DiscountStatsCards({
  discounts,
  isLoading,
}: DiscountStatsCardsProps) {
  const metrics = React.useMemo(() => {
    const totalCount = discounts.length;
    const activeCount = discounts.filter((d) => d.isActive).length;

    // 1. Gross Discount Given Estimated (Σ nominal or % * 50k base * usageCount)
    const totalSavings = discounts.reduce((sum, d) => {
      const perUse =
        d.type === "fixed"
          ? d.value
          : Math.min(d.maxDiscount || 25000, 50000 * (d.value / 100));
      return sum + perUse * (d.usageCount || 0);
    }, 0);

    // 2. Total Transactions Applied (Σ usageCount)
    const totalApplied = discounts.reduce(
      (sum, d) => sum + (d.usageCount || 0),
      0
    );

    // 3. Top Performer (Highest usageCount)
    const sortedByUsage = [...discounts].sort(
      (a, b) => (b.usageCount || 0) - (a.usageCount || 0)
    );
    const topPromo = sortedByUsage[0];
    const topPromoShare =
      totalApplied > 0 && topPromo?.usageCount
        ? ((topPromo.usageCount / totalApplied) * 100).toFixed(1)
        : "0";

    // 4. Rasio Diskon Aktif
    const activeRatio =
      totalCount > 0 ? ((activeCount / totalCount) * 100).toFixed(1) : "0";

    return {
      totalSavings,
      totalApplied,
      topPromo,
      topPromoShare,
      activeCount,
      totalCount,
      activeRatio,
    };
  }, [discounts]);

  const kpis = [
    {
      label: "Total Potongan Diberikan",
      value: formatIDR(metrics.totalSavings),
      description: "Total potongan transaksi kasir",
      tooltip:
        "Perkiraan total nilai potongan dari seluruh penggunaan diskon yang tercatat.",
      icon: IconCoin,
    },
    {
      label: "Transaksi Terdiskon",
      value: `${metrics.totalApplied.toLocaleString("id-ID")} transaksi`,
      description: "Total penggunaan diskon",
      tooltip: "Jumlah transaksi yang telah menggunakan diskon.",
      icon: IconReceipt,
    },
    {
      label: "Diskon Terpopuler",
      value: metrics.topPromo?.name || "Belum ada data",
      description: `${metrics.topPromo?.usageCount || 0} transaksi (${metrics.topPromoShare}%)`,
      tooltip:
        "Diskon yang paling sering digunakan beserta kontribusinya terhadap seluruh penggunaan diskon.",
      icon: IconFlame,
    },
    {
      label: "Rasio Diskon Aktif",
      value: `${metrics.activeRatio}%`,
      description: `${metrics.activeCount} dari ${metrics.totalCount} diskon aktif`,
      tooltip:
        "Persentase diskon yang berstatus aktif dibandingkan seluruh diskon.",
      icon: IconChartPie,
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
