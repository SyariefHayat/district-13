import * as React from "react";
import { useNavigate } from "react-router";
import { IconAlertCircle, IconArrowDownLeft } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { CashierShiftReconciliationCard } from "../components/CashierShiftReconciliationCard";
import { CashMovementDialog } from "../components/CashMovementDialog";
import { useCashierDashboard } from "../hooks/useCashierDashboard";

export default function CashierCashPage() {
  const navigate = useNavigate();
  const { currentShift, transactions, error, metrics, createCashMovement } =
    useCashierDashboard();

  const [cashMovementOpen, setCashMovementOpen] = React.useState(false);
  const isShiftOpen = Boolean(currentShift && !currentShift.closedAt);

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between px-4 md:px-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-lg font-semibold leading-tight text-slate-900 dark:text-slate-100 sm:text-xl">
            Kas Shift
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 sm:text-base">
            Pantau arus kas laci pada shift aktif dan catat kas masuk atau kas
            keluar.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => setCashMovementOpen(true)}
          disabled={!isShiftOpen}
          className="gap-1.5 shadow-xs"
        >
          <IconArrowDownLeft className="size-4" />
          <span>Catat Kas Masuk / Keluar</span>
        </Button>
      </div>

      {!isShiftOpen && (
        <div className="mx-4 md:mx-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-amber-700 dark:text-amber-400 flex items-center justify-between text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <IconAlertCircle className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>
              Belum ada shift aktif. Buka shift terlebih dahulu di menu{" "}
              <strong>Ringkasan</strong> sebelum mencatat kas masuk/keluar.
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => navigate("/dashboard")}
            className="shrink-0 ml-2"
          >
            Buka Shift
          </Button>
        </div>
      )}

      {error && (
        <div className="mx-4 md:mx-6 rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-destructive flex items-center gap-2 text-xs">
          <IconAlertCircle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="px-4 lg:px-6">
        <CashierShiftReconciliationCard
          openingCash={metrics.openingCash}
          cashSales={metrics.cashSales}
          nonCashSales={metrics.nonCashSales}
          cashIn={metrics.cashIn}
          cashOut={metrics.cashOut}
          drawerCash={metrics.drawerCash}
          transactions={transactions}
          isShiftOpen={isShiftOpen}
          onOpenCashMovement={() => setCashMovementOpen(true)}
        />
      </div>

      <CashMovementDialog
        open={cashMovementOpen}
        onOpenChange={setCashMovementOpen}
        onConfirm={createCashMovement}
      />
    </div>
  );
}
