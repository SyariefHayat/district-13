import * as React from "react";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { CalendarIcon } from "lucide-react";
import { type DateRange } from "react-day-picker";
import { IconDownload } from "@tabler/icons-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { getPresetRanges } from "@/features/overview/data/overviewData";

const presetLabelsId: Record<string, string> = {
  Today: "Hari Ini",
  Yesterday: "Kemarin",
  "This Week": "Minggu Ini",
  "Last 7 Days": "7 Hari Terakhir",
  "Last 28 Days": "28 Hari Terakhir",
  "This Month": "Bulan Ini",
  "Last Month": "Bulan Lalu",
  "This Year": "Tahun Ini",
  Custom: "Rentang Kustom",
};

const shortWeekdaysId = ["Mg", "Sn", "Sl", "Rb", "Km", "Jm", "Sb"];

interface AdminHeaderProps {
  date: DateRange | undefined;
  onDateChange: (date: DateRange | undefined) => void;
  preset: string;
  onPresetChange: (preset: string) => void;
  onExport?: () => void;
}

export function AdminHeader({
  date,
  onDateChange,
  preset,
  onPresetChange,
  onExport,
}: AdminHeaderProps) {
  const [today] = React.useState(() => new Date());
  const presets = React.useMemo(() => getPresetRanges(today), [today]);

  const handleSelectPreset = (label: string, rangeFn: () => DateRange) => {
    onPresetChange(label);
    onDateChange(rangeFn());
  };

  const handleCustomDateSelect = (range: DateRange | undefined) => {
    onPresetChange("Custom");
    onDateChange(range);
  };

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between px-4 md:px-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-lg font-semibold leading-tight text-slate-900 dark:text-slate-100 sm:text-xl">
          Dashboard Operasional
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 sm:text-base">
          {preset === "Today"
            ? "Pantau kasir, stok etalase, transaksi, dan arus kas harian."
            : `Menampilkan pergerakan stok untuk ${(presetLabelsId[preset] ?? preset).toLowerCase()}.`}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="w-full sm:w-auto">
          <Popover>
            <PopoverTrigger
              render={
                <Button
                  variant="outline"
                  id="admin-date-picker-range"
                  className="w-full justify-start px-2.5 font-normal text-xs whitespace-nowrap sm:w-auto sm:min-w-60 sm:text-sm"
                >
                  <CalendarIcon data-icon="inline-start" className="size-4" />
                  {date?.from ? (
                    date.to ? (
                      <>
                        {format(date.from, "dd MMM y", { locale: idLocale })} -{" "}
                        {format(date.to, "dd MMM y", { locale: idLocale })}
                      </>
                    ) : (
                      format(date.from, "dd MMM y", { locale: idLocale })
                    )
                  ) : (
                    <span>Pilih tanggal</span>
                  )}
                </Button>
              }
            />
            <PopoverContent className="w-auto p-2" align="end">
              <div className="flex items-stretch">
                <div className="flex w-36 shrink-0 flex-col gap-1 py-1">
                  {presets.map((item) => (
                    <Button
                      key={item.label}
                      type="button"
                      variant="ghost"
                      size="sm"
                      className={cn(
                        "justify-start font-normal text-xs",
                        preset === item.label &&
                          "bg-accent text-accent-foreground hover:bg-accent"
                      )}
                      onClick={() => handleSelectPreset(item.label, item.range)}
                    >
                      {presetLabelsId[item.label] ?? item.label}
                    </Button>
                  ))}
                </div>
                <Separator orientation="vertical" className="mx-2" />
                <Calendar
                  mode="range"
                  locale={idLocale}
                  formatters={{
                    formatWeekdayName: (day) => shortWeekdaysId[day.getDay()],
                  }}
                  defaultMonth={date?.from}
                  selected={date}
                  onSelect={handleCustomDateSelect}
                  numberOfMonths={1}
                />
              </div>
            </PopoverContent>
          </Popover>
        </div>

        <Button size="default" className="text-sm" onClick={onExport}>
          <IconDownload data-icon="inline-start" className="size-4" />{" "}
          <span>Export</span>
        </Button>
      </div>
    </div>
  );
}
