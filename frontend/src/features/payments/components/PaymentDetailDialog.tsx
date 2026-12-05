import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  formatPaymentAmount,
  PAYMENT_TYPE_LABELS,
  type PaymentMethodItem,
} from "../data/paymentData";

interface PaymentDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payment: PaymentMethodItem | null;
}

export function PaymentDetailDialog({
  open,
  onOpenChange,
  payment,
}: PaymentDetailDialogProps) {
  if (!payment) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="grid-rows-[auto_minmax(0,1fr)] max-h-[70dvh] max-w-md overflow-hidden">
        <DialogHeader>
          <div className="flex items-center justify-between pr-6">
            <DialogTitle className="text-lg font-semibold">
              Detail Metode Pembayaran
            </DialogTitle>
            <Badge
              variant="outline"
              className={
                payment.isActive
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium"
                  : "border-muted text-muted-foreground font-medium"
              }
            >
              {payment.isActive ? "Aktif" : "Nonaktif"}
            </Badge>
          </div>
          <DialogDescription className="font-mono text-xs">
            Kode: {payment.code}
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 space-y-2.5 overflow-y-auto overscroll-contain py-1 pr-1 text-sm">
          <div className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl border bg-muted/30 p-3">
            <div className="min-w-0 space-y-0.5">
              <span className="block text-xs text-muted-foreground">
                Nama Metode
              </span>
              <span className="block break-words font-semibold text-foreground">
                {payment.name}
              </span>
            </div>
            <div className="min-w-0 space-y-0.5">
              <span className="block text-xs text-muted-foreground">
                Kategori
              </span>
              <span className="block break-words font-medium text-foreground">
                {PAYMENT_TYPE_LABELS[payment.type]}
              </span>
            </div>
            <div className="min-w-0 space-y-0.5">
              <span className="block text-xs text-muted-foreground">
                Provider
              </span>
              <span className="block break-words font-medium text-foreground">
                {payment.provider}
              </span>
            </div>
            <div className="min-w-0 space-y-0.5">
              <span className="block text-xs text-muted-foreground">
                Nomor Akun / ID
              </span>
              <span className="block break-all font-mono text-xs text-foreground">
                {payment.accountNumber || "-"}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl border bg-card p-3">
            <div className="space-y-0.5">
              <span className="block text-xs text-muted-foreground">
                Biaya MDR
              </span>
              <span className="block font-medium text-foreground">
                {payment.feePercentage === 0
                  ? "Gratis (0%)"
                  : `${payment.feePercentage.toFixed(1)}%`}
              </span>
            </div>
            <div className="space-y-0.5">
              <span className="block text-xs text-muted-foreground">
                Settlement
              </span>
              <span className="block break-words font-medium text-foreground">
                {payment.settlementTime}
              </span>
            </div>
            <div className="space-y-0.5">
              <span className="block text-xs text-muted-foreground">
                Minimal Transaksi
              </span>
              <span className="block font-medium text-foreground">
                {formatPaymentAmount(payment.minAmount)}
              </span>
            </div>
            <div className="space-y-0.5">
              <span className="block text-xs text-muted-foreground">
                Total Transaksi
              </span>
              <span className="block font-semibold tabular-nums text-foreground">
                {payment.transactionCount.toLocaleString("id-ID")} trx
              </span>
            </div>
            <div className="col-span-2 space-y-0.5">
              <span className="block text-xs text-muted-foreground">
                Total Omzet Terproses
              </span>
              <span className="block font-semibold tabular-nums text-foreground">
                {formatPaymentAmount(payment.totalVolume)}
              </span>
            </div>
          </div>

          {payment.description && (
            <div className="rounded-lg bg-muted/40 p-2.5 text-xs text-muted-foreground leading-relaxed">
              <span className="font-semibold text-foreground block mb-0.5">
                Catatan Kasir:
              </span>
              {payment.description}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
