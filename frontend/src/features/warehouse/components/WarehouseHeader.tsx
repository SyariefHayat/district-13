import { Button } from "@/components/ui/button";
import { IconDownload, IconPlus, IconRefresh } from "@tabler/icons-react";

interface WarehouseHeaderProps {
  title?: string;
  description?: string;
  isOwner?: boolean;
  onRestock?: () => void;
  onExport?: () => void;
  syncError?: string | null;
  onSync?: () => void;
}

export function WarehouseHeader({
  title = "Inventori & Stok",
  description = "Pantau dan kelola ketersediaan stok gudang serta etalase toko.",
  isOwner = true,
  onRestock,
  onExport,
  syncError,
  onSync,
}: WarehouseHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between px-4 md:px-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-lg font-semibold leading-tight text-slate-900 dark:text-slate-100 sm:text-xl">
          {title}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 sm:text-base">
          {description}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {syncError && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onSync}
            aria-label="Sinkronkan ulang data inventori"
            title={`${syncError} Klik untuk mencoba sinkronisasi ulang.`}
            className="text-destructive"
          >
            <IconRefresh className="size-4" />
          </Button>
        )}
        <Button
          variant="outline"
          size="default"
          onClick={onExport}
          className="gap-1.5 shadow-xs"
        >
          <IconDownload data-icon="inline-start" className="size-4" />
          <span>Export</span>
        </Button>
        {isOwner && onRestock && (
          <Button
            variant="default"
            size="default"
            onClick={onRestock}
            className="gap-1.5 shadow-xs"
          >
            <IconPlus data-icon="inline-start" className="size-4" />
            <span>Restock</span>
          </Button>
        )}
      </div>
    </div>
  );
}
