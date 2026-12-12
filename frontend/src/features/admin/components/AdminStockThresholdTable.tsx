import { Link } from "react-router";
import { IconAlertTriangle, IconBuildingWarehouse } from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { WarehouseInventoryItem } from "@/features/warehouse/data/warehouseData";

interface AdminStockThresholdTableProps {
  items: WarehouseInventoryItem[];
  isLoading: boolean;
}

function getStockStatus(item: WarehouseInventoryItem) {
  if (item.totalStock <= item.minStockThreshold) {
    return {
      label: "Di bawah minimum",
      className:
        "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400",
    };
  }
  if (
    item.maxStockThreshold != null &&
    item.totalStock > item.maxStockThreshold
  ) {
    return {
      label: "Melebihi maksimum",
      className:
        "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
    };
  }
  return {
    label: "Dalam batas",
    className:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  };
}

export function AdminStockThresholdTable({
  items,
  isLoading,
}: AdminStockThresholdTableProps) {
  const safeItems = Array.isArray(items) ? items : [];
  const orderedItems = [...safeItems].sort((left, right) => {
    const leftStatus = getStockStatus(left).label === "Dalam batas" ? 1 : 0;
    const rightStatus = getStockStatus(right).label === "Dalam batas" ? 1 : 0;
    return leftStatus - rightStatus || left.name.localeCompare(right.name);
  });

  return (
    <section className="overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b p-3 sm:p-4">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-md bg-primary/10 text-primary">
            <IconBuildingWarehouse className="size-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold">Pemantauan Batas Stok</h2>
            <p className="text-xs text-muted-foreground">
              Bandingkan stok tersedia dengan batas minimum dan maksimum produk
            </p>
          </div>
        </div>
        <Link
          to="/dashboard/stocks"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Inventori Lengkap
        </Link>
      </header>

      {isLoading ? (
        <div className="space-y-3 p-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center gap-4">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-5 flex-1" />
              <Skeleton className="h-5 w-24" />
            </div>
          ))}
        </div>
      ) : safeItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <IconAlertTriangle className="size-5" />
          </div>
          <p className="mt-3 text-sm font-medium">Data stok belum tersedia</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Data produk dan batas stok akan muncul setelah inventori dimuat.
          </p>
        </div>
      ) : (
        <>
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow className="hover:bg-transparent">
                <TableHead>Produk</TableHead>
                <TableHead className="text-right">Gudang</TableHead>
                <TableHead className="text-right">Display</TableHead>
                <TableHead className="text-right">Total Stok</TableHead>
                <TableHead className="text-right">Minimum</TableHead>
                <TableHead className="text-right">Maksimum</TableHead>
                <TableHead>Status Stok</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orderedItems.slice(0, 10).map((item) => {
                const status = getStockStatus(item);
                return (
                  <TableRow key={item.productId}>
                    <TableCell>
                      <div className="min-w-40">
                        <p className="font-medium">{item.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.sku} · {item.category}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {item.warehouseStock.toLocaleString("id-ID")}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {item.displayStock.toLocaleString("id-ID")}
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">
                      {item.totalStock.toLocaleString("id-ID")}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {item.minStockThreshold.toLocaleString("id-ID")}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {item.maxStockThreshold == null
                        ? "—"
                        : item.maxStockThreshold.toLocaleString("id-ID")}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={status.className}>
                        {status.label}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          <footer className="flex items-center justify-between border-t px-3 py-3 text-xs text-muted-foreground sm:px-4">
            <span>
              Menampilkan {Math.min(orderedItems.length, 10)} dari{" "}
              {orderedItems.length} produk
            </span>
            {orderedItems.length > 10 && (
              <Link
                to="/dashboard/stocks"
                className="font-medium text-foreground hover:underline"
              >
                Lihat semua produk
              </Link>
            )}
          </footer>
        </>
      )}
    </section>
  );
}
