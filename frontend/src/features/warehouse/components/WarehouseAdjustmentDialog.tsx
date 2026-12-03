import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";
import { Spinner } from "@/components/ui/spinner";
import type { WarehouseInventoryItem } from "../data/warehouseData";

interface WarehouseAdjustmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: WarehouseInventoryItem[];
  selectedItem?: WarehouseInventoryItem | null;
  onSuccess?: () => void;
}

export function WarehouseAdjustmentDialog({
  open,
  onOpenChange,
  items,
  selectedItem,
  onSuccess,
}: WarehouseAdjustmentDialogProps) {
  const { authorizedFetch } = useAuth();
  const [selectedProductId, setSelectedProductId] = React.useState<string>("");
  const [location, setLocation] = React.useState<"WAREHOUSE" | "DISPLAY">(
    "DISPLAY"
  );
  const [actualStockInput, setActualStockInput] = React.useState<string>("0");
  const [reason, setReason] = React.useState<string>("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const wasOpenRef = React.useRef(false);

  React.useEffect(() => {
    if (open && !wasOpenRef.current) {
      if (selectedItem) {
        setSelectedProductId(selectedItem.productId || selectedItem.id);
        setActualStockInput(
          String(
            location === "WAREHOUSE"
              ? selectedItem.warehouseStock
              : selectedItem.displayStock
          )
        );
      } else if (items.length > 0 && !selectedProductId) {
        setSelectedProductId(items[0].productId || items[0].id);
        setActualStockInput(
          String(
            location === "WAREHOUSE"
              ? items[0].warehouseStock
              : items[0].displayStock
          )
        );
      }
      setReason("");
      setErrorMsg(null);
    }
    wasOpenRef.current = open;
  }, [open, selectedItem, items, location, selectedProductId]);

  const currentItem = React.useMemo(() => {
    return (
      items.find(
        (i) => i.productId === selectedProductId || i.id === selectedProductId
      ) ||
      selectedItem ||
      null
    );
  }, [items, selectedProductId, selectedItem]);

  // When location changes, update default actualStock to the current stock
  const handleLocationChange = (loc: "WAREHOUSE" | "DISPLAY") => {
    setLocation(loc);
    if (currentItem) {
      setActualStockInput(
        String(
          loc === "WAREHOUSE"
            ? currentItem.warehouseStock
            : currentItem.displayStock
        )
      );
    }
  };

  const parsedActualStock =
    actualStockInput.trim() === "" ? NaN : Number(actualStockInput);
  const hasValidActualStock =
    Number.isFinite(parsedActualStock) && parsedActualStock >= 0;
  const currentSystemStock =
    location === "WAREHOUSE"
      ? (currentItem?.warehouseStock ?? 0)
      : (currentItem?.displayStock ?? 0);
  const delta = hasValidActualStock
    ? Math.floor(parsedActualStock) - currentSystemStock
    : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentItem) {
      setErrorMsg("Pilih produk terlebih dahulu");
      return;
    }
    if (!reason.trim() || reason.trim().length < 3) {
      setErrorMsg("Alasan penyesuaian harus diisi minimal 3 karakter");
      return;
    }
    if (!hasValidActualStock) {
      setErrorMsg("Stok fisik aktual harus berupa angka minimal 0");
      return;
    }

    const finalActualStock = Math.floor(parsedActualStock);

    try {
      setIsSubmitting(true);
      setErrorMsg(null);

      const targetProductId = currentItem.productId || currentItem.id;
      const res = await authorizedFetch("/inventory/adjustments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: targetProductId,
          location,
          actualStock: finalActualStock,
          reason: reason.trim(),
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        const apiError = errorData?.error;
        const errorMessage = Array.isArray(apiError?.details)
          ? apiError.details.join("; ")
          : apiError?.message || errorData?.message;
        throw new Error(
          errorMessage || `Gagal menyimpan penyesuaian stok (${res.status})`
        );
      }

      toast.add({
        title: "Penyesuaian stok berhasil disimpan",
        description: `${currentItem.name} (${location}): ${currentSystemStock} ➔ ${finalActualStock} (${delta >= 0 ? `+${delta}` : delta})`,
      });

      onOpenChange(false);
      onSuccess?.();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan";
      setErrorMsg(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Penyesuaian Stok (Stock Opname)</DialogTitle>
          <DialogDescription>
            Sesuaikan pencatatan stok sistem dengan perhitungan fisik riil.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="flex flex-col gap-4 py-4">
            {errorMsg && (
              <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-xs font-medium text-destructive">
                {errorMsg}
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="product-select">Pilih Produk</Label>
              {selectedItem ? (
                <div className="rounded-lg border border-border/80 bg-muted/40 p-3 text-sm">
                  <div className="font-medium text-foreground">
                    {selectedItem.name}
                  </div>
                  <div className="text-xs font-mono text-muted-foreground mt-0.5">
                    SKU: {selectedItem.sku} | Gudang:{" "}
                    {selectedItem.warehouseStock} | Etalase:{" "}
                    {selectedItem.displayStock}
                  </div>
                </div>
              ) : (
                <Select
                  value={selectedProductId}
                  onValueChange={(val) => {
                    if (!val) return;
                    setSelectedProductId(val);
                    const p = items.find((i) => (i.productId || i.id) === val);
                    if (p) {
                      setActualStockInput(
                        String(
                          location === "WAREHOUSE"
                            ? p.warehouseStock
                            : p.displayStock
                        )
                      );
                    }
                  }}
                >
                  <SelectTrigger
                    id="product-select"
                    className="w-full data-[size=default]:h-9"
                  >
                    <SelectValue placeholder="Pilih produk..." />
                  </SelectTrigger>
                  <SelectContent className="max-h-56">
                    {items.map((item) => (
                      <SelectItem
                        key={item.productId || item.id}
                        value={item.productId || item.id}
                      >
                        {item.name} ({item.sku})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="location-select">Lokasi Stok</Label>
                <Select
                  value={location}
                  onValueChange={(val) =>
                    handleLocationChange(val as "WAREHOUSE" | "DISPLAY")
                  }
                >
                  <SelectTrigger
                    id="location-select"
                    className="w-full data-[size=default]:h-9"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DISPLAY">Etalase (Display)</SelectItem>
                    <SelectItem value="WAREHOUSE">
                      Gudang (Warehouse)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="actual-stock">Stok Fisik Aktual</Label>
                <Input
                  id="actual-stock"
                  type="number"
                  min={0}
                  step={1}
                  value={actualStockInput}
                  onChange={(e) => setActualStockInput(e.target.value)}
                  className="h-9 font-medium"
                  required
                />
              </div>
            </div>

            <div className="rounded-lg border border-border/80 bg-muted/20 p-3 text-xs flex justify-between items-center">
              <span className="text-muted-foreground">
                Sistem saat ini:{" "}
                <strong className="text-foreground">
                  {currentSystemStock}
                </strong>
              </span>
              <span className="font-semibold">
                Selisih:{" "}
                <span
                  className={
                    delta > 0
                      ? "text-emerald-600 dark:text-emerald-400"
                      : delta < 0
                        ? "text-destructive"
                        : "text-muted-foreground"
                  }
                >
                  {delta > 0 ? `+${delta}` : delta} unit
                </span>
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="adjustment-reason">
                Alasan Penyesuaian <span className="text-destructive">*</span>
              </Label>
              <Input
                id="adjustment-reason"
                placeholder="Contoh: Selisih opname fisik, barang rusak, dll"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="h-9"
                minLength={3}
                maxLength={255}
                required
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting} className="gap-1.5">
              {isSubmitting && <Spinner className="size-4" />}
              <span>
                {isSubmitting ? "Menyimpan..." : "Simpan Penyesuaian"}
              </span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
