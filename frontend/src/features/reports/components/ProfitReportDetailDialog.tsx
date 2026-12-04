import {
  IconChartPie,
  IconPercentage,
  IconPrinter,
  IconReceiptTax,
  IconTag,
  IconTrendingUp,
  IconWallet,
} from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { formatIDR } from "../data/salesReportData";
import { type ProductProfitItem } from "../data/profitReportData";

interface ProfitReportDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: ProductProfitItem | null;
}

export function ProfitReportDetailDialog({
  open,
  onOpenChange,
  product,
}: ProfitReportDetailDialogProps) {
  if (!product) return null;

  const profitPerUnit = product.sellingPrice - product.costPrice;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-md"
      >
        {/* Header Banner */}
        <div className="shrink-0 border-b border-border bg-muted/40 p-4 sm:p-5">
          <div className="flex min-w-0 items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="shrink-0 rounded-lg bg-emerald-500/10 p-2 text-emerald-600 dark:text-emerald-400">
                <IconTrendingUp className="size-5" />
              </div>
              <div className="min-w-0">
                <DialogTitle className="text-base font-semibold">
                  Rincian Profitabilitas Produk
                </DialogTitle>
                <DialogDescription className="truncate font-mono text-xs">
                  {product.sku}
                </DialogDescription>
              </div>
            </div>
            <Badge
              variant="outline"
              className={`shrink-0 gap-1 px-2.5 py-0.5 font-semibold ${
                product.profitMargin >= 60
                  ? "border-emerald-500/40 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                  : product.profitMargin >= 40
                    ? "border-blue-500/40 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
                    : "border-amber-500/40 bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
              }`}
            >
              Margin {product.profitMargin}%
            </Badge>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 text-xs text-muted-foreground sm:grid-cols-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <IconTag className="size-3.5 shrink-0" />
              <span className="truncate">Produk: {product.name}</span>
            </div>
            <div className="flex min-w-0 items-center gap-1.5">
              <IconChartPie className="size-3.5 shrink-0" />
              <span className="truncate">Kategori: {product.category}</span>
            </div>
          </div>
        </div>

        {/* Calculation Summary */}
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
          <div className="space-y-2.5 text-sm">
            <div className="flex flex-col gap-1 text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span>Harga Jual per Unit</span>
              <span className="font-medium tabular-nums text-foreground sm:text-right">
                {formatIDR(product.sellingPrice)}
              </span>
            </div>

            <div className="flex flex-col gap-1 text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span className="flex items-center gap-1">
                <IconReceiptTax className="size-3.5 shrink-0" />
                <span>Modal (HPP) per Unit</span>
              </span>
              <span className="tabular-nums sm:text-right">
                {formatIDR(product.costPrice)}
              </span>
            </div>

            <div className="flex flex-col gap-1 text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span>Laba per Unit</span>
              <span className="font-semibold tabular-nums text-emerald-600 dark:text-emerald-400 sm:text-right">
                +{formatIDR(profitPerUnit)}
              </span>
            </div>

            <Separator className="my-2" />

            <div className="flex flex-col gap-1 text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span>Total Volume Terjual</span>
              <span className="font-medium tabular-nums text-foreground sm:text-right">
                {product.unitsSold.toLocaleString("id-ID")} pcs
              </span>
            </div>

            <div className="flex flex-col gap-1 text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span className="flex items-center gap-1">
                <IconWallet className="size-3.5 shrink-0" />
                <span>Total Omzet Penjualan</span>
              </span>
              <span className="font-medium tabular-nums text-foreground sm:text-right">
                {formatIDR(product.totalRevenue)}
              </span>
            </div>

            <div className="flex flex-col gap-1 text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span className="flex items-center gap-1">
                <IconReceiptTax className="size-3.5 shrink-0" />
                <span>Total Modal Pokok (COGS)</span>
              </span>
              <span className="tabular-nums sm:text-right">
                {formatIDR(product.totalCogs)}
              </span>
            </div>

            <Separator className="my-2" />

            <div className="flex flex-col gap-1 text-base font-semibold text-foreground sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span className="flex items-center gap-1.5">
                <IconTrendingUp className="size-4 shrink-0 text-emerald-500" />
                <span>Total Laba Kotor</span>
              </span>
              <span className="break-words font-bold tabular-nums text-emerald-600 dark:text-emerald-400 sm:text-right">
                {formatIDR(product.grossProfit)}
              </span>
            </div>

            <div className="flex flex-col gap-1 pt-1 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span className="flex items-center gap-1">
                <IconPercentage className="size-3.5 shrink-0" />
                <span>Persentase Margin Profit</span>
              </span>
              <span className="font-bold text-foreground sm:text-right">
                {product.profitMargin}%
              </span>
            </div>
          </div>
        </div>

        <DialogFooter className="mx-0 mb-0 shrink-0 flex-col-reverse gap-2 border-t border-border bg-muted/30 p-0 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handlePrint}
            className="w-full gap-1.5 sm:w-auto"
          >
            <IconPrinter className="size-4" />
            <span>Cetak Bukti</span>
          </Button>
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="w-full sm:w-auto"
          >
            Tutup
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
