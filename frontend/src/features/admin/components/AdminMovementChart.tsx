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

export interface MovementChartPoint {
  label: string;
  inbound: number;
  outbound: number;
  isHighlighted?: boolean;
}

const defaultData: MovementChartPoint[] = [];

const chartConfig = {
  inbound: {
    label: "Inbound",
    color: "var(--color-primary-500)",
  },
  outbound: {
    label: "Outbound",
    color: "var(--color-primary-500)",
  },
} satisfies ChartConfig;

interface AdminMovementChartProps {
  data?: MovementChartPoint[];
  description?: string;
  isLoading?: boolean;
}

export function AdminMovementChart({
  data = defaultData,
  description = "Tren stok masuk dan keluar harian (30 hari terakhir)",
  isLoading,
}: AdminMovementChartProps) {
  const [activeChart, setActiveChart] = React.useState<"inbound" | "outbound">(
    "inbound"
  );

  const totals = React.useMemo(() => {
    const highlighted = data.some((d) => d.isHighlighted)
      ? data.filter((d) => d.isHighlighted)
      : data;
    return {
      inbound: highlighted.reduce((sum, item) => sum + item.inbound, 0),
      outbound: highlighted.reduce((sum, item) => sum + item.outbound, 0),
    };
  }, [data]);

  const formatXAxisTick = (value: string) => {
    return new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", {
      month: "short",
      day: "numeric",
    });
  };

  const formatTooltipLabel = (value: unknown) => {
    const val = String(value);
    return new Date(`${val}T00:00:00`).toLocaleDateString("id-ID", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const renderBarShape = React.useCallback(
    (props: BarShapeProps) => {
      const point = props.payload as MovementChartPoint | undefined;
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
          <CardTitle>Tren Inbound &amp; Outbound</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        <div className="flex">
          {(["inbound", "outbound"] as const).map((key) => (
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
                ) : (
                  `${totals[key].toLocaleString("id-ID")} unit`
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
                key={`admin-chart-skeleton-${idx}`}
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
                minTickGap={28}
                tickFormatter={formatXAxisTick}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    labelFormatter={formatTooltipLabel}
                    formatter={(value, _name, item) => {
                      const point = item?.payload as
                        MovementChartPoint | undefined;
                      return (
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold">
                            {Number(value).toLocaleString("id-ID")} unit
                          </span>
                          {point?.isHighlighted && (
                            <span className="text-[10px] text-primary font-medium">
                              (Dipilih)
                            </span>
                          )}
                        </div>
                      );
                    }}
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
