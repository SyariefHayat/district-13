import * as React from "react";
import { IconAlertCircle } from "@tabler/icons-react";
import { useCashierDashboard } from "../hooks/useCashierDashboard";
import { CashierHeader } from "../components/CashierHeader";
import { CashierSalesChart } from "../components/CashierSalesChart";
import { CashierStatsCards } from "../components/CashierStatsCards";
import { OpenShiftDialog } from "../components/OpenShiftDialog";
import { CloseShiftDialog } from "../components/CloseShiftDialog";

export default function CashierDashboardPage() {
  const {
    currentShift,
    transactions,
    todaySchedule,
    isLoading,
    error,
    metrics,
    openShift,
    closeShift,
  } = useCashierDashboard();

  const [openShiftOpen, setOpenShiftOpen] = React.useState(false);
  const [closeShiftOpen, setCloseShiftOpen] = React.useState(false);

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <CashierHeader
        currentShift={currentShift}
        onOpenShiftClick={() => setOpenShiftOpen(true)}
        onCloseShiftClick={() => setCloseShiftOpen(true)}
      />

      {error && (
        <div className="mx-4 md:mx-6 rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-destructive flex items-center gap-2 text-xs">
          <IconAlertCircle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <CashierStatsCards
        metrics={metrics}
        todaySchedule={todaySchedule}
        isLoading={isLoading}
      />

      <div className="px-4 lg:px-6">
        <CashierSalesChart transactions={transactions} isLoading={isLoading} />
      </div>

      <OpenShiftDialog
        open={openShiftOpen}
        onOpenChange={setOpenShiftOpen}
        onConfirm={openShift}
      />

      <CloseShiftDialog
        open={closeShiftOpen}
        onOpenChange={setCloseShiftOpen}
        expectedCash={metrics.drawerCash}
        openingCash={metrics.openingCash}
        cashSales={metrics.cashSales}
        cashIn={metrics.cashIn}
        cashOut={metrics.cashOut}
        transactionCount={metrics.transactionCount}
        durationHours={currentShift?.durationHours || 0}
        onConfirm={closeShift}
      />
    </div>
  );
}
