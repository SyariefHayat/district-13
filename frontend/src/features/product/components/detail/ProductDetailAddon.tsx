import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { IconSparkles } from "@tabler/icons-react";
import { formatIDR } from "../../data/productData";
import type { ProductDetailAddon as AddonItem } from "../../hooks/useProductDetail";

interface ProductDetailAddonProps {
  addons: AddonItem[];
}

/** Linked add-ons list card. */
export function ProductDetailAddon({ addons }: ProductDetailAddonProps) {
  return (
    <Card className="bg-card border-border shadow-xs">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
            <IconSparkles className="size-4 text-amber-500" />
            <span>Add-ons Terkait</span>
          </CardTitle>
          <Badge
            variant="outline"
            className="text-xs text-muted-foreground border-border"
          >
            {addons.length} Terhubung
          </Badge>
        </div>
        <CardDescription className="text-sm text-muted-foreground">
          Pilihan ekstra dan modifikasi dari database
        </CardDescription>
      </CardHeader>
      <CardContent>
        {addons.length === 0 ? (
          <div className="text-sm text-muted-foreground py-3 text-center border border-dashed border-border rounded-xl">
            Tidak ada add-on yang dihubungkan ke produk ini.
          </div>
        ) : (
          <div className="space-y-2">
            {addons.map((addon) => (
              <div
                key={addon.id}
                className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40 border border-border text-sm"
              >
                <div className="flex items-center gap-2">
                  <span className="font-medium text-foreground">
                    {addon.name}
                  </span>
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      addon.isActive !== false
                        ? "bg-emerald-500"
                        : "bg-muted-foreground"
                    )}
                  />
                </div>
                <span className="font-mono text-muted-foreground">
                  +
                  {typeof addon.price === "number"
                    ? formatIDR(addon.price)
                    : addon.price}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
