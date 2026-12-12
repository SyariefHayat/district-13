import {
  IconArrowDownLeft,
  IconArrowUpRight,
  IconCoin,
  IconInfoCircle,
  IconMinus,
  IconPackages,
  IconPlus,
  IconTrendingDown,
  IconTrendingUp,
} from "@tabler/icons-react";
import type { ComponentType } from "react";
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
import {
  formatIDR,
  type WarehouseInventoryItem,
} from "@/features/warehouse/data/warehouseData";

interface AdminStatsCardsProps {
  warehouseItems?: WarehouseInventoryItem[];
  todayInbound?: number;
  todayOutbound?: number;
  yesterdayInbound?: number;
  yesterdayOutbound?: number;
  todayStockValueDelta?: number;
  comparisonText?: string;
  inboundLabel?: string;
  outboundLabel?: string;
  isLoading: boolean;
}

function getYesterdayTrend(current: number, previous: number) {
  if (previous === 0 && current === 0) {
    return { trend: "0%", trendPositive: true };
  }
  if (previous === 0) {
    return {
      trend: current > 0 ? "+100%" : "-100%",
      trendPositive: current >= 0,
    };
  }
  const pct = ((current - previous) / Math.abs(previous)) * 100;
  const rounded = pct.toFixed(1).replace(/\.0$/, "");
  return {
    trend: `${pct >= 0 ? "+" : ""}${rounded}%`,
    trendPositive: pct >= 0,
  };
}

function getYesterdayNominalTrend(
  current: number,
  previous: number,
  unit = "unit"
) {
  const diff = current - previous;
  const formatted = Math.abs(diff).toLocaleString("id-ID");
  const prefix = diff > 0 ? "+" : diff < 0 ? "-" : "";
  return {
    trend: `${prefix}${formatted} ${unit}`,
    trendPositive: diff >= 0,
  };
}

function MetricLabel({
  icon: Icon,
  label,
  description,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  description: string;
}) {
  return (
    <CardDescription className="flex min-w-0 items-center gap-2">
      <Icon className="size-4 shrink-0" />
      <span className="truncate">{label}</span>
      <Tooltip>
        <TooltipTrigger
          render={
            <button
              type="button"
              aria-label={`Informasi ${label}`}
              className="ml-auto inline-flex shrink-0 cursor-help items-center text-muted-foreground/70 transition-colors hover:text-foreground"
            >
              <IconInfoCircle className="size-4" />
            </button>
          }
        />
        <TooltipContent side="top" className="max-w-60 text-pretty">
          {description}
        </TooltipContent>
      </Tooltip>
    </CardDescription>
  );
}

export function AdminStatsCards({
  warehouseItems = [],
  todayInbound = 0,
  todayOutbound = 0,
  yesterdayInbound = 0,
  yesterdayOutbound = 0,
  todayStockValueDelta = 0,
  comparisonText = "vs kemarin",
  inboundLabel = "Inbound",
  outboundLabel = "Outbound",
  isLoading,
}: AdminStatsCardsProps) {
  const gridClassName =
    "grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-none dark:*:data-[slot=card]:bg-card";

  const safeWarehouseItems = Array.isArray(warehouseItems)
    ? warehouseItems
    : [];
  const totalStockValue = safeWarehouseItems.reduce((total, item) => {
    const qty = Number(item.totalStock) || 0;
    const unitValue =
      Number(item.costPrice) > 0
        ? Number(item.costPrice)
        : Number(item.sellingPrice) || 0;
    return total + qty * unitValue;
  }, 0);
  const yesterdayStockValue = Math.max(
    0,
    totalStockValue - todayStockValueDelta
  );

  const inboundTrend = getYesterdayNominalTrend(todayInbound, yesterdayInbound);
  const outboundTrend = getYesterdayNominalTrend(
    todayOutbound,
    yesterdayOutbound
  );
  const stockValueTrend = getYesterdayTrend(
    totalStockValue,
    yesterdayStockValue
  );

  const cards = [
    {
      label: "Total SKU",
      value: safeWarehouseItems.length.toLocaleString("id-ID"),
      icon: IconPackages,
      description: "Jumlah seluruh SKU produk yang terpantau di inventori.",
      trend: "0 SKU",
      trendPositive: true,
      footer: comparisonText,
    },
    {
      label: inboundLabel,
      value: `+${todayInbound.toLocaleString("id-ID")} unit`,
      icon: IconArrowDownLeft,
      description:
        "Total unit stok yang masuk pada periode yang dipilih dari restock maupun retur/penyesuaian.",
      trend: inboundTrend.trend,
      trendPositive: inboundTrend.trendPositive,
      footer: comparisonText,
    },
    {
      label: outboundLabel,
      value: `${todayOutbound.toLocaleString("id-ID")} unit`,
      icon: IconArrowUpRight,
      description:
        "Total unit stok yang keluar pada periode yang dipilih dari penjualan maupun penyesuaian.",
      trend: outboundTrend.trend,
      trendPositive: outboundTrend.trendPositive,
      footer: comparisonText,
    },
    {
      label: "Stock Value",
      value: formatIDR(totalStockValue),
      icon: IconCoin,
      description:
        "Estimasi nilai seluruh stok di gudang dan etalase berdasarkan harga modal.",
      trend: stockValueTrend.trend,
      trendPositive: stockValueTrend.trendPositive,
      isPercentTrend: true,
      footer: comparisonText,
    },
  ];

  return (
    <TooltipProvider>
      <div className={gridClassName}>
        {cards.map((card) => (
          <Card key={card.label} className="@container/card">
            <CardHeader className="min-w-0">
              <MetricLabel
                icon={card.icon}
                label={card.label}
                description={card.description}
              />
              <CardTitle className="truncate text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                {isLoading ? <Skeleton className="h-8 w-36" /> : card.value}
              </CardTitle>
            </CardHeader>
            <CardFooter className="min-w-0 items-center gap-2 text-sm text-muted-foreground">
              {isLoading ? (
                <Skeleton className="h-5 w-40" />
              ) : (
                <>
                  <Badge
                    variant="outline"
                    className={
                      card.trendPositive
                        ? "shrink-0 whitespace-nowrap border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                        : "shrink-0 whitespace-nowrap border-rose-500/30 text-rose-600 dark:text-rose-400"
                    }
                  >
                    {card.isPercentTrend ? (
                      card.trendPositive ? (
                        <IconTrendingUp className="size-4" />
                      ) : (
                        <IconTrendingDown className="size-4" />
                      )
                    ) : card.trendPositive ? (
                      <IconPlus className="size-4" />
                    ) : (
                      <IconMinus className="size-4" />
                    )}
                    {card.trend}
                  </Badge>
                  <span title={card.footer} className="min-w-0 truncate">
                    {card.footer}
                  </span>
                </>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>
    </TooltipProvider>
  );
}
