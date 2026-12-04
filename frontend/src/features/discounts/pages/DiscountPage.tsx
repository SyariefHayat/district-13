import { useNavigate } from "react-router";
import { toast } from "@/components/ui/toast";
import { DiscountHeader } from "../components/DiscountHeader";
import { DiscountStatsCards } from "../components/DiscountStatsCards";
import { DiscountTable } from "../components/DiscountTable";
import { useDiscountData } from "../hooks/useDiscountData";
import type { DiscountItem } from "../data/discountData";

export default function DiscountPage() {
  const navigate = useNavigate();
  const {
    discounts,
    isLoading,
    error,
    refetch,
    toggleStatus,
    deleteDiscount,
    deleteMultiple,
  } = useDiscountData();

  const handleOpenAdd = () => {
    navigate("/dashboard/discounts/new");
  };

  const handleOpenEdit = (discount: DiscountItem) => {
    navigate(`/dashboard/discounts/${discount.id}/edit`);
  };

  const handleExport = (selectedDiscounts?: DiscountItem[]) => {
    const listToExport =
      selectedDiscounts && selectedDiscounts.length > 0
        ? selectedDiscounts
        : discounts;

    if (!listToExport.length) {
      toast.add({ title: "Tidak ada diskon untuk diekspor" });
      return;
    }

    const json = JSON.stringify(listToExport, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `discounts-export-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.add({
      title: `Berhasil mengekspor ${listToExport.length} diskon`,
    });
  };

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <DiscountHeader
        onAddDiscount={handleOpenAdd}
        onExport={() => handleExport()}
        syncError={error}
        onSync={() => void refetch()}
      />

      <DiscountStatsCards discounts={discounts} isLoading={isLoading} />

      <DiscountTable
        discounts={discounts}
        isLoading={isLoading}
        onToggleStatus={toggleStatus}
        onEditDiscount={handleOpenEdit}
        onDeleteDiscount={deleteDiscount}
        onDeleteMultiple={deleteMultiple}
        onExport={handleExport}
      />
    </div>
  );
}
