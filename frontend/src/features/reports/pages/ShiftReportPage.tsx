import * as React from "react";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/context/auth-context";
import { ShiftReportHeader } from "../components/ShiftReportHeader";
import { ShiftReportStatsCards } from "../components/ShiftReportStatsCards";
import { ShiftReportTable } from "../components/ShiftReportTable";
import { ShiftReportDetailDialog } from "../components/ShiftReportDetailDialog";
import { useShiftReportData } from "../hooks/useShiftReportData";
import { downloadReportExport } from "../utils/exportReport";
import type { ShiftReportItem } from "../data/shiftReportData";

export default function ShiftReportPage() {
  const { authorizedFetch } = useAuth();
  const { summary, shifts, users, isLoading, isSyncing, error, refetch } =
    useShiftReportData();

  const [selectedShift, setSelectedShift] =
    React.useState<ShiftReportItem | null>(null);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [isExporting, setIsExporting] = React.useState(false);

  const handleViewDetails = (shift: ShiftReportItem) => {
    setSelectedShift(shift);
    setDialogOpen(true);
  };

  const handleExport = async (format: "xlsx" | "csv" = "xlsx") => {
    setIsExporting(true);
    try {
      await downloadReportExport(authorizedFetch, "shifts", format);
      toast.add({
        title: `Laporan shift berhasil diekspor (${format.toUpperCase()})`,
      });
    } catch (err: any) {
      toast.add({
        title: "Gagal mengekspor laporan shift",
        description: err.message,
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <ShiftReportHeader
        onExport={handleExport}
        onRefresh={() => void refetch()}
        syncError={error}
        isRefreshing={isSyncing}
        isExporting={isExporting}
      />

      <ShiftReportStatsCards summary={summary} isLoading={isLoading} />

      <ShiftReportTable
        shifts={shifts}
        users={users}
        isLoading={isLoading}
        onViewDetails={handleViewDetails}
        onExport={() => void handleExport("xlsx")}
      />

      <ShiftReportDetailDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        shift={selectedShift}
      />
    </div>
  );
}
