import {
  IconCheck,
  IconClock,
  IconPrinter,
  IconReceipt,
  IconUser,
  IconX,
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
import {
  formatIDR,
  formatReportDate,
  type SalesReportItem,
} from "../data/salesReportData";

interface SalesReportDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction: SalesReportItem | null;
}

export function SalesReportDetailDialog({
  open,
  onOpenChange,
  transaction,
}: SalesReportDetailDialogProps) {
  if (!transaction) return null;

  const isVoided = transaction.status === "VOIDED";

  const handlePrint = () => {
    window.print();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-xl"
      >
        <div className="shrink-0 border-b border-border bg-muted/40 p-4 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <div className="rounded-lg bg-primary/10 p-2 text-primary">
                <IconReceipt className="size-5" />
              </div>
              <div className="min-w-0">
                <DialogTitle className="text-base font-semibold">
                  Rincian Transaksi
                </DialogTitle>
                <DialogDescription className="truncate font-mono text-xs">
                  {transaction.transactionNumber}
                </DialogDescription>
              </div>
            </div>
            <Badge
              variant={isVoided ? "destructive" : "default"}
              className="gap-1 px-2.5 py-0.5"
            >
              {isVoided ? (
                <>
                  <IconX className="size-3" />
                  <span>Dibatalkan</span>
                </>
              ) : (
                <>
                  <IconCheck className="size-3" />
                  <span>Selesai</span>
                </>
              )}
            </Badge>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2 text-xs text-muted-foreground sm:grid-cols-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <IconClock className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="min-w-0">
                {formatReportDate(transaction.createdAt)}
              </span>
            </div>
            <div className="flex min-w-0 items-center gap-1.5 sm:justify-end">
              <IconUser className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="truncate">
                Kasir: {transaction.cashierName || "Petugas"}
              </span>
            </div>
          </div>
        </div>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Item Pesanan
          </p>

          {transaction.items && transaction.items.length > 0 ? (
            <div className="divide-y divide-border">
              {transaction.items.map((item, index) => (
                <div
                  key={item.id || index}
                  className="py-2.5 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="break-words text-sm font-medium text-foreground">
                        {item.productName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.quantity} x {formatIDR(item.unitPrice)}
                      </p>
                    </div>
                    <span className="shrink-0 text-right text-sm font-semibold text-foreground">
                      {formatIDR(item.subtotalAmount)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs italic text-muted-foreground">
              Tidak ada rincian item (transaksi langsung).
            </p>
          )}

          <Separator className="my-2" />

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span>{formatIDR(transaction.subtotalAmount)}</span>
            </div>

            {transaction.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>
                  Diskon{" "}
                  {transaction.discountReason
                    ? `(${transaction.discountReason})`
                    : ""}
                </span>
                <span>-{formatIDR(transaction.discountAmount)}</span>
              </div>
            )}

            <div className="flex justify-between border-t border-border pt-1 text-sm font-bold text-foreground">
              <span>Total Pembayaran</span>
              <span>{formatIDR(transaction.totalAmount)}</span>
            </div>

            <div className="flex justify-between pt-1 text-muted-foreground">
              <span>Metode Pembayaran</span>
              <span className="font-semibold">{transaction.paymentMethod}</span>
            </div>

            <div className="flex justify-between text-muted-foreground">
              <span>Nominal Dibayar</span>
              <span>{formatIDR(transaction.paidAmount)}</span>
            </div>

            <div className="flex justify-between text-muted-foreground">
              <span>Kembalian</span>
              <span>{formatIDR(transaction.changeAmount)}</span>
            </div>
          </div>
        </div>

        <DialogFooter className="mx-0 mb-0 shrink-0 flex-col-reverse gap-3 rounded-b-xl border-t border-border bg-muted/30 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
          <div />
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrint}
              className="gap-1.5"
            >
              <IconPrinter className="size-4" />
              <span>Cetak Browser</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Tutup
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
