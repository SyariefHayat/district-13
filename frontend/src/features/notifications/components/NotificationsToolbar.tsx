import { IconSearch } from "@tabler/icons-react";
import { CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TYPE_LABELS, type NotificationType } from "../data/notificationData";

type Props = {
  tab: string;
  onTabChange: (value: string) => void;
  total: number;
  unreadCount: number;
  typeCounts: Partial<Record<NotificationType, number>>;
  searchInput: string;
  onSearchChange: (value: string) => void;
  type: string;
  onTypeChange: (value: string) => void;
};

export function NotificationsToolbar({
  tab,
  onTabChange,
  total,
  unreadCount,
  typeCounts,
  searchInput,
  onSearchChange,
  type,
  onTypeChange,
}: Props) {
  const typeOptions = [
    {
      label: "Semua Tipe",
      value: null,
      count: Object.values(typeCounts).reduce(
        (sum, count) => sum + (count ?? 0),
        0
      ),
    },
    ...Object.entries(TYPE_LABELS).map(([value, label]) => ({
      label,
      value: value as NotificationType,
      count: typeCounts[value as NotificationType] ?? 0,
    })),
  ];

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <Tabs value={tab} onValueChange={onTabChange}>
        <TabsList className="h-9 p-1 text-sm">
          <TabsTrigger className="h-full px-3" value="all">
            Semua <span className="ml-1 text-muted-foreground">{total}</span>
          </TabsTrigger>
          <TabsTrigger className="h-full px-3" value="unread">
            Belum dibaca{" "}
            <span className="ml-1 text-muted-foreground">{unreadCount}</span>
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <div className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">
        <div className="relative min-w-0 flex-1 sm:w-64 lg:w-64">
          <IconSearch className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Cari notifikasi"
            placeholder="Cari notifikasi..."
            value={searchInput}
            onChange={(event) => onSearchChange(event.target.value)}
            className="h-8 rounded-lg bg-background pl-9 text-sm shadow-xs placeholder:text-sm placeholder:text-muted-foreground"
          />
        </div>
        <Select
          items={typeOptions}
          value={type || null}
          onValueChange={(value) => onTypeChange(value ?? "")}
        >
          <SelectTrigger className="h-9 w-full rounded-lg bg-background text-sm shadow-xs sm:w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent
            align="end"
            side="bottom"
            sideOffset={6}
            alignItemWithTrigger={false}
            className="w-[min(15rem,calc(100vw-2rem))] max-w-[calc(100vw-2rem)] rounded-lg p-1 shadow-lg"
          >
            <SelectGroup>
              <SelectLabel>Jenis Notifikasi</SelectLabel>
              {typeOptions.map((item) => (
                <SelectItem
                  className="py-2"
                  key={item.value ?? "all-types"}
                  value={item.value}
                >
                  <span className="flex w-full items-center justify-between gap-6">
                    <span>{item.label}</span>
                    <span className="tabular-nums text-muted-foreground">
                      {item.count}
                    </span>
                  </span>
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

export function MarkAllReadButton({
  unreadCount,
  disabled,
  onClick,
}: {
  unreadCount: number;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      variant="outline"
      className="gap-1.5 shadow-xs"
      disabled={unreadCount === 0 || disabled}
      onClick={onClick}
    >
      <CheckCheck className="size-4" /> Tandai semua dibaca
    </Button>
  );
}
