import { IconDoorEnter, IconDoorExit } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import type { CashierShift } from "../data/cashierData";

interface CashierHeaderProps {
  currentShift: CashierShift | null;
  onOpenShiftClick: () => void;
  onCloseShiftClick: () => void;
}

export function CashierHeader({
  currentShift,
  onOpenShiftClick,
  onCloseShiftClick,
}: CashierHeaderProps) {
  const isShiftOpen = Boolean(currentShift && !currentShift.closedAt);

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between px-4 md:px-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-lg font-semibold leading-tight text-slate-900 dark:text-slate-100 sm:text-xl">
          Ringkasan Kasir
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 sm:text-base">
          Pantau status shift aktif serta buka atau tutup shift kasir.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="default"
          onClick={onCloseShiftClick}
          disabled={!isShiftOpen}
          className="gap-1.5 shadow-xs"
        >
          <IconDoorExit data-icon="inline-start" className="size-4" />
          <span>Tutup Shift</span>
        </Button>

        <Button
          variant="default"
          size="default"
          onClick={onOpenShiftClick}
          disabled={isShiftOpen}
          className="gap-1.5 shadow-xs"
        >
          <IconDoorEnter data-icon="inline-start" className="size-4" />
          <span>Buka Shift</span>
        </Button>
      </div>
    </div>
  );
}
