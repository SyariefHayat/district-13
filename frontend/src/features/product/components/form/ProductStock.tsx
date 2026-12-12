import { Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Control, FieldErrors } from "react-hook-form";
import type { AddProductFormData } from "../../schemas/productFormSchema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ProductStockProps {
  control: Control<AddProductFormData>;
  errors: FieldErrors<AddProductFormData>;
  warehouseStock: number;
  displayStock: number;
}

function formatStock(value?: number): string {
  if (value === undefined || value === null || value === 0) return "";
  return value.toLocaleString("id-ID");
}

function parseStock(raw: string): number {
  const clean = raw.replace(/\D/g, "");
  return clean ? parseInt(clean, 10) : 0;
}

function parseOptionalStock(raw: string): number | undefined {
  return raw.trim() ? parseStock(raw) : undefined;
}

export function ProductStock({
  control,
  errors,
  warehouseStock,
  displayStock,
}: ProductStockProps) {
  const totalStock = (warehouseStock || 0) + (displayStock || 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Stok</CardTitle>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Stok Gudang */}
        <div className="space-y-2">
          <Label className="text-xs md:text-sm font-medium text-zinc-300">
            Stok Gudang
          </Label>
          <Controller
            name="warehouseStock"
            control={control}
            render={({ field }) => (
              <Input
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={formatStock(field.value)}
                onChange={(e) => field.onChange(parseStock(e.target.value))}
                className="h-10 text-sm"
              />
            )}
          />
          {errors.warehouseStock && (
            <p className="text-xs text-red-500">
              {errors.warehouseStock.message}
            </p>
          )}
          <p className="text-[11px] text-zinc-500">
            Jumlah unit stok cadangan yang disimpan di gudang penyimpanan.
          </p>
        </div>

        {/* Stok Display */}
        <div className="space-y-2">
          <Label className="text-xs md:text-sm font-medium text-zinc-300">
            Stok Display
          </Label>
          <Controller
            name="displayStock"
            control={control}
            render={({ field }) => (
              <Input
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={formatStock(field.value)}
                onChange={(e) => field.onChange(parseStock(e.target.value))}
                className="h-10 text-sm"
              />
            )}
          />
          {errors.displayStock && (
            <p className="text-xs text-red-500">
              {errors.displayStock.message}
            </p>
          )}
          <p className="text-[11px] text-zinc-500">
            Jumlah unit stok yang dipajang di etalase dan siap ditransaksikan
            oleh kasir.
          </p>
        </div>

        {/* Summary Pill: Total Stok */}
        <div className="rounded-lg border border-border bg-muted/40 p-3 text-xs flex items-center justify-between">
          <span className="text-zinc-400">Total Stok Masuk:</span>
          <span className="font-semibold text-zinc-100">
            {totalStock.toLocaleString("id-ID")} Unit
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label className="text-xs font-medium text-zinc-300 md:text-sm">
              Batas Minimum Stok
            </Label>
            <Controller
              name="minStock"
              control={control}
              render={({ field }) => (
                <Input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={formatStock(field.value)}
                  onChange={(event) =>
                    field.onChange(parseStock(event.target.value))
                  }
                  className="h-10 text-sm"
                />
              )}
            />
            {errors.minStock && (
              <p className="text-xs text-red-500">{errors.minStock.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-medium text-zinc-300 md:text-sm">
              Batas Maksimum Stok
            </Label>
            <Controller
              name="maxStock"
              control={control}
              render={({ field }) => (
                <Input
                  type="text"
                  inputMode="numeric"
                  placeholder="Tidak dibatasi"
                  value={formatStock(field.value)}
                  onChange={(event) =>
                    field.onChange(parseOptionalStock(event.target.value))
                  }
                  className="h-10 text-sm"
                />
              )}
            />
            {errors.maxStock && (
              <p className="text-xs text-red-500">{errors.maxStock.message}</p>
            )}
          </div>
        </div>
        <p className="text-[11px] text-zinc-500">
          Batas minimum memicu perhatian saat stok menipis. Batas maksimum
          adalah target stok; kosongkan jika tidak dibatasi.
        </p>
      </CardContent>
    </Card>
  );
}
