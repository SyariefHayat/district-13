import * as React from "react";
import {
  Bar,
  BarChart,
  type BarShapeProps,
  CartesianGrid,
  Rectangle,
  XAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { formatIDR, type CashierTransaction } from "../data/cashierData";

interface CashierChartPoint {
  label: string;
  sales: number;
  transactions: number;
  isHighlighted: boolean;
}

const chartConfig = {
  sales: {
    label: "Penjualan",
    color: "var(--color-primary-500)",
  },
  transactions: {
    label: "Transaksi",
    color: "var(--color-primary-500)",
  },
} satisfies ChartConfig;

interface CashierSalesChartProps {
  transactions?: CashierTransaction[];
  isLoading?: boolean;
}

export function CashierSalesChart({
  transactions = [],
  isLoading,
}: CashierSalesChartProps) {
  const [activeChart, setActiveChart] = React.useState<
    "sales" | "transactions"
  >("sales");

  const data = React.useMemo<CashierChartPoint[]>(() => {
    const currentHour = new Date().getHours();
    const hourBuckets = Array.from({ length: 24 }, (_, hour) => ({
      label: `${String(hour).padStart(2, "0")}:00`,
      sales: 0,
      transactions: 0,
      isHighlighted: hour <= currentHour,
    }));

    for (const tx of transactions) {
      if (tx.status !== "COMPLETED") continue;
      const d = new Date(tx.createdAt);
      if (Number.isNaN(d.getTime())) continue;
      const hour = d.getHours();
      if (hourBuckets[hour]) {
        hourBuckets[hour].sales += Number(tx.totalAmount) || 0;
        hourBuckets[hour].transactions += 1;
      }
    }

    return hourBuckets;
  }, [transactions]);

  const totals = React.useMemo(() => {
    return data.reduce(
      (acc, item) => ({
        sales: acc.sales + item.sales,
        transactions: acc.transactions + item.transactions,
      }),
      { sales: 0, transactions: 0 }
    );
  }, [data]);

  const renderBarShape = React.useCallback(
    (props: BarShapeProps) => {
      const point = props.payload as CashierChartPoint | undefined;
      return (
        <Rectangle
          x={props.x}
          y={props.y}
          width={props.width}
          height={props.height}
          radius={props.radius}
          fill={`var(--color-${activeChart})`}
          fillOpacity={point?.isHighlighted ? 1 : 0.35}
        />
      );
    },
    [activeChart]
  );

  return (
    <Card className="py-0">
      <CardHeader className="flex flex-col items-stretch border-b p-0! sm:flex-row">
        <div className="flex flex-1 flex-col justify-center gap-1 px-6 pt-4 pb-3 sm:py-0!">
          <CardTitle>Performa Penjualan Shift</CardTitle>
          <CardDescription>
            Tren penjualan &amp; transaksi per jam pada shift aktif
          </CardDescription>
        </div>
        <div className="flex">
          {(["sales", "transactions"] as const).map((key) => (
            <button
              key={key}
              type="button"
              data-active={activeChart === key}
              onClick={() => setActiveChart(key)}
              className="data-[active=true]:bg-muted/50 relative z-30 flex flex-1 flex-col justify-center gap-1 border-t px-6 py-4 text-left even:border-l sm:border-t-0 sm:border-l sm:px-8 sm:py-6 cursor-pointer transition-colors"
            >
              <span className="text-xs text-muted-foreground">
                {chartConfig[key].label}
              </span>
              <span className="text-lg leading-none font-bold tabular-nums sm:text-3xl">
                {isLoading ? (
                  <Skeleton className="h-8 w-28" />
                ) : key === "sales" ? (
                  formatIDR(totals.sales)
                ) : (
                  `${totals.transactions.toLocaleString("id-ID")} tx`
                )}
              </span>
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="px-2 sm:p-6">
        {isLoading ? (
          <div className="flex h-62.5 w-full items-end gap-2 px-3 pt-4">
            {[
              "h-24",
              "h-36",
              "h-20",
              "h-44",
              "h-32",
              "h-52",
              "h-28",
              "h-40",
              "h-48",
              "h-24",
              "h-36",
              "h-44",
            ].map((heightClass, idx) => (
              <Skeleton
                key={`cashier-chart-skeleton-${idx}`}
                className={`flex-1 rounded-t-sm ${heightClass}`}
              />
            ))}
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="aspect-auto h-62.5 w-full"
          >
            <BarChart
              accessibilityLayer
              data={data}
              margin={{ left: 12, right: 12 }}
            >
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={24}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    labelFormatter={(value) => `Pukul ${String(value)} WIB`}
                    formatter={(value) => (
                      <span className="font-semibold">
                        {activeChart === "sales"
                          ? formatIDR(Number(value))
                          : `${Number(value).toLocaleString("id-ID")} transaksi`}
                      </span>
                    )}
                  />
                }
              />
              <Bar
                dataKey={activeChart}
                radius={[4, 4, 0, 0]}
                shape={renderBarShape}
              />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
