import {
  IconCheck,
  IconClock,
  IconPrinter,
  IconReceipt,
  IconScale,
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
import { formatShiftDate, type ShiftReportItem } from "../data/shiftReportData";

interface ShiftReportDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  shift: ShiftReportItem | null;
}

export function ShiftReportDetailDialog({
  open,
  onOpenChange,
  shift,
}: ShiftReportDetailDialogProps) {
  if (!shift) return null;

  const isOpen = shift.status === "OPEN";
  const diff = shift.cashDifference ?? 0;
  const isBalanced = diff === 0;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-md"
      >
        <div className="shrink-0 border-b border-border bg-muted/40 p-4 sm:p-5">
          <div className="flex min-w-0 items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="shrink-0 rounded-lg bg-primary/10 p-2 text-primary">
                <IconClock className="size-5" />
              </div>
              <div className="min-w-0">
                <DialogTitle className="text-base font-semibold">
                  Rincian Laporan Shift
                </DialogTitle>
                <DialogDescription className="truncate text-xs">
                  {shift.cashierName || shift.username}
                </DialogDescription>
              </div>
            </div>
            <Badge
              variant={isOpen ? "default" : "secondary"}
              className={`shrink-0 gap-1 px-2.5 py-0.5 ${
                isOpen ? "bg-emerald-600 text-white hover:bg-emerald-600" : ""
              }`}
            >
              {isOpen ? (
                <>
                  <span className="size-1.5 animate-pulse rounded-full bg-white" />
                  <span>Sedang Berjalan</span>
                </>
              ) : (
                <>
                  <IconCheck className="size-3" />
                  <span>Selesai</span>
                </>
              )}
            </Badge>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 text-xs text-muted-foreground sm:grid-cols-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <IconUser className="size-3.5 shrink-0" />
              <span className="truncate">Username: @{shift.username}</span>
            </div>
            <div className="flex min-w-0 items-center gap-1.5 sm:justify-end">
              <IconReceipt className="size-3.5 shrink-0" />
              <span>{shift.transactionCount} transaksi diproses</span>
            </div>
            <div className="flex min-w-0 items-start gap-1.5 sm:col-span-2">
              <IconClock className="mt-0.5 size-3.5 shrink-0" />
              <div className="min-w-0 space-y-0.5">
                <p className="break-words">
                  Buka: {formatShiftDate(shift.openedAt)}
                </p>
                {shift.closedAt && (
                  <p className="break-words">
                    Tutup: {formatShiftDate(shift.closedAt)}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Ringkasan Kas
          </h3>

          <div className="space-y-3 text-sm">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <IconWallet className="size-4 shrink-0" />
                <span>Modal Awal (Kas Pembuka)</span>
              </span>
              <span className="font-medium tabular-nums text-foreground sm:text-right">
                {formatIDR(shift.openingCash)}
              </span>
            </div>

            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <IconReceipt className="size-4 shrink-0" />
                <span>Kas Diharapkan (Sistem)</span>
              </span>
              <span className="font-medium tabular-nums text-foreground sm:text-right">
                {formatIDR(shift.expectedCash)}
              </span>
            </div>

            <Separator />

            <div className="rounded-lg border border-border bg-background/60 p-3">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                <span className="font-medium text-foreground">
                  Kas Akhir Fisik
                </span>
                <span className="break-words font-semibold tabular-nums text-primary sm:text-right">
                  {shift.closingCash !== null
                    ? formatIDR(shift.closingCash)
                    : "Belum ditutup"}
                </span>
              </div>
            </div>

            <div className="rounded-lg border border-border p-3">
              <div className="flex items-start gap-2">
                <IconScale className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground">
                    Status Selisih Kas
                  </p>
                  {isOpen ? (
                    <p className="mt-1 font-medium text-muted-foreground">
                      Belum dihitung sampai shift ditutup
                    </p>
                  ) : isBalanced ? (
                    <p className="mt-1 font-semibold text-emerald-600 dark:text-emerald-400">
                      Rp 0 — Kas Seimbang
                    </p>
                  ) : diff > 0 ? (
                    <p className="mt-1 break-words font-semibold text-emerald-600 dark:text-emerald-400">
                      +{formatIDR(diff)} — Surplus
                    </p>
                  ) : (
                    <p className="mt-1 break-words font-semibold text-red-600 dark:text-red-400">
                      {formatIDR(diff)} — Kurang
                    </p>
                  )}
                </div>
              </div>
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
