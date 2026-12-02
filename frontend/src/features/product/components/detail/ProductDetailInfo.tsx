import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import { IconCash } from "@tabler/icons-react";

interface ProductDetailInfoProps {
  description: string;
  price: string;
  costPrice?: string;
}

/** Product description and financial breakdown card. */
export function ProductDetailInfo({
  description,
  price,
  costPrice,
}: ProductDetailInfoProps) {
  return (
    <Card className="bg-card border-border shadow-xs">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold text-foreground">
          Detail Produk
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground">
          Spesifikasi dan informasi umum produk
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-2.5">
          <span className="block text-sm font-medium text-foreground">
            Deskripsi Produk
          </span>
          <p className="text-sm text-muted-foreground leading-relaxed bg-muted/40 p-3.5 rounded-xl border border-border">
            {description}
          </p>
        </div>

        {costPrice && (
          <div className="space-y-2">
            <span className="text-sm font-medium text-foreground flex items-center gap-1.5">
              <IconCash className="size-4 text-emerald-500" />
              <span>Struktur Finansial</span>
            </span>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-muted/40 border border-border text-xs">
                <span className="text-muted-foreground">Harga Jual</span>
                <p className="font-semibold text-foreground font-mono text-sm mt-0.5">
                  {price}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-muted/40 border border-border text-xs">
                <span className="text-muted-foreground">
                  Harga Modal (Estimasi)
                </span>
                <p className="font-semibold text-foreground font-mono text-sm mt-0.5">
                  {costPrice}
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
