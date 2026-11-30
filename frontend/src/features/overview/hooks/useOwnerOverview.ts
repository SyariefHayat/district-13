import * as React from "react";
import {
  eachDayOfInterval,
  endOfDay,
  format,
  isSameDay,
  isWithinInterval,
  startOfDay,
  subDays,
} from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { type DateRange } from "react-day-picker";

import {
  formatIDR,
  type ChartDataPoint,
  type KpiItem,
  type ProductItem,
} from "../data/overviewData";
import { type OverviewApiResponse, useOverviewData } from "./useOverviewData";

const PRESET_LABELS_ID: Record<string, string> = {
  Today: "Hari Ini",
  Yesterday: "Kemarin",
  "This Week": "Minggu Ini",
  "Last 7 Days": "7 Hari Terakhir",
  "Last 28 Days": "28 Hari Terakhir",
  "This Month": "Bulan Ini",
  "Last Month": "Bulan Lalu",
  "This Year": "Tahun Ini",
};

function getComparisonText(
  preset: string,
  daysDiff: number,
  isSingleDay: boolean,
  isToday: boolean,
  isYesterday: boolean
): string {
  if (isToday) return "vs kemarin";
  if (isYesterday) return "vs hari sebelumnya";
  if (preset === "This Week" || preset === "Last 7 Days") {
    return "vs minggu lalu";
  }
  if (preset === "Last 28 Days" || preset === "This Month") {
    return "vs bulan lalu";
  }
  if (preset === "Last Month") return "vs 2 bulan lalu";
  if (preset === "This Year") return "vs tahun lalu";
  if (isSingleDay) return "vs hari sebelumnya";
  return `vs ${daysDiff} hari sebelumnya`;
}

function getChartDescription(
  preset: string,
  from: Date,
  to: Date,
  daysDiff: number,
  isSingleDay: boolean
): string {
  let periodLabel = PRESET_LABELS_ID[preset] ?? preset;
  if (preset === "Custom") {
    periodLabel = isSingleDay
      ? format(from, "dd MMM yyyy", { locale: idLocale })
      : `${format(from, "dd MMM", { locale: idLocale })} - ${format(to, "dd MMM", { locale: idLocale })}`;
  }

  if (daysDiff < 28) {
    return `Tren harian (30 hari terakhir) - ${periodLabel} disorot`;
  }
  return `Penjualan harian untuk ${periodLabel}`;
}

function formatTrend(change: number): string {
  return `${change >= 0 ? "+" : ""}${change.toFixed(1)}%`;
}

function buildKpis(
  apiKpis: OverviewApiResponse["kpis"],
  comparisonText: string
): KpiItem[] {
  return [
    {
      label: "Sales",
      value: formatIDR(apiKpis.sales.value),
      trend: formatTrend(apiKpis.sales.change),
      trendDescription: comparisonText,
      trendPositive: apiKpis.sales.change >= 0,
    },
    {
      label: "Net Profit",
      value: formatIDR(apiKpis.netProfit.value),
      trend: formatTrend(apiKpis.netProfit.change),
      trendDescription: comparisonText,
      trendPositive: apiKpis.netProfit.change >= 0,
    },
    {
      label: "Transactions",
      value: apiKpis.transactions.value.toLocaleString("id-ID"),
      trend: formatTrend(apiKpis.transactions.change),
      trendDescription: comparisonText,
      trendPositive: apiKpis.transactions.change >= 0,
    },
    {
      label: "Avg Transaction",
      value: formatIDR(apiKpis.avgTransaction.value),
      trend: formatTrend(apiKpis.avgTransaction.change),
      trendDescription: comparisonText,
      trendPositive: apiKpis.avgTransaction.change >= 0,
    },
  ];
}

function buildChartData(
  dailySales: OverviewApiResponse["dailySales"],
  from: Date,
  to: Date,
  daysDiff: number
): ChartDataPoint[] {
  const chartStart = daysDiff < 28 ? subDays(to, 29) : from;
  const salesMap = new Map(dailySales.map((d) => [d.date, d.totalSales]));
  const intervalDays = eachDayOfInterval({ start: chartStart, end: to });

  return intervalDays.map((day) => {
    const key = format(day, "yyyy-MM-dd");
    return {
      label: key,
      sales: salesMap.get(key) ?? 0,
      isHighlighted: isWithinInterval(day, {
        start: startOfDay(from),
        end: endOfDay(to),
      }),
    };
  });
}

function mapProducts(products: OverviewApiResponse["products"]): ProductItem[] {
  return products.map((p) => ({
    id: p.productId,
    product: p.productName,
    sold: p.quantitySold,
    sales: p.totalSales,
    category: p.categoryName,
  }));
}

export function useOwnerOverview() {
  const [today] = React.useState(() => new Date());
  const [date, setDate] = React.useState<DateRange | undefined>(() => ({
    from: today,
    to: today,
  }));
  const [preset, setPreset] = React.useState<string>("Today");

  const { data, isLoading, error } = useOverviewData(date, preset);

  const overviewData = React.useMemo(() => {
    const from = date?.from ?? today;
    const to = date?.to ?? from;
    const isSingleDay = isSameDay(from, to);
    const isToday = isSingleDay && isSameDay(from, today);
    const isYesterday = isSingleDay && isSameDay(from, subDays(today, 1));
    const daysDiff = Math.max(
      1,
      Math.round((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24)) + 1
    );

    const chartDescription = getChartDescription(
      preset,
      from,
      to,
      daysDiff,
      isSingleDay
    );

    if (!data) {
      return {
        kpis: [] as KpiItem[],
        chartData: [] as ChartDataPoint[],
        totalSales: 0,
        chartDescription,
        products: [] as ProductItem[],
      };
    }

    const comparisonText = getComparisonText(
      preset,
      daysDiff,
      isSingleDay,
      isToday,
      isYesterday
    );
    const kpis = buildKpis(data.kpis, comparisonText);
    const chartData = buildChartData(data.dailySales, from, to, daysDiff);
    const totalSales = chartData
      .filter((item) => item.isHighlighted)
      .reduce((sum, item) => sum + item.sales, 0);
    const products = mapProducts(data.products);

    return { kpis, chartData, totalSales, chartDescription, products };
  }, [data, date, preset, today]);

  const highlightDay = format(date?.from ?? today, "EEE");

  return {
    date,
    setDate,
    preset,
    setPreset,
    isLoading,
    error,
    overviewData,
    hourlyHeatmap: data?.hourlyHeatmap,
    highlightDay,
  };
}
