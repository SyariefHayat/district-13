import {
  IconCheck,
  IconClock,
  IconPrinter,
  IconReceipt,
  IconUser,
  IconX,
  IconBluetooth,
  IconRefresh,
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
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/context/auth-context";
import {
  formatIDR,
  formatSaleDate,
  type SaleTransaction,
} from "../data/salesData";
import {
  useBluetoothPrinter,
  mapSaleTransactionToReceipt,
  saveCachedStoreConfig,
  type ReceiptField,
} from "@/lib/escpos-printer";

interface SaleDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction: SaleTransaction | null;
  onVoidClick?: (transaction: SaleTransaction) => void;
}

export function SaleDetailDialog({
  open,
  onOpenChange,
  transaction,
  onVoidClick,
}: SaleDetailDialogProps) {
  const { authorizedFetch } = useAuth();
  const {
    isSupported: isBtSupported,
    status: btStatus,
    isPrinting: isBtPrinting,
    connect: connectBluetooth,
    printReceipt: printBtReceipt,
  } = useBluetoothPrinter();

  if (!transaction) return null;

  const isVoided = transaction.status === "VOIDED";

  const handlePrint = () => {
    window.print();
  };

  const handleBluetoothPrint = async () => {
    try {
      if (!isBtSupported) {
        toast.add({
          title: "Web Bluetooth Tidak Didukung",
          description:
            "Gunakan browser Chrome di Android/Desktop via HTTPS untuk mencetak via Bluetooth.",
          type: "warning",
        });
        return;
      }

      if (btStatus !== "connected") {
        const pairRes = await connectBluetooth();
        if (!pairRes.success) {
          toast.add({
            title: "Printer Bluetooth Belum Terhubung",
            description:
              pairRes.error || "Gagal menyambungkan printer Bluetooth.",
            type: "warning",
          });
          return;
        }
      }

      try {
        const settingsResponse = await authorizedFetch("/settings");
        if (settingsResponse.ok) {
          const settings = (await settingsResponse.json()) as {
            storeName?: string;
            storeAddress?: string;
            receiptFooter?: string;
            receiptFields?: ReceiptField[];
          };
          saveCachedStoreConfig(settings);
        }
      } catch {
        // Keep the cached receipt settings available when offline.
      }

      const receiptData = mapSaleTransactionToReceipt(transaction);
      const printRes = await printBtReceipt(receiptData);

      if (printRes.success) {
        toast.add({
          title: "Struk Berhasil Dicetak",
          description: "Struk transaksi telah dikirim ke printer Bluetooth.",
          type: "success",
        });
      } else {
        toast.add({
          title: "Gagal Mencetak via Bluetooth",
          description:
            printRes.error ||
            "Pastikan printer thermal menyala dan kertas tersedia.",
          type: "warning",
        });
      }
    } catch (err: any) {
      toast.add({
        title: "Kendala Printer",
        description: err.message || "Gagal memproses cetak struk.",
        type: "warning",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-xl"
      >
        {/* Receipt Header Banner */}
        <div className="shrink-0 border-b border-border bg-muted/40 p-4 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <div className="p-2 bg-primary/10 text-primary rounded-lg">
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

          {/* Meta Info */}
          <div className="mt-4 grid grid-cols-1 gap-2 text-xs text-muted-foreground sm:grid-cols-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <IconClock className="size-3.5 text-muted-foreground" />
              <span className="min-w-0">
                {formatSaleDate(transaction.createdAt)}
              </span>
            </div>
            <div className="flex min-w-0 items-center gap-1.5 sm:justify-end">
              <IconUser className="size-3.5 text-muted-foreground" />
              <span className="truncate">
                Kasir: {transaction.cashierName || "Petugas"}
              </span>
            </div>
          </div>

          {isVoided && (
            <div className="mt-3 rounded-lg border border-destructive/20 bg-destructive/10 p-2.5 text-xs text-destructive">
              <p className="font-semibold">Informasi Pembatalan (Void):</p>
              <p className="mt-0.5">
                Alasan: {transaction.voidReason || "Tidak ada keterangan"}
              </p>
              {transaction.voidedAt && (
                <p className="text-[11px] text-destructive/80 mt-0.5">
                  Waktu: {formatSaleDate(transaction.voidedAt)}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Item List */}
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Item Pesanan
          </p>

          {transaction.items && transaction.items.length > 0 ? (
            <div className="divide-y divide-border">
              {transaction.items.map((item, idx) => (
                <div
                  key={item.id || idx}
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

                  {item.addons && item.addons.length > 0 && (
                    <div className="mt-1 space-y-0.5 border-l-2 border-border pl-3">
                      {item.addons.map((ad, adIdx) => (
                        <div
                          key={ad.id || adIdx}
                          className="flex items-center justify-between text-xs text-muted-foreground"
                        >
                          <span>+ {ad.addonName}</span>
                          <span>
                            {formatIDR(ad.unitPrice * (ad.quantity || 1))}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs italic text-muted-foreground">
              Tidak ada rincian item (transaksi langsung).
            </p>
          )}

          <Separator className="my-2" />

          {/* Totals Breakdown */}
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

        {/* Dialog Footer Actions */}
        <DialogFooter className="mx-0 mb-0 shrink-0 flex-col-reverse gap-3 rounded-b-xl border-t border-border bg-muted/30 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
          <div>
            {!isVoided && onVoidClick && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  onOpenChange(false);
                  onVoidClick(transaction);
                }}
              >
                Void Transaksi
              </Button>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              variant="default"
              size="sm"
              onClick={handleBluetoothPrint}
              disabled={isBtPrinting}
              className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {isBtPrinting ? (
                <IconRefresh className="size-3.5 animate-spin" />
              ) : (
                <IconBluetooth className="size-3.5" />
              )}
              <span>{isBtPrinting ? "Mencetak..." : "Cetak Bluetooth"}</span>
            </Button>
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
