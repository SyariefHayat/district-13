import { useRef } from "react";
import {
  IconCheck,
  IconPrinter,
  IconPlus,
  IconBluetooth,
  IconRefresh,
} from "@tabler/icons-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/components/ui/toast";
import { formatIDR } from "@/features/product/data/productData";
import { formatSaleDate } from "@/features/sales/data/salesData";
import type { PosCompletedTransaction } from "../types/posTypes";
import {
  useBluetoothPrinter,
  mapPosTransactionToReceipt,
  getCachedStoreConfig,
  type ReceiptField,
} from "@/lib/escpos-printer";

interface PosReceiptModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction: PosCompletedTransaction | null;
  receiptFields: ReceiptField[];
  onStartNewTransaction: () => void;
}

export function PosReceiptModal({
  open,
  onOpenChange,
  transaction,
  receiptFields,
  onStartNewTransaction,
}: PosReceiptModalProps) {
  const receiptRef = useRef<HTMLDivElement>(null);
  const storeConfig = getCachedStoreConfig();
  const displayFields = new Set(receiptFields);

  const {
    isSupported: isBtSupported,
    status: btStatus,
    deviceName: btDeviceName,
    isPrinting: isBtPrinting,
    connect: connectBluetooth,
    printReceipt: printBtReceipt,
  } = useBluetoothPrinter();

  if (!transaction) return null;

  const handleBrowserPrint = () => {
    window.print();
  };

  const handleBluetoothPrint = async () => {
    try {
      if (!isBtSupported) {
        toast.add({
          title: "Web Bluetooth Tidak Didukung",
          description:
            "Browser ini tidak mendukung Web Bluetooth. Silakan gunakan Chrome di Android/Desktop via HTTPS, atau cetak melalui dialog browser.",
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
              pairRes.error ||
              "Gagal menyambungkan ke printer Bluetooth. Silakan gunakan Cetak Browser sebagai alternatif.",
            type: "warning",
          });
          return;
        }
      }

      const receiptData = mapPosTransactionToReceipt(transaction);
      const printRes = await printBtReceipt(receiptData);

      if (printRes.success) {
        toast.add({
          title: "Struk Berhasil Dicetak",
          description: "Perintah cetak ESC/POS telah dikirim ke printer.",
          type: "success",
        });
      } else {
        toast.add({
          title: "Gagal Mencetak via Bluetooth",
          description:
            printRes.error ||
            "Pastikan printer thermal menyala dan kertas tersedia. Transaksi Anda tetap tersimpan.",
          type: "warning",
        });
      }
    } catch (err: any) {
      toast.add({
        title: "Kendala Printer",
        description: err.message || "Gagal memproses pencetakan struk.",
        type: "warning",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 overflow-hidden sm:max-h-[90vh] flex flex-col">
        {/* Success Header Banner */}
        <div className="bg-emerald-500/10 border-b border-emerald-500/20 p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-sm">
              <IconCheck className="size-6 stroke-[2.5]" />
            </div>
            <div>
              <DialogTitle className="text-base font-bold text-emerald-950 dark:text-emerald-100">
                Transaksi Berhasil!
              </DialogTitle>
              <DialogDescription className="text-xs text-emerald-700 dark:text-emerald-300 font-mono">
                {transaction.transactionNumber}
              </DialogDescription>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <Badge className="bg-emerald-600 hover:bg-emerald-600 text-white text-[11px] px-2.5 py-0.5">
              LUNAS
            </Badge>
            {isBtSupported && (
              <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-mono">
                <IconBluetooth
                  className={`size-3 ${btStatus === "connected" ? "text-emerald-500" : "text-muted-foreground"}`}
                />
                {btStatus === "connected"
                  ? btDeviceName || "Thermal Ready"
                  : "BT Standby"}
              </span>
            )}
          </div>
        </div>

        {/* Digital Printable Receipt Area */}
        <div className="flex-1 overflow-y-auto p-5 bg-card">
          <div
            ref={receiptRef}
            className="p-5 rounded-xl border border-dashed border-border bg-muted/20 font-mono text-xs flex flex-col gap-3 shadow-2xs print:border-none print:p-0 print:bg-white print:text-black"
          >
            {/* Store Branding */}
            {(displayFields.has("logo") ||
              displayFields.has("storeName") ||
              displayFields.has("storeAddress")) && (
              <div className="text-center flex flex-col items-center gap-0.5">
                {displayFields.has("logo") && (
                  <img
                    src="/logo/logo.png"
                    alt="Logo toko"
                    className="mb-1 h-8 w-auto max-w-36 object-contain brightness-0 print:brightness-0"
                  />
                )}
                {displayFields.has("storeName") && (
                  <h3 className="font-bold text-sm tracking-wider uppercase text-foreground print:text-black">
                    {storeConfig.storeName || "DISTRICT 13 CAFE & WARKOP"}
                  </h3>
                )}
                {displayFields.has("storeAddress") && (
                  <p className="text-[10px] text-muted-foreground print:text-gray-600">
                    {storeConfig.storeAddress ||
                      "Jl. Boulevard No. 13 · District 13 POS"}
                  </p>
                )}
              </div>
            )}

            {(displayFields.has("storeName") ||
              displayFields.has("storeAddress")) &&
              (displayFields.has("transactionNumber") ||
                displayFields.has("date") ||
                displayFields.has("cashierName") ||
                displayFields.has("paymentMethod")) && (
                <Separator className="border-dashed" />
              )}

            {/* Meta Information */}
            {(displayFields.has("transactionNumber") ||
              displayFields.has("date") ||
              displayFields.has("cashierName") ||
              displayFields.has("paymentMethod")) && (
              <div className="flex flex-col gap-1 text-[11px] text-muted-foreground print:text-gray-700">
                {displayFields.has("transactionNumber") && (
                  <div className="flex justify-between">
                    <span>No. Transaksi:</span>
                    <span className="font-bold text-foreground print:text-black">
                      {transaction.transactionNumber}
                    </span>
                  </div>
                )}
                {displayFields.has("date") && (
                  <div className="flex justify-between">
                    <span>Tanggal & Waktu:</span>
                    <span>{formatSaleDate(transaction.createdAt)}</span>
                  </div>
                )}
                {displayFields.has("cashierName") && (
                  <div className="flex justify-between">
                    <span>Kasir:</span>
                    <span>{transaction.cashierName}</span>
                  </div>
                )}
                {displayFields.has("paymentMethod") && (
                  <div className="flex justify-between">
                    <span>Metode Bayar:</span>
                    <span className="font-semibold text-foreground print:text-black">
                      {transaction.paymentMethod}
                    </span>
                  </div>
                )}
              </div>
            )}

            {(displayFields.has("transactionNumber") ||
              displayFields.has("date") ||
              displayFields.has("cashierName") ||
              displayFields.has("paymentMethod")) &&
              (displayFields.has("items") ||
                displayFields.has("subtotal") ||
                displayFields.has("discount") ||
                displayFields.has("total")) && (
                <Separator className="border-dashed" />
              )}

            {/* Itemized Table */}
            {displayFields.has("items") && (
              <div className="flex flex-col gap-2 py-1">
                {transaction.items.map((item, idx) => (
                  <div key={idx} className="flex flex-col gap-0.5">
                    <div className="flex justify-between font-medium text-foreground print:text-black">
                      <span className="truncate pr-2">
                        {item.quantity}x {item.productName}
                      </span>
                      <span>{formatIDR(item.subtotalPrice)}</span>
                    </div>

                    {item.addons && item.addons.length > 0 && (
                      <div className="pl-3 text-[10px] text-muted-foreground print:text-gray-600">
                        {item.addons.map((a) => (
                          <div key={a.id} className="flex justify-between">
                            <span>+ {a.name}</span>
                            <span>{formatIDR(a.price * item.quantity)}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {item.notes && (
                      <div className="pl-3 text-[10px] italic text-amber-600 dark:text-amber-400 print:text-gray-600">
                        Note: &ldquo;{item.notes}&rdquo;
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {displayFields.has("items") &&
              (displayFields.has("subtotal") ||
                displayFields.has("discount") ||
                displayFields.has("total") ||
                displayFields.has("paidAmount") ||
                displayFields.has("change")) && (
                <Separator className="border-dashed" />
              )}

            {/* Total Calculations */}
            {(displayFields.has("subtotal") ||
              displayFields.has("discount") ||
              displayFields.has("total") ||
              displayFields.has("paidAmount") ||
              displayFields.has("change")) && (
              <div className="flex flex-col gap-1 text-xs">
                {displayFields.has("subtotal") && (
                  <div className="flex justify-between text-muted-foreground print:text-gray-700">
                    <span>Subtotal</span>
                    <span>{formatIDR(transaction.subtotalAmount)}</span>
                  </div>
                )}

                {displayFields.has("discount") &&
                  transaction.discountAmount > 0 && (
                    <div className="flex justify-between font-medium text-emerald-600 dark:text-emerald-400 print:text-gray-800">
                      <span>
                        Diskon{" "}
                        {transaction.discountReason
                          ? `(${transaction.discountReason})`
                          : ""}
                      </span>
                      <span>-{formatIDR(transaction.discountAmount)}</span>
                    </div>
                  )}

                {displayFields.has("total") && (
                  <div className="flex justify-between border-t border-dashed pt-1 text-sm font-bold text-foreground print:text-black">
                    <span>TOTAL TAGIHAN</span>
                    <span className="font-black text-primary print:text-black">
                      {formatIDR(transaction.totalAmount)}
                    </span>
                  </div>
                )}

                {displayFields.has("paidAmount") && (
                  <div className="flex justify-between pt-1 text-muted-foreground print:text-gray-700">
                    <span>
                      {transaction.paymentMethod === "CASH"
                        ? "Tunai Diterima"
                        : "Jumlah QRIS"}
                    </span>
                    <span>{formatIDR(transaction.paidAmount)}</span>
                  </div>
                )}

                {displayFields.has("change") &&
                  transaction.paymentMethod === "CASH" && (
                    <div className="flex justify-between font-bold text-foreground print:text-black">
                      <span>Kembalian</span>
                      <span>{formatIDR(transaction.changeAmount)}</span>
                    </div>
                  )}
              </div>
            )}

            {displayFields.has("footer") && (
              <>
                <Separator className="border-dashed" />
                <div className="flex flex-col gap-0.5 pt-1 text-center text-[10px] text-muted-foreground print:text-gray-600">
                  <p className="whitespace-pre-line font-semibold">
                    {storeConfig.receiptFooter ||
                      "Terima Kasih Atas Kunjungan Anda!"}
                  </p>
                </div>
              </>
            )}

            {displayFields.has("shiftId") && (
              <div className="text-center font-mono text-[9px] text-muted-foreground print:text-gray-600">
                ID Shift: {transaction.shiftId.slice(0, 8)}...
              </div>
            )}
          </div>
        </div>

        {/* Modal Actions */}
        <DialogFooter className="p-4 bg-muted/20 border-t flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="default"
              onClick={handleBluetoothPrint}
              disabled={isBtPrinting}
              className="gap-2 text-xs min-h-[44px] px-4 font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {isBtPrinting ? (
                <IconRefresh className="size-4 animate-spin" />
              ) : (
                <IconBluetooth className="size-4" />
              )}
              <span>{isBtPrinting ? "Mencetak..." : "Cetak Bluetooth"}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={handleBrowserPrint}
              className="gap-2 text-xs min-h-[44px] px-3 font-semibold text-muted-foreground"
              title="Cetak via browser atau simpan PDF"
            >
              <IconPrinter className="size-4" />
              <span className="hidden sm:inline">Browser</span>
            </Button>
          </div>

          <Button
            type="button"
            onClick={onStartNewTransaction}
            className="gap-2 text-xs min-h-[44px] px-4 bg-primary hover:bg-primary/90 text-primary-foreground font-bold"
          >
            <IconPlus className="size-4" />
            <span>Langkah 4: Transaksi Baru</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
