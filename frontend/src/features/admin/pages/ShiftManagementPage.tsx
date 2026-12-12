import * as React from "react";
import { IconAlertCircle } from "@tabler/icons-react";
import { AdminActiveShiftsCard } from "../components/AdminActiveShiftsCard";
import { AdminCashMovementDialog } from "../components/AdminCashMovementDialog";
import { AdminCloseShiftDialog } from "../components/AdminCloseShiftDialog";
import type { AdminActiveShift } from "../data/adminData";
import { useAdminDashboard } from "../hooks/useAdminDashboard";

export default function ShiftManagementPage() {
  const {
    activeShifts,
    isLoading,
    error,
    createCashMovement,
    forceCloseShift,
  } = useAdminDashboard();

  const [cashMovementOpen, setCashMovementOpen] = React.useState(false);
  const [selectedShiftForCash, setSelectedShiftForCash] = React.useState<
    string | null
  >(null);

  const [closeShiftOpen, setCloseShiftOpen] = React.useState(false);
  const [selectedShiftToClose, setSelectedShiftToClose] =
    React.useState<AdminActiveShift | null>(null);

  const handleOpenCashMovement = (shift?: AdminActiveShift) => {
    setSelectedShiftForCash(shift?.id || null);
    setCashMovementOpen(true);
  };

  const handleOpenCloseShift = (shift: AdminActiveShift) => {
    setSelectedShiftToClose(shift);
    setCloseShiftOpen(true);
  };

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <div className="flex flex-col gap-1 px-4 md:px-6">
        <h1 className="text-lg font-semibold leading-tight text-slate-900 dark:text-slate-100 sm:text-xl">
          Manajemen Shift
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 sm:text-base">
          Pantau shift kasir aktif, kelola kas masuk/keluar, dan tutup shift
          secara langsung.
        </p>
      </div>

      {error && (
        <div className="mx-4 flex items-center gap-2 rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive lg:mx-6">
          <IconAlertCircle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="px-4 lg:px-6">
        <AdminActiveShiftsCard
          shifts={activeShifts}
          isLoading={isLoading}
          onOpenCashMovement={handleOpenCashMovement}
          onCloseShift={handleOpenCloseShift}
        />
      </div>

      <AdminCashMovementDialog
        open={cashMovementOpen}
        onOpenChange={setCashMovementOpen}
        activeShifts={activeShifts}
        defaultShiftId={selectedShiftForCash}
        onSubmit={createCashMovement}
      />

      <AdminCloseShiftDialog
        open={closeShiftOpen}
        onOpenChange={setCloseShiftOpen}
        shift={selectedShiftToClose}
        onConfirm={forceCloseShift}
      />
    </div>
  );
}
