import { IconBell } from "@tabler/icons-react";
import { differenceInCalendarDays, isValid } from "date-fns";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  relativeTime,
  TYPE_LABELS,
  TYPE_STYLES,
  type NotificationItem,
} from "../data/notificationData";

type Props = {
  notifications: NotificationItem[];
  total: number;
  hasMore: boolean;
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  isFiltered: boolean;
  onRetry: () => void;
  onMarkRead: (item: NotificationItem) => void;
  onLoadMore: () => void;
};

export function NotificationsList({
  notifications,
  total,
  hasMore,
  isLoading,
  isLoadingMore,
  error,
  isFiltered,
  onRetry,
  onMarkRead,
  onLoadMore,
}: Props) {
  if (isLoading)
    return (
      <CardContent className="flex min-h-80 items-center justify-center text-sm text-muted-foreground">
        Memuat notifikasi…
      </CardContent>
    );
  if (error) {
    return (
      <CardContent className="flex min-h-80 flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="text-sm text-destructive">{error}</p>
        <Button variant="outline" onClick={onRetry}>
          Coba lagi
        </Button>
      </CardContent>
    );
  }
  if (notifications.length === 0) {
    return (
      <CardContent className="flex min-h-80 flex-col items-center justify-center px-6 py-14 text-center">
        <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <IconBell className="size-6" />
        </div>
        <h2 className="text-sm font-semibold">
          {isFiltered ? "Notifikasi tidak ditemukan" : "Belum ada notifikasi"}
        </h2>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Aktivitas transaksi, inventori, dan operasional toko akan muncul di
          sini.
        </p>
      </CardContent>
    );
  }
  const today = new Date();
  const groupedNotifications = notifications.reduce<
    Record<string, NotificationItem[]>
  >((groups, item) => {
    const createdAt = new Date(item.createdAt);
    const daysAgo = isValid(createdAt)
      ? differenceInCalendarDays(today, createdAt)
      : Number.POSITIVE_INFINITY;
    const group =
      daysAgo <= 0
        ? "Hari ini"
        : daysAgo === 1
          ? "Kemarin"
          : daysAgo <= 7
            ? "7 hari terakhir"
            : "Sebelumnya";
    (groups[group] ??= []).push(item);
    return groups;
  }, {});
  return (
    <>
      <div>
        {Object.entries(groupedNotifications).map(([group, items]) => (
          <section key={group} aria-label={group}>
            <h2 className="border-b bg-muted/20 px-4 py-2 text-xs font-medium text-muted-foreground sm:px-5">
              {group}
            </h2>
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onMarkRead(item)}
                className={`flex w-full cursor-pointer items-start gap-3 border-b px-4 py-3.5 text-left transition-colors hover:bg-muted/40 sm:gap-4 sm:px-5 ${item.isRead ? "bg-background" : "bg-muted/20"}`}
              >
                <Avatar className="mt-0.5 size-9">
                  <AvatarFallback className="bg-muted text-xs font-semibold text-muted-foreground">
                    {(item.actorName || item.actorUsername || "S")
                      .trim()
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((part) => part.charAt(0))
                      .join("")
                      .toUpperCase() || "S"}
                  </AvatarFallback>
                </Avatar>
                <span className="min-w-0 flex-1">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="truncate text-sm font-semibold">
                      {item.actorName || item.actorUsername || "Sistem"}
                    </span>
                    {item.actorUsername && (
                      <span className="shrink-0 truncate text-xs text-muted-foreground">
                        @{item.actorUsername}
                      </span>
                    )}
                    <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                      {item.actorRole === "OWNER"
                        ? "Pemilik"
                        : item.actorRole === "ADMIN"
                          ? "Admin"
                          : item.actorRole === "CASHIER"
                            ? "Kasir"
                            : "Sistem"}
                    </span>
                  </span>
                  <span className="mt-1 flex min-w-0 items-center gap-2">
                    {!item.isRead && (
                      <span
                        className="size-1.5 rounded-full bg-foreground"
                        aria-label="Belum dibaca"
                      />
                    )}
                    <span
                      className={`shrink-0 text-sm ${item.isRead ? "font-medium" : "font-semibold"}`}
                    >
                      {item.title}
                    </span>
                    <span className="truncate text-sm text-muted-foreground">
                      — {item.description}
                    </span>
                  </span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs">
                    <span
                      className={`size-1.5 rounded-full ${TYPE_STYLES[item.type]}`}
                    />
                    {TYPE_LABELS[item.type]}
                  </span>
                  <span className="whitespace-nowrap text-xs text-muted-foreground">
                    {relativeTime(item.createdAt)}
                  </span>
                </span>
              </button>
            ))}
          </section>
        ))}
      </div>
      <div className="flex flex-col gap-2 px-4 py-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <span>
          Menampilkan {notifications.length} dari {total} notifikasi
        </span>
        {hasMore && (
          <Button
            variant="ghost"
            size="sm"
            disabled={isLoadingMore}
            onClick={onLoadMore}
          >
            {isLoadingMore ? "Memuat…" : "Muat 10 lainnya"}
          </Button>
        )}
      </div>
    </>
  );
}
