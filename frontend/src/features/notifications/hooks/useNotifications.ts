import { useCallback, useEffect, useState } from "react";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/context/auth-context";
import {
  TYPE_LABELS,
  type NotificationItem,
  type NotificationResponse,
  type NotificationType,
} from "../data/notificationData";

function getNotificationError(body: unknown, status: number): string {
  const fallback = `Gagal memuat notifikasi (HTTP ${status}).`;
  if (!body || typeof body !== "object") return fallback;

  const root = body as {
    message?: unknown;
    error?: { code?: unknown; message?: unknown };
  };
  const error = root.error;
  const message = error?.message ?? root.message;
  if (typeof message === "string") {
    if (error?.code === "INTERNAL_SERVER_ERROR") {
      return "Server gagal memuat notifikasi. Periksa apakah migrasi dan hak akses tabel notifikasi sudah diterapkan.";
    }
    return message;
  }
  if (Array.isArray(message)) return message.join(", ");
  return fallback;
}

export function useNotifications() {
  const { authorizedFetch } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [typeCounts, setTypeCounts] = useState<
    Partial<Record<NotificationType, number>>
  >({});
  const [unreadCount, setUnreadCount] = useState(0);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState("all");
  const [type, setType] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timeout = window.setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();
    const types = Object.keys(TYPE_LABELS) as NotificationType[];
    void Promise.all(
      types.map(async (notificationType) => {
        const params = new URLSearchParams({
          page: "1",
          limit: "1",
          type: notificationType,
        });
        const response = await authorizedFetch(`/notifications?${params}`, {
          signal: controller.signal,
        });
        if (!response.ok) return [notificationType, 0] as const;
        const result = (await response.json()) as { total?: unknown };
        return [
          notificationType,
          typeof result.total === "number" ? result.total : 0,
        ] as const;
      })
    )
      .then((counts) => {
        if (!controller.signal.aborted)
          setTypeCounts(Object.fromEntries(counts));
      })
      .catch(() => {
        // Type counts are supplementary; keep the notification list usable if these requests fail.
      });
    return () => controller.abort();
  }, [authorizedFetch]);

  const loadPage = useCallback(
    async (targetPage: number, append: boolean, signal?: AbortSignal) => {
      const params = new URLSearchParams({
        page: String(targetPage),
        limit: "10",
      });
      if (tab === "unread") params.set("unreadOnly", "true");
      if (type) params.set("type", type);
      if (search) params.set("search", search);

      const response = await authorizedFetch(`/notifications?${params}`, {
        signal,
      });
      const body = (await response.json().catch(() => null)) as
        NotificationResponse | { message?: string } | null;
      if (!response.ok)
        throw new Error(getNotificationError(body, response.status));
      if (!body || !Array.isArray((body as NotificationResponse).data)) {
        throw new Error("Respons notifikasi dari server tidak valid.");
      }
      const result = body as NotificationResponse;
      setNotifications((current) =>
        append ? [...current, ...result.data] : result.data
      );
      setUnreadCount(result.unreadCount);
      setTotal(result.total);
      setHasMore(result.hasMore);
      setPage(result.page);
      setError(null);
    },
    [authorizedFetch, search, tab, type]
  );

  const retry = useCallback(async () => {
    setIsLoading(true);
    try {
      await loadPage(1, false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat notifikasi.");
    } finally {
      setIsLoading(false);
    }
  }, [loadPage]);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    void loadPage(1, false, controller.signal)
      .catch((err: unknown) => {
        if ((err as Error)?.name !== "AbortError") {
          setError(
            err instanceof Error ? err.message : "Gagal memuat notifikasi."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [loadPage]);

  const markAllRead = async () => {
    try {
      const response = await authorizedFetch("/notifications/read-all", {
        method: "POST",
      });
      if (!response.ok)
        throw new Error("Gagal menandai notifikasi sebagai dibaca.");
      setNotifications((current) =>
        current.map((item) => ({ ...item, isRead: true }))
      );
      setUnreadCount(0);
      if (tab === "unread") {
        setNotifications([]);
        setTotal(0);
      }
      window.dispatchEvent(new Event("notifications:updated"));
      toast.add({
        title: "Notifikasi diperbarui",
        description: "Semua notifikasi ditandai telah dibaca.",
      });
    } catch (err) {
      toast.add({
        title: "Gagal memperbarui notifikasi",
        description: err instanceof Error ? err.message : "Coba lagi sebentar.",
      });
    }
  };

  const markRead = async (item: NotificationItem) => {
    if (item.isRead) return;
    try {
      const response = await authorizedFetch(`/notifications/${item.id}/read`, {
        method: "POST",
      });
      if (!response.ok)
        throw new Error("Gagal menandai notifikasi sebagai dibaca.");
      setNotifications((current) =>
        current
          .filter((row) => tab !== "unread" || row.id !== item.id)
          .map((row) => (row.id === item.id ? { ...row, isRead: true } : row))
      );
      setUnreadCount((current) => Math.max(0, current - 1));
      if (tab === "unread") setTotal((current) => Math.max(0, current - 1));
      window.dispatchEvent(new Event("notifications:updated"));
    } catch (err) {
      toast.add({
        title: "Gagal memperbarui notifikasi",
        description: err instanceof Error ? err.message : "Coba lagi sebentar.",
      });
    }
  };

  const markUnread = async (item: NotificationItem) => {
    if (!item.isRead) return;
    try {
      const response = await authorizedFetch(
        `/notifications/${item.id}/unread`,
        {
          method: "POST",
        }
      );
      if (!response.ok)
        throw new Error("Gagal menandai notifikasi sebagai belum dibaca.");
      setNotifications((current) =>
        current.map((row) =>
          row.id === item.id ? { ...row, isRead: false } : row
        )
      );
      setUnreadCount((current) => current + 1);
      window.dispatchEvent(new Event("notifications:updated"));
      toast.add({
        title: "Notifikasi diperbarui",
        description: "Notifikasi ditandai belum dibaca.",
      });
    } catch (err) {
      toast.add({
        title: "Gagal memperbarui notifikasi",
        description: err instanceof Error ? err.message : "Coba lagi sebentar.",
      });
    }
  };

  const deleteNotification = async (item: NotificationItem) => {
    try {
      const response = await authorizedFetch(`/notifications/${item.id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Gagal menghapus notifikasi.");
      setNotifications((current) =>
        current.filter((row) => row.id !== item.id)
      );
      setTotal((current) => Math.max(0, current - 1));
      if (!item.isRead) setUnreadCount((current) => Math.max(0, current - 1));
      window.dispatchEvent(new Event("notifications:updated"));
      toast.add({
        title: "Notifikasi dihapus",
        description: "Notifikasi berhasil dihapus.",
      });
    } catch (err) {
      toast.add({
        title: "Gagal menghapus notifikasi",
        description: err instanceof Error ? err.message : "Coba lagi sebentar.",
      });
    }
  };

  const loadMore = async () => {
    setIsLoadingMore(true);
    try {
      await loadPage(page + 1, true);
    } catch (err) {
      toast.add({
        title: "Gagal memuat notifikasi",
        description: err instanceof Error ? err.message : "Coba lagi sebentar.",
      });
    } finally {
      setIsLoadingMore(false);
    }
  };

  return {
    notifications,
    unreadCount,
    total,
    typeCounts,
    hasMore,
    isLoading,
    isLoadingMore,
    error,
    tab,
    setTab,
    type,
    setType,
    searchInput,
    setSearchInput,
    search,
    markAllRead,
    markRead,
    markUnread,
    deleteNotification,
    loadMore,
    retry,
  };
}
