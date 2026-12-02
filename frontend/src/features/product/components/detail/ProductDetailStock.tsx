import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import { IconBuildingWarehouse } from "@tabler/icons-react";

interface ProductDetailStockProps {
  displayStock: string;
  warehouseStock: string;
  availableStock: string;
}

/** Multi-location inventory breakdown card. */
export function ProductDetailStock({
  displayStock,
  warehouseStock,
  availableStock,
}: ProductDetailStockProps) {
  return (
    <Card className="bg-card border-border shadow-xs">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
          <IconBuildingWarehouse className="size-4 text-muted-foreground" />
          <span>Rincian Stok & Lokasi</span>
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground">
          Pencatatan inventaris multi-lokasi
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between p-3 rounded-xl bg-muted/40 border border-border text-sm">
          <span className="text-muted-foreground">Stok Etalase / Kasir</span>
          <span className="font-semibold text-foreground font-mono text-sm">
            {displayStock} pcs
          </span>
        </div>
        <div className="flex items-center justify-between p-3 rounded-xl bg-muted/40 border border-border text-sm">
          <span className="text-muted-foreground">Stok Gudang</span>
          <span className="font-semibold text-foreground font-mono text-sm">
            {warehouseStock} pcs
          </span>
        </div>
        <div className="flex items-center justify-between p-3 rounded-xl bg-muted/70 border border-border text-sm">
          <span className="font-medium text-foreground">
            Total Stok Keseluruhan
          </span>
          <span className="font-bold text-emerald-500 font-mono text-sm">
            {availableStock} pcs
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
