import { useState } from "react";
import {
  IconAlertCircle,
  IconArrowRight,
  IconMinus,
  IconPlus,
  IconShoppingCart,
  IconTrash,
} from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  formatIDR,
  getPresetImageForCategory,
} from "@/features/product/data/productData";
import type { PosCartItem } from "../types/posTypes";
import type { CashierShift } from "@/features/cashier/data/cashierData";

interface PosCartProps {
  cart: PosCartItem[];
  productImages?: Record<string, string>;
  currentShift: CashierShift | null;
  manualDiscount: number;
  onManualDiscountChange: (value: number) => void;
  orderNotes: string;
  onOrderNotesChange: (notes: string) => void;
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  onUpdateQuantity: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClearCart: () => void;
  onCheckoutClick: () => void;
}

export function PosCart({
  cart,
  productImages = {},
  currentShift,
  manualDiscount,
  onManualDiscountChange,
  orderNotes,
  onOrderNotesChange,
  subtotal,
  discountAmount,
  totalAmount,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCheckoutClick,
}: PosCartProps) {
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [showDiscountInput, setShowDiscountInput] = useState(false);
  const isShiftOpen = Boolean(currentShift && !currentShift.closedAt);

  return (
    <div className="flex flex-col h-full rounded-xl border bg-card shadow-xs overflow-hidden">
      {/* 1. Header: Pesanan Saat Ini + Shift Badge + Clear */}
      <div className="px-4 py-3.5 border-b flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="font-semibold text-base text-foreground truncate">
            Pesanan Saat Ini
          </h2>
          <Badge
            variant="outline"
            className={
              isShiftOpen
                ? "text-[11px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 shrink-0"
                : "text-[11px] bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 shrink-0"
            }
          >
            {isShiftOpen ? "Shift Aktif" : "Shift Tutup"}
          </Badge>
        </div>

        {cart.length > 0 && (
          <button
            type="button"
            onClick={onClearCart}
            className="text-xs font-medium text-muted-foreground hover:text-destructive shrink-0 cursor-pointer"
          >
            Hapus semua
          </button>
        )}
      </div>

      {/* 2. Cart Items List */}
      <div className="flex-1 overflow-y-auto px-4 divide-y divide-border/50">
        {cart.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full min-h-[180px] text-center py-8 text-muted-foreground">
            <div className="p-3 rounded-full bg-muted/60 mb-2.5">
              <IconShoppingCart className="size-7 stroke-[1.5]" />
            </div>
            <p className="font-medium text-sm text-foreground">
              Belum ada pesanan
            </p>
            <p className="text-xs mt-1 max-w-[210px]">
              Pilih menu produk di sebelah kiri untuk mulai membuat pesanan.
            </p>
          </div>
        ) : (
          <>
            {cart.map((item) => {
              const addonSum = item.selectedAddons.reduce(
                (sum, a) => sum + a.price,
                0
              );
              const itemUnitPrice = item.unitPrice + addonSum;
              const imgSrc =
                productImages[item.productId] ||
                getPresetImageForCategory(item.categoryName);

              return (
                <div
                  key={item.cartItemId}
                  className="py-3 flex items-center justify-between gap-2.5"
                >
                  <img
                    src={imgSrc}
                    alt={item.name}
                    className="size-10 rounded-lg object-cover border border-border/60 shrink-0 bg-muted"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm text-foreground truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {formatIDR(itemUnitPrice)}
                    </p>
                    {item.selectedAddons.length > 0 && (
                      <p className="text-[11px] text-muted-foreground truncate">
                        + {item.selectedAddons.map((a) => a.name).join(", ")}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="inline-flex items-center rounded-md border bg-background">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.cartItemId, -1)}
                        aria-label="Kurangi jumlah"
                        className="size-7 flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        <IconMinus className="size-3" />
                      </button>
                      <span className="w-6 text-center text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.cartItemId, 1)}
                        disabled={
                          item.displayStock > 0 &&
                          item.quantity >= item.displayStock
                        }
                        aria-label="Tambah jumlah"
                        className="size-7 flex items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40 cursor-pointer"
                      >
                        <IconPlus className="size-3" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.cartItemId)}
                      aria-label="Hapus item"
                      className="size-7 rounded-md flex items-center justify-center text-destructive/80 hover:text-destructive hover:bg-destructive/10 cursor-pointer transition-colors"
                    >
                      <IconTrash className="size-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}

            {/* + Tambah Catatan */}
            <div className="py-3 space-y-2">
              <button
                type="button"
                onClick={() => setShowNoteInput((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <IconPlus className="size-3.5" />
                <span>{orderNotes ? "Ubah Catatan" : "Tambah Catatan"}</span>
              </button>

              {(showNoteInput || orderNotes.length > 0) && (
                <Input
                  value={orderNotes}
                  onChange={(e) => onOrderNotesChange(e.target.value)}
                  placeholder="Tambah catatan order (opsional)..."
                  className="h-8 text-xs"
                />
              )}
            </div>
          </>
        )}
      </div>

      {/* 3. Summary & Checkout CTA */}
      <div className="p-4 border-t bg-card flex flex-col gap-3 shrink-0">
        <div className="space-y-1.5 text-xs">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span className="tabular-nums text-foreground font-medium">
              {formatIDR(subtotal)}
            </span>
          </div>

          <div className="flex justify-between items-center text-muted-foreground">
            <button
              type="button"
              onClick={() => setShowDiscountInput((prev) => !prev)}
              className="hover:text-foreground underline-offset-2 hover:underline cursor-pointer"
            >
              Diskon {showDiscountInput ? "(tutup)" : "(atur)"}
            </button>
            <span
              className={`tabular-nums font-medium ${
                discountAmount > 0
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-foreground"
              }`}
            >
              {discountAmount > 0
                ? `-${formatIDR(discountAmount)}`
                : formatIDR(0)}
            </span>
          </div>

          {showDiscountInput && (
            <div className="relative pt-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 pt-0.5 text-xs text-muted-foreground">
                Rp
              </span>
              <Input
                type="number"
                min={0}
                value={manualDiscount > 0 ? manualDiscount : ""}
                onChange={(e) =>
                  onManualDiscountChange(
                    Math.max(0, Number.parseInt(e.target.value, 10) || 0)
                  )
                }
                placeholder="Masukkan diskon (Rp)"
                className="h-8 pl-9 text-xs"
              />
            </div>
          )}

          <div className="flex justify-between items-center pt-2 border-t border-border/60 text-sm font-bold">
            <span className="text-foreground">Total</span>
            <span className="text-base tabular-nums text-foreground">
              {formatIDR(totalAmount)}
            </span>
          </div>
        </div>

        {!isShiftOpen && (
          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-700 dark:text-amber-300">
            <IconAlertCircle className="size-4 shrink-0" />
            <span>
              Buka shift terlebih dahulu di Ringkasan untuk memproses transaksi.
            </span>
          </div>
        )}

        <Button
          type="button"
          size="default"
          onClick={onCheckoutClick}
          disabled={!isShiftOpen || cart.length === 0}
          className="w-full h-11 text-sm font-semibold gap-2 shadow-xs"
        >
          <span>Bayar {formatIDR(totalAmount)}</span>
          <IconArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
