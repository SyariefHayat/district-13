import { useNavigate } from "react-router";
import { toast } from "@/components/ui/toast";
import { ScheduleHeader } from "../components/ScheduleHeader";
import { ScheduleStatsCards } from "../components/ScheduleStatsCards";
import { ScheduleTable } from "../components/ScheduleTable";
import { useScheduleData } from "../hooks/useScheduleData";
import type { ScheduleItem } from "../data/scheduleData";

export default function SchedulePage() {
  const navigate = useNavigate();
  const {
    schedules,
    isLoading,
    error,
    refetch,
    updateScheduleStatus,
    deleteSchedule,
    deleteMultiple,
  } = useScheduleData();

  const handleOpenAdd = () => {
    navigate("/dashboard/schedules/new");
  };

  const handleOpenEdit = (schedule: ScheduleItem) => {
    navigate(`/dashboard/schedules/${schedule.id}/edit`, {
      state: { schedule },
    });
  };

  const handleExport = (selectedSchedules?: ScheduleItem[]) => {
    const listToExport =
      selectedSchedules && selectedSchedules.length > 0
        ? selectedSchedules
        : schedules;

    if (!listToExport.length) {
      toast.add({ title: "Tidak ada jadwal shift untuk diekspor" });
      return;
    }

    const exportData = listToExport.map((s) => ({
      ID: s.id,
      "Nama Karyawan": s.userName,
      Peran: s.userRole,
      Shift: s.shiftName,
      "Tipe Shift": s.shiftType,
      Tanggal: s.date,
      "Jam Mulai": s.startTime,
      "Jam Selesai": s.endTime,
      Status: s.status,
      Catatan: s.notes || "-",
    }));

    const json = JSON.stringify(exportData, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `jadwal-shift-export-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);

    toast.add({
      title: `Berhasil mengekspor ${listToExport.length} jadwal shift`,
    });
  };

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <ScheduleHeader
        onExport={() => handleExport()}
        onAddSchedule={handleOpenAdd}
        syncError={error}
        onSync={() => void refetch()}
      />

      <ScheduleStatsCards schedules={schedules} isLoading={isLoading} />

      <ScheduleTable
        schedules={schedules}
        isLoading={isLoading}
        onEditSchedule={handleOpenEdit}
        onUpdateStatus={updateScheduleStatus}
        onDeleteSchedule={deleteSchedule}
        onDeleteMultiple={deleteMultiple}
        onExport={handleExport}
      />
    </div>
  );
}
