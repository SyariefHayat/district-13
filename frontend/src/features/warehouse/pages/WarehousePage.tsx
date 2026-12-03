import * as React from "react";
import { useNavigate, useSearchParams } from "react-router";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/context/auth-context";
import { useWarehouseData } from "../hooks/useWarehouseData";
import { WarehouseTable } from "../components/WarehouseTable";
import { WarehouseHeader } from "../components/WarehouseHeader";
import type { WarehouseInventoryItem } from "../data/warehouseData";
import { WarehouseStatsCards } from "../components/WarehouseStatsCards";
import { WarehouseTransferDialog } from "../components/WarehouseTransferDialog";
import { WarehouseAdjustmentDialog } from "../components/WarehouseAdjustmentDialog";
import { WarehouseReviewFlagsSection } from "../components/WarehouseReviewFlagsSection";

export default function WarehousePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get("search") || "";
  const { user } = useAuth();
  const isOwner = user?.role === "OWNER";
  const { items, categories, isLoading, error, refetch, transferToDisplay } =
    useWarehouseData();

  const [transferOpen, setTransferOpen] = React.useState(false);
  const [selectedItemForTransfer, setSelectedItemForTransfer] =
    React.useState<WarehouseInventoryItem | null>(null);
  const [adjustmentOpen, setAdjustmentOpen] = React.useState(false);
  const [selectedItemForAdjustment, setSelectedItemForAdjustment] =
    React.useState<WarehouseInventoryItem | null>(null);

  const handleOpenRestock = (item?: WarehouseInventoryItem) => {
    if (item) {
      navigate(
        `/dashboard/stocks/restock?productId=${item.productId || item.id}`
      );
    } else {
      navigate("/dashboard/stocks/restock");
    }
  };

  const handleOpenTransfer = (item?: WarehouseInventoryItem) => {
    setSelectedItemForTransfer(item || null);
    setTransferOpen(true);
  };

  const handleOpenMovements = (item?: WarehouseInventoryItem) => {
    if (item) {
      navigate(
        `/dashboard/stocks/movements?productId=${item.productId || item.id}`
      );
    } else {
      navigate("/dashboard/stocks/movements");
    }
  };

  const handleOpenAdjustment = (item?: WarehouseInventoryItem) => {
    setSelectedItemForAdjustment(item || null);
    setAdjustmentOpen(true);
  };

  const handleExport = (selectedItems?: WarehouseInventoryItem[]) => {
    const listToExport =
      selectedItems && selectedItems.length > 0 ? selectedItems : items;
    if (!listToExport.length) {
      toast.add({ title: "Tidak ada data inventori untuk diekspor" });
      return;
    }
    const json = JSON.stringify(listToExport, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `warehouse-stock-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.add({
      title: `Berhasil mengekspor ${listToExport.length} data stok gudang`,
    });
  };

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <WarehouseHeader
        isOwner={isOwner}
        onExport={() => handleExport()}
        onRestock={() => handleOpenRestock()}
        syncError={error}
        onSync={() => void refetch()}
      />

      {/* Tinjauan Stok Negatif & Offline (OFF-008) */}
      <WarehouseReviewFlagsSection onResolved={() => void refetch()} />

      <WarehouseStatsCards items={items} isLoading={isLoading} />

      <WarehouseTable
        items={items}
        categories={categories}
        initialSearch={initialSearch}
        isLoading={isLoading}
        isOwner={isOwner}
        onOpenTransfer={handleOpenTransfer}
        onOpenAdjustment={handleOpenAdjustment}
        onViewMovements={handleOpenMovements}
        onExport={handleExport}
      />

      <WarehouseTransferDialog
        open={transferOpen}
        onOpenChange={setTransferOpen}
        items={items}
        selectedItem={selectedItemForTransfer}
        onTransfer={transferToDisplay}
      />

      <WarehouseAdjustmentDialog
        open={adjustmentOpen}
        onOpenChange={setAdjustmentOpen}
        items={items}
        selectedItem={selectedItemForAdjustment}
        onSuccess={() => void refetch()}
      />
    </div>
  );
}
