import * as React from "react";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/context/auth-context";
import { CashReportHeader } from "../components/CashReportHeader";
import { CashReportStatsCards } from "../components/CashReportStatsCards";
import { CashReportTable } from "../components/CashReportTable";
import { CashReportDetailDialog } from "../components/CashReportDetailDialog";
import { useCashReportData } from "../hooks/useCashReportData";
import { downloadReportExport } from "../utils/exportReport";
import type { CashMovementItem } from "../data/cashReportData";

export default function CashReportPage() {
  const { authorizedFetch } = useAuth();
  const { summary, movements, users, isLoading, isSyncing, error, refetch } =
    useCashReportData();

  const [selectedMovement, setSelectedMovement] =
    React.useState<CashMovementItem | null>(null);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [isExporting, setIsExporting] = React.useState(false);

  const handleViewDetails = (item: CashMovementItem) => {
    setSelectedMovement(item);
    setDialogOpen(true);
  };

  const handleExport = async (format: "xlsx" | "csv" = "xlsx") => {
    setIsExporting(true);
    try {
      await downloadReportExport(authorizedFetch, "cash", format);
      toast.add({
        title: `Laporan arus kas berhasil diekspor (${format.toUpperCase()})`,
      });
    } catch (err: any) {
      toast.add({
        title: "Gagal mengekspor laporan arus kas",
        description: err.message,
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <CashReportHeader
        onExport={handleExport}
        onRefresh={() => void refetch()}
        syncError={error}
        isRefreshing={isSyncing}
        isExporting={isExporting}
      />

      <CashReportStatsCards summary={summary} isLoading={isLoading} />

      <CashReportTable
        movements={movements}
        users={users}
        isLoading={isLoading}
        onViewDetails={handleViewDetails}
        onExport={() => void handleExport("xlsx")}
      />

      <CashReportDetailDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        movement={selectedMovement}
      />
    </div>
  );
}
