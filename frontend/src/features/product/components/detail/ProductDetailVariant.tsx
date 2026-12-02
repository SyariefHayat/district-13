import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import { formatIDR } from "../../data/productData";
import { IconAdjustmentsHorizontal } from "@tabler/icons-react";
import type { ProductDetailVariant as VariantItem } from "../../hooks/useProductDetail";

interface ProductDetailVariantProps {
  variants: VariantItem[];
}

/** Product variants list card. */
export function ProductDetailVariant({ variants }: ProductDetailVariantProps) {
  return (
    <Card className="bg-card border-border shadow-xs">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
            <IconAdjustmentsHorizontal className="size-4 text-sky-500" />
            <span>Pilihan Varian</span>
          </CardTitle>
          <Badge
            variant="outline"
            className="text-xs text-muted-foreground border-border"
          >
            {variants.length} Varian
          </Badge>
        </div>
        <CardDescription className="text-sm text-muted-foreground">
          Pilihan opsi, ukuran, atau penyajian produk
        </CardDescription>
      </CardHeader>
      <CardContent>
        {variants.length === 0 ? (
          <div className="text-sm text-muted-foreground py-3 text-center border border-dashed border-border rounded-xl">
            Tidak ada varian untuk produk ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {variants.map((v, idx) => (
              <div
                key={v.id || idx}
                className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40 border border-border text-sm"
              >
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs text-muted-foreground font-normal">
                    {v.option}
                  </span>
                  <span className="text-foreground font-medium">{v.value}</span>
                </div>
                {v.price ? (
                  <span className="font-mono text-muted-foreground font-medium">
                    +{formatIDR(v.price)}
                  </span>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
