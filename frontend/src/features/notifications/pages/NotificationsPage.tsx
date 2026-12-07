import { Card } from "@/components/ui/card";
import {
  MarkAllReadButton,
  NotificationsToolbar,
} from "../components/NotificationsToolbar";
import { NotificationsList } from "../components/NotificationsList";
import { useNotifications } from "../hooks/useNotifications";

export default function NotificationsPage() {
  const state = useNotifications();

  return (
    <div className="flex flex-col gap-6 py-4 md:py-6">
      <div className="flex flex-col gap-4 px-4 sm:flex-row sm:items-start sm:justify-between md:px-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-lg font-semibold leading-tight text-slate-900 dark:text-slate-100 sm:text-xl">
            Notifikasi
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 sm:text-base">
            {state.unreadCount > 0
              ? `Ada ${state.unreadCount} notifikasi yang belum dibaca.`
              : "Semua aktivitas terbaru toko ada di sini."}
          </p>
        </div>
        <MarkAllReadButton
          unreadCount={state.unreadCount}
          disabled={state.isLoading}
          onClick={() => void state.markAllRead()}
        />
      </div>

      <div className="flex flex-col gap-4 px-4 lg:px-6">
        <NotificationsToolbar
          tab={state.tab}
          onTabChange={state.setTab}
          total={state.total}
          unreadCount={state.unreadCount}
          typeCounts={state.typeCounts}
          searchInput={state.searchInput}
          onSearchChange={state.setSearchInput}
          type={state.type}
          onTypeChange={state.setType}
        />
        <Card className="gap-0 overflow-hidden rounded-xl p-0">
          <NotificationsList
            notifications={state.notifications}
            total={state.total}
            hasMore={state.hasMore}
            isLoading={state.isLoading}
            isLoadingMore={state.isLoadingMore}
            error={state.error}
            isFiltered={Boolean(
              state.search || state.type || state.tab === "unread"
            )}
            onRetry={() => void state.retry()}
            onMarkRead={(item) => void state.markRead(item)}
            onMarkUnread={(item) => void state.markUnread(item)}
            onDelete={(item) => void state.deleteNotification(item)}
            onLoadMore={() => void state.loadMore()}
          />
        </Card>
      </div>
    </div>
  );
}
