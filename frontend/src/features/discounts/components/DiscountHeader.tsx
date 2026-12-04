import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { IconDownload, IconPlus, IconRefresh } from "@tabler/icons-react";

interface DiscountHeaderProps {
  title?: string;
  description?: string;
  onAddDiscount?: () => void;
  onExport?: () => void;
  syncError?: string | null;
  onSync?: () => void;
}

export function DiscountHeader({
  title = "Diskon",
  description = "Kelola diskon khusus teman & kerabat yang datang ke warkop tanpa syarat minimum belanja.",
  onAddDiscount,
  onExport,
  syncError,
  onSync,
}: DiscountHeaderProps) {
  const navigate = useNavigate();

  const handleAddClick = () => {
    if (onAddDiscount) {
      onAddDiscount();
    } else {
      navigate("/dashboard/discounts/new");
    }
  };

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
            aria-label="Sinkronkan ulang data diskon"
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
          <span>Ekspor</span>
        </Button>
        <Button
          variant="default"
          size="default"
          onClick={handleAddClick}
          className="gap-1.5 shadow-xs"
        >
          <IconPlus data-icon="inline-start" className="size-4" />
          <span>Tambah Diskon</span>
        </Button>
      </div>
    </div>
  );
}
