import {
  IconArrowDownRight,
  IconArrowUpRight,
  IconClock,
  IconFileText,
  IconPrinter,
  IconUser,
  IconWallet,
} from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { formatIDR } from "../data/salesReportData";
import { formatCashDate, type CashMovementItem } from "../data/cashReportData";

interface CashReportDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  movement: CashMovementItem | null;
}

export function CashReportDetailDialog({
  open,
  onOpenChange,
  movement,
}: CashReportDetailDialogProps) {
  if (!movement) return null;

  const isCashIn = movement.type === "IN";

  const handlePrint = () => {
    window.print();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-md"
      >
        {/* Header Banner */}
        <div className="shrink-0 border-b border-border bg-muted/40 p-4 sm:p-5">
          <div className="flex min-w-0 items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <div
                className={`shrink-0 rounded-lg p-2 ${
                  isCashIn
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "bg-red-500/10 text-red-600 dark:text-red-400"
                }`}
              >
                {isCashIn ? (
                  <IconArrowDownRight className="size-5" />
                ) : (
                  <IconArrowUpRight className="size-5" />
                )}
              </div>
              <div className="min-w-0">
                <DialogTitle className="text-base font-semibold">
                  Bukti Mutasi Kas
                </DialogTitle>
                <DialogDescription className="truncate font-mono text-xs">
                  ID: {movement.id}
                </DialogDescription>
              </div>
            </div>
            <Badge
              variant="outline"
              className={`shrink-0 gap-1 px-2.5 py-0.5 font-semibold ${
                isCashIn
                  ? "border-emerald-500/40 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                  : "border-red-500/40 bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300"
              }`}
            >
              {isCashIn ? "Kas Masuk (IN)" : "Kas Keluar (OUT)"}
            </Badge>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 text-xs text-muted-foreground sm:grid-cols-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <IconUser className="size-3.5 shrink-0" />
              <span className="truncate">
                Petugas: {movement.recordedByName || movement.recordedBy}
              </span>
            </div>
            <div className="flex min-w-0 items-center gap-1.5 sm:justify-end">
              <IconClock className="size-3.5 shrink-0" />
              <span>{formatCashDate(movement.createdAt)}</span>
            </div>
          </div>
        </div>

        {/* Calculation Summary */}
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
          <div className="space-y-3 text-sm">
            <div className="flex flex-col gap-1 rounded-lg border border-border/80 bg-muted/20 p-3">
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <IconFileText className="size-3.5" />
                <span>Keterangan / Keperluan:</span>
              </span>
              <p className="break-words whitespace-pre-wrap text-sm font-medium text-foreground">
                {movement.description}
              </p>
            </div>

            <Separator className="my-2" />

            <div className="flex flex-col gap-1 font-semibold text-foreground sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span className="flex items-center gap-1.5">
                <IconWallet className="size-4 text-slate-400" />
                <span>Nominal Mutasi</span>
              </span>
              <span
                className={`break-words text-base font-bold tabular-nums sm:text-right ${
                  isCashIn
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-red-600 dark:text-red-400"
                }`}
              >
                {isCashIn ? "+" : "-"}
                {formatIDR(movement.amount)}
              </span>
            </div>
          </div>
        </div>

        <DialogFooter className="mx-0 mb-0 shrink-0 flex-col-reverse gap-2 border-t border-border bg-muted/30 p-0 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handlePrint}
            className="w-full gap-1.5 sm:w-auto"
          >
            <IconPrinter className="size-4" />
            <span>Cetak Bukti</span>
          </Button>
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="w-full sm:w-auto"
          >
            Tutup
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
