import { Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Control, FieldErrors } from "react-hook-form";
import type { AddProductFormData } from "../../schemas/productFormSchema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface DetailProductProps {
  control: Control<AddProductFormData>;
  errors: FieldErrors<AddProductFormData>;
}

export function DetailProduct({ control, errors }: DetailProductProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Detail Produk</CardTitle>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Name */}
        <div className="space-y-2">
          <Label className="text-xs md:text-sm font-medium text-zinc-300">
            Nama Produk <span className="text-red-400">*</span>
          </Label>
          <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <Input
                type="text"
                autoComplete="off"
                placeholder="Contoh: Kopi Susu Racik, Indomie Goreng + Telur, dll."
                className="h-10 text-sm"
                value={field.value ?? ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
                ref={field.ref}
              />
            )}
          />
          {errors.name && (
            <p className="text-xs text-red-500">{errors.name.message}</p>
          )}
        </div>

        {/* SKU & Barcode Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-xs md:text-sm font-medium text-zinc-300">
              SKU
            </Label>
            <Controller
              name="sku"
              control={control}
              render={({ field }) => (
                <Input
                  type="text"
                  autoComplete="off"
                  placeholder="Contoh: KOP-1001"
                  className="h-10 text-sm"
                  {...field}
                />
              )}
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs md:text-sm font-medium text-zinc-300">
              Barcode
            </Label>
            <Controller
              name="barcode"
              control={control}
              render={({ field }) => (
                <Input
                  type="text"
                  autoComplete="off"
                  placeholder="Contoh: 899123456789"
                  className="h-10 text-sm"
                  {...field}
                />
              )}
            />
          </div>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <Label className="text-xs md:text-sm font-medium text-zinc-300">
            Deskripsi
          </Label>
          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <Textarea
                rows={4}
                placeholder="Tuliskan deskripsi lengkap produk untuk informasi pelanggan..."
                className="resize-none text-sm"
                {...field}
              />
            )}
          />
          <p className="text-xs text-zinc-500">
            Tambahkan deskripsi produk untuk visibilitas dan informasi yang
            lebih baik.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
