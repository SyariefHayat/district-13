import { useAuth } from "@/context/auth-context";
import { BusyHour } from "../components/BusyHour";
import { AdminDashboardPage } from "@/features/admin";
import { CashierDashboardPage } from "@/features/cashier";
import { useOwnerOverview } from "../hooks/useOwnerOverview";
import { OverviewHeader } from "../components/OverviewHeader";
import { BestSellingProducts } from "../components/BestSellingProducts";
import { OverviewStatsCards } from "@/features/overview/components/OverviewStatsCards";
import { ChartBarInteractive } from "@/features/overview/components/ChartBarInteractive";

function OwnerAdminOverview() {
  const {
    date,
    setDate,
    preset,
    setPreset,
    isLoading,
    error,
    overviewData,
    hourlyHeatmap,
    highlightDay,
  } = useOwnerOverview();

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <OverviewHeader
        date={date}
        onDateChange={setDate}
        preset={preset}
        onPresetChange={setPreset}
      />

      {error && (
        <div className="mx-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300 lg:mx-6">
          {error}
        </div>
      )}

      <OverviewStatsCards kpis={overviewData.kpis} isLoading={isLoading} />

      <div className="px-4 lg:px-6">
        <ChartBarInteractive
          data={overviewData.chartData}
          totalSales={overviewData.totalSales}
          description={overviewData.chartDescription}
          isLoading={isLoading}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 px-4 md:grid-cols-2 lg:px-6 xl:grid-cols-4">
        <BestSellingProducts
          data={overviewData.products}
          isLoading={isLoading}
        />
        <BusyHour
          highlightDay={highlightDay}
          apiData={hourlyHeatmap}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}

export default function OverviewPage() {
  const { user } = useAuth();

  if (user?.role === "CASHIER") {
    return <CashierDashboardPage />;
  }

  if (user?.role === "ADMIN") {
    return <AdminDashboardPage />;
  }

  return <OwnerAdminOverview />;
}
