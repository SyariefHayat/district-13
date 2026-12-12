import * as React from "react";
import { differenceInCalendarDays, format, isSameDay, subDays } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { type DateRange } from "react-day-picker";
import { toast } from "@/components/ui/toast";
import { AdminHeader } from "../components/AdminHeader";
import { AdminMovementChart } from "../components/AdminMovementChart";
import { AdminStatsCards } from "../components/AdminStatsCards";
import { useAdminDashboard } from "../hooks/useAdminDashboard";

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
  return `Pergerakan stok harian untuk ${periodLabel}`;
}

export default function AdminDashboardPage() {
  const {
    warehouseItems,
    todayInbound,
    todayOutbound,
    yesterdayInbound,
    yesterdayOutbound,
    todayStockValueDelta,
    movementChartData,
    isLoading,
  } = useAdminDashboard();

  const [date, setDate] = React.useState<DateRange | undefined>(() => {
    const now = new Date();
    return { from: now, to: now };
  });
  const [preset, setPreset] = React.useState("Today");

  const periodSummary = React.useMemo(() => {
    const now = new Date();
    const from = date?.from ?? now;
    const to = date?.to ?? from;
    const daysDiff = Math.max(1, differenceInCalendarDays(to, from) + 1);
    const isSingleDay = isSameDay(from, to);
    const isToday = isSingleDay && isSameDay(from, now);
    const isYesterday = isSingleDay && isSameDay(from, subDays(now, 1));

    const fromKey = format(from, "yyyy-MM-dd");
    const toKey = format(to, "yyyy-MM-dd");
    const prevFromKey = format(subDays(from, daysDiff), "yyyy-MM-dd");
    const prevToKey = format(subDays(to, daysDiff), "yyyy-MM-dd");

    const comparisonText = getComparisonText(
      preset,
      daysDiff,
      isSingleDay,
      isToday,
      isYesterday
    );
    const chartDescription = getChartDescription(
      preset,
      from,
      to,
      daysDiff,
      isSingleDay
    );

    const highlightedData = movementChartData.map((point) => ({
      ...point,
      isHighlighted: point.label >= fromKey && point.label <= toKey,
    }));

    if (isToday) {
      return {
        inbound: todayInbound,
        outbound: todayOutbound,
        prevInbound: yesterdayInbound,
        prevOutbound: yesterdayOutbound,
        comparisonText,
        chartDescription,
        inboundLabel: "Inbound",
        outboundLabel: "Outbound",
        highlightedData,
      };
    }

    let inbound = 0;
    let outbound = 0;
    let prevInbound = 0;
    let prevOutbound = 0;

    for (const point of movementChartData) {
      if (point.label >= fromKey && point.label <= toKey) {
        inbound += point.inbound;
        outbound += point.outbound;
      } else if (point.label >= prevFromKey && point.label <= prevToKey) {
        prevInbound += point.inbound;
        prevOutbound += point.outbound;
      }
    }

    return {
      inbound,
      outbound,
      prevInbound,
      prevOutbound,
      comparisonText,
      chartDescription,
      inboundLabel: "Inbound",
      outboundLabel: "Outbound",
      highlightedData,
    };
  }, [
    date,
    preset,
    movementChartData,
    todayInbound,
    todayOutbound,
    yesterdayInbound,
    yesterdayOutbound,
  ]);

  const handleExport = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      preset,
      dateRange: date,
      warehouseItems,
      inbound: periodSummary.inbound,
      outbound: periodSummary.outbound,
      prevInbound: periodSummary.prevInbound,
      prevOutbound: periodSummary.prevOutbound,
      movementChartData,
    };
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `admin-dashboard-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.add({ title: "Berhasil mengekspor data operasional" });
  };

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <AdminHeader
        date={date}
        onDateChange={setDate}
        preset={preset}
        onPresetChange={setPreset}
        onExport={handleExport}
      />

      <AdminStatsCards
        warehouseItems={warehouseItems}
        todayInbound={periodSummary.inbound}
        todayOutbound={periodSummary.outbound}
        yesterdayInbound={periodSummary.prevInbound}
        yesterdayOutbound={periodSummary.prevOutbound}
        todayStockValueDelta={todayStockValueDelta}
        comparisonText={periodSummary.comparisonText}
        inboundLabel={periodSummary.inboundLabel}
        outboundLabel={periodSummary.outboundLabel}
        isLoading={isLoading}
      />

      <div className="px-4 lg:px-6">
        <AdminMovementChart
          data={periodSummary.highlightedData}
          description={periodSummary.chartDescription}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
