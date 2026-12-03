import * as React from "react";
import {
  IconAdjustmentsHorizontal,
  IconCalendar,
  IconCheck,
  IconCircleDot,
  IconClock,
  IconDotsVertical,
  IconTrash,
  IconUser,
  IconX,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SCHEDULE_STATUS_CONFIG,
  SHIFT_TYPE_CONFIG,
  type ScheduleStatus,
  type ShiftType,
} from "../data/scheduleData";

export type ScheduleFilterAttributeId =
  "employee" | "shiftType" | "status" | "date";

export interface ScheduleFilterItem {
  id: ScheduleFilterAttributeId;
  value: string;
  displayValue?: string;
}

interface AttributeDef {
  id: ScheduleFilterAttributeId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ATTRIBUTES: AttributeDef[] = [
  { id: "employee", label: "Karyawan", icon: IconUser },
  { id: "shiftType", label: "Tipe Shift", icon: IconClock },
  { id: "status", label: "Status", icon: IconCircleDot },
  { id: "date", label: "Tanggal", icon: IconCalendar },
];

export interface ScheduleFilterBarProps {
  filters: ScheduleFilterItem[];
  onFiltersChange: (filters: ScheduleFilterItem[]) => void;
}

export function ScheduleFilterBar({
  filters,
  onFiltersChange,
}: ScheduleFilterBarProps) {
  const [filterMenuOpen, setFilterMenuOpen] = React.useState(false);
  const [attributeSearch, setAttributeSearch] = React.useState("");
  const [activeOpenId, setActiveOpenId] =
    React.useState<ScheduleFilterAttributeId | null>(null);

  const filteredAttributes = ATTRIBUTES.filter((attr) =>
    attr.label.toLowerCase().includes(attributeSearch.toLowerCase())
  );

  const handleAddAttribute = (id: ScheduleFilterAttributeId) => {
    if (!filters.some((f) => f.id === id)) {
      onFiltersChange([...filters, { id, value: "", displayValue: "" }]);
    }
    setActiveOpenId(id);
    setFilterMenuOpen(false);
    setAttributeSearch("");
  };

  const handleUpdateFilter = (
    id: ScheduleFilterAttributeId,
    value: string,
    displayValue?: string
  ) => {
    onFiltersChange(
      filters.map((f) =>
        f.id === id ? { ...f, value, displayValue: displayValue ?? value } : f
      )
    );
  };

  const handleRemoveFilter = (id: ScheduleFilterAttributeId) => {
    if (activeOpenId === id) {
      setActiveOpenId(null);
    }
    onFiltersChange(filters.filter((f) => f.id !== id));
  };

  const handleClearFilterValue = (id: ScheduleFilterAttributeId) => {
    onFiltersChange(
      filters.map((f) =>
        f.id === id ? { ...f, value: "", displayValue: "" } : f
      )
    );
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Active Filter Chips */}
      {filters.map((filter) => {
        const attr = ATTRIBUTES.find((a) => a.id === filter.id);
        if (!attr) return null;
        const Icon = attr.icon;

        return (
          <div
            key={filter.id}
            className="inline-flex items-center h-8 rounded-lg border border-border/80 bg-background/50 hover:bg-muted/30 transition-colors shadow-xs"
          >
            {/* Left: Attribute Label */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-foreground select-none">
              <Icon className="size-3.5 text-muted-foreground" />
              <span>{attr.label}</span>
            </div>

            {/* Divider */}
            <div className="h-4 w-px bg-border/80" />

            {/* Middle: Condition Trigger */}
            <ConditionPopover
              filter={filter}
              isOpen={activeOpenId === filter.id}
              onOpenChange={(open) => {
                if (open) {
                  setActiveOpenId(filter.id);
                } else if (activeOpenId === filter.id) {
                  setActiveOpenId(null);
                }
              }}
              onSelect={(val, displayVal) => {
                handleUpdateFilter(filter.id, val, displayVal);
                setActiveOpenId(null);
              }}
              onClear={() => handleClearFilterValue(filter.id)}
            />

            {/* Divider */}
            <div className="h-4 w-px bg-border/80" />

            {/* Right: Three dots dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    className="flex items-center justify-center size-7 text-muted-foreground hover:text-foreground hover:bg-muted/60 rounded-r-lg transition-colors cursor-pointer"
                  >
                    <IconDotsVertical className="size-3.5" />
                    <span className="sr-only">Opsi</span>
                  </button>
                }
              />
              <DropdownMenuContent align="end" className="w-40">
                {filter.value && (
                  <DropdownMenuItem
                    onClick={() => handleClearFilterValue(filter.id)}
                    className="gap-2"
                  >
                    <IconX className="size-3.5 text-muted-foreground" />
                    <span>Hapus kondisi</span>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => handleRemoveFilter(filter.id)}
                  className="gap-2"
                >
                  <IconTrash className="size-3.5" />
                  <span>Hapus filter</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      })}

      {/* Filters Button with Dropdown (matching UserFilterBar exactly) */}
      <Popover open={filterMenuOpen} onOpenChange={setFilterMenuOpen}>
        <PopoverTrigger
          render={
            <Button variant="outline" size="sm" className="gap-1.5">
              <IconAdjustmentsHorizontal className="size-4" />
              <span>Filter</span>
            </Button>
          }
        />
        <PopoverContent align="start" className="w-56 p-1">
          <div className="p-1 pb-1.5 border-b border-border/50">
            <Input
              placeholder="Cari kolom filter..."
              value={attributeSearch}
              onChange={(e) => setAttributeSearch(e.target.value)}
              className="h-8 text-xs bg-transparent border-none shadow-none focus-visible:ring-0 px-2"
              autoFocus
            />
          </div>
          <div className="py-1">
            {filteredAttributes.map((attr) => {
              const Icon = attr.icon;
              return (
                <button
                  key={attr.id}
                  type="button"
                  onClick={() => handleAddAttribute(attr.id)}
                  className="flex w-full items-center gap-2.5 rounded-sm px-2.5 py-1.5 text-xs text-foreground hover:bg-muted transition-colors cursor-pointer text-left"
                >
                  <Icon className="size-4 text-muted-foreground" />
                  <span>{attr.label}</span>
                </button>
              );
            })}
            {filteredAttributes.length === 0 && (
              <div className="py-3 text-center text-xs text-muted-foreground">
                Tidak ada kolom ditemukan
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

interface ConditionPopoverProps {
  filter: ScheduleFilterItem;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (value: string, displayValue?: string) => void;
  onClear: () => void;
}

function ConditionPopover({
  filter,
  isOpen,
  onOpenChange,
  onSelect,
  onClear,
}: ConditionPopoverProps) {
  const [searchInput, setSearchInput] = React.useState(filter.value);
  const [prevValue, setPrevValue] = React.useState(filter.value);

  if (filter.id === "employee" && filter.value !== prevValue) {
    setPrevValue(filter.value);
    setSearchInput(filter.value);
  }

  return (
    <Popover open={isOpen} onOpenChange={onOpenChange}>
      <PopoverTrigger
        render={
          <button
            type="button"
            className="flex items-center gap-1 px-2.5 py-1 text-xs transition-colors cursor-pointer select-none max-w-44 truncate"
          >
            <span
              className={
                filter.value
                  ? "text-foreground font-medium truncate"
                  : "text-muted-foreground"
              }
            >
              {filter.displayValue || "Pilih kondisi"}
            </span>
          </button>
        }
      />
      <PopoverContent align="start" className="w-56 p-2 space-y-2">
        {filter.id === "employee" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (searchInput.trim()) {
                onSelect(searchInput.trim(), `"${searchInput.trim()}"`);
              } else {
                onClear();
              }
              onOpenChange(false);
            }}
            className="space-y-2"
          >
            <div className="text-xs font-semibold text-muted-foreground px-1">
              Kondisi Nama Karyawan
            </div>
            <div className="relative">
              <Input
                placeholder="Ketik nama karyawan..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="h-8 text-xs pr-7"
                autoFocus
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <IconX className="size-3" />
                </button>
              )}
            </div>
            <div className="flex items-center justify-between pt-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  onClear();
                  setSearchInput("");
                  onOpenChange(false);
                }}
                className="h-7 text-xs px-2 gap-1"
              >
                <IconX className="size-3.5" />
                <span>Bersihkan</span>
              </Button>
              <Button
                type="submit"
                size="sm"
                className="h-7 text-xs px-2.5 gap-1"
              >
                <IconCheck className="size-3.5" />
                <span>Terapkan</span>
              </Button>
            </div>
          </form>
        )}

        {filter.id === "date" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (searchInput) {
                onSelect(searchInput, searchInput);
              } else {
                onClear();
              }
              onOpenChange(false);
            }}
            className="space-y-2"
          >
            <div className="text-xs font-semibold text-muted-foreground px-1">
              Pilih Tanggal
            </div>
            <Input
              type="date"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="h-8 text-xs"
              autoFocus
            />
            <div className="flex items-center justify-between pt-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  onClear();
                  setSearchInput("");
                  onOpenChange(false);
                }}
                className="h-7 text-xs px-2 gap-1"
              >
                <IconX className="size-3.5" />
                <span>Bersihkan</span>
              </Button>
              <Button
                type="submit"
                size="sm"
                className="h-7 text-xs px-2.5 gap-1"
              >
                <IconCheck className="size-3.5" />
                <span>Terapkan</span>
              </Button>
            </div>
          </form>
        )}

        {filter.id === "shiftType" && (
          <div className="space-y-1">
            <div className="text-xs font-semibold text-muted-foreground px-2 py-1">
              Pilih Tipe Shift
            </div>
            {(["MORNING", "AFTERNOON", "NIGHT", "FULLDAY"] as ShiftType[]).map(
              (key) => {
                const cfg = SHIFT_TYPE_CONFIG[key];
                const isSelected = filter.value === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      onSelect(key, cfg.label.split(" ")[0]);
                      onOpenChange(false);
                    }}
                    className="flex w-full items-center justify-between rounded-sm px-2 py-1.5 text-xs text-foreground hover:bg-muted transition-colors cursor-pointer text-left"
                  >
                    <span>{cfg.label}</span>
                    {isSelected && (
                      <IconCheck className="size-3.5 text-primary" />
                    )}
                  </button>
                );
              }
            )}
          </div>
        )}

        {filter.id === "status" && (
          <div className="space-y-1">
            <div className="text-xs font-semibold text-muted-foreground px-2 py-1">
              Pilih Status
            </div>
            {(
              [
                "SCHEDULED",
                "ON_DUTY",
                "COMPLETED",
                "CANCELLED",
              ] as ScheduleStatus[]
            ).map((key) => {
              const cfg = SCHEDULE_STATUS_CONFIG[key];
              const isSelected = filter.value === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    onSelect(key, cfg.label);
                    onOpenChange(false);
                  }}
                  className="flex w-full items-center justify-between rounded-sm px-2 py-1.5 text-xs text-foreground hover:bg-muted transition-colors cursor-pointer text-left"
                >
                  <span>{cfg.label}</span>
                  {isSelected && (
                    <IconCheck className="size-3.5 text-primary" />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
