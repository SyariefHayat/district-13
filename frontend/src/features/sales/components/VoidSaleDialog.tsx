import * as React from "react";
import { IconAlertTriangle } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatIDR, type SaleTransaction } from "../data/salesData";

interface VoidSaleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction: SaleTransaction | null;
  onConfirm: (id: string, reason: string) => Promise<boolean>;
}

export function VoidSaleDialog({
  open,
  onOpenChange,
  transaction,
  onConfirm,
}: VoidSaleDialogProps) {
  const [reason, setReason] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (open) {
      setReason("");
      setError(null);
      setIsSubmitting(false);
    }
  }, [open]);

  if (!transaction) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = reason.trim();
    if (!trimmed) {
      setError("Alasan pembatalan harus diisi.");
      return;
    }
    if (trimmed.length > 255) {
      setError("Alasan tidak boleh lebih dari 255 karakter.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const success = await onConfirm(transaction.id, trimmed);
    setIsSubmitting(false);

    if (success) {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-4 sm:p-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader className="gap-2.5">
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5 rounded-lg bg-destructive/10 p-1.5 text-destructive">
                <IconAlertTriangle className="size-4" />
              </div>
              <div className="space-y-1.5">
                <DialogTitle className="text-base font-semibold">
                  Batalkan transaksi?
                </DialogTitle>
                <DialogDescription className="text-sm leading-relaxed">
                  Periksa detail transaksi dan isi alasan pembatalan untuk
                  melanjutkan.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="rounded-lg border border-border bg-muted/40 p-3">
            <p className="text-xs font-medium text-muted-foreground">
              Nomor transaksi
            </p>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-sm font-semibold text-foreground">
                {transaction.transactionNumber}
              </p>
              <p className="text-sm font-semibold tabular-nums text-foreground">
                {formatIDR(transaction.totalAmount)}
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-amber-300/70 bg-amber-50 p-3 text-sm leading-relaxed text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200">
            Pembatalan akan mengembalikan stok produk ke display/etalase dan
            mencatat aktivitas ini pada log audit kasir.
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="void-reason" className="text-sm font-medium">
                Alasan pembatalan <span className="text-destructive">*</span>
              </Label>
              <span className="text-xs text-muted-foreground">
                {reason.length}/255
              </span>
            </div>
            <Textarea
              id="void-reason"
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Contoh: Salah input pesanan atau pelanggan membatalkan pesanan"
              maxLength={255}
              rows={3}
              className="min-h-20 resize-none text-sm leading-relaxed"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "void-reason-error" : undefined}
            />
            {error && (
              <p id="void-reason-error" className="text-sm text-destructive">
                {error}
              </p>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={isSubmitting || !reason.trim()}
            >
              {isSubmitting ? "Memproses..." : "Ya, Batalkan Transaksi"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
