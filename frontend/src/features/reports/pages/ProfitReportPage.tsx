import * as React from "react";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/context/auth-context";
import { ProfitReportHeader } from "../components/ProfitReportHeader";
import { ProfitReportStatsCards } from "../components/ProfitReportStatsCards";
import { ProfitReportTable } from "../components/ProfitReportTable";
import { ProfitReportDetailDialog } from "../components/ProfitReportDetailDialog";
import { useProfitReportData } from "../hooks/useProfitReportData";
import { downloadReportExport } from "../utils/exportReport";
import type { ProductProfitItem } from "../data/profitReportData";

export default function ProfitReportPage() {
  const { authorizedFetch } = useAuth();
  const {
    summary,
    products,
    categories,
    isLoading,
    isSyncing,
    error,
    refetch,
  } = useProfitReportData();

  const [selectedProduct, setSelectedProduct] =
    React.useState<ProductProfitItem | null>(null);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [isExporting, setIsExporting] = React.useState(false);

  const handleViewDetails = (item: ProductProfitItem) => {
    setSelectedProduct(item);
    setDialogOpen(true);
  };

  const handleExport = async (format: "xlsx" | "csv" = "xlsx") => {
    setIsExporting(true);
    try {
      await downloadReportExport(authorizedFetch, "profit", format);
      toast.add({
        title: `Laporan analitik profit berhasil diekspor (${format.toUpperCase()})`,
      });
    } catch (err: any) {
      toast.add({
        title: "Gagal mengekspor laporan analitik profit",
        description: err.message,
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <ProfitReportHeader
        onExport={handleExport}
        onRefresh={() => void refetch()}
        syncError={error}
        isRefreshing={isSyncing}
        isExporting={isExporting}
      />

      <ProfitReportStatsCards summary={summary} isLoading={isLoading} />

      <ProfitReportTable
        products={products}
        categories={categories}
        isLoading={isLoading}
        onViewDetails={handleViewDetails}
        onExport={() => void handleExport("xlsx")}
      />

      <ProfitReportDetailDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        product={selectedProduct}
      />
    </div>
  );
}
