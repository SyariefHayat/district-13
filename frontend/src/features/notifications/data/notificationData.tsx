import {
  IconBell,
  IconBox,
  IconDeviceDesktop,
  IconPackage,
  IconReceipt,
  IconSettings,
  IconUsers,
} from "@tabler/icons-react";
import { formatDistanceToNowStrict } from "date-fns";
import { id } from "date-fns/locale";

export type NotificationType =
  | "transaction"
  | "inventory"
  | "catalog"
  | "team"
  | "device"
  | "settings"
  | "operations";

export type NotificationItem = {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  actorName: string;
  actorUsername: string | null;
  actorRole: "OWNER" | "ADMIN" | "CASHIER" | null;
  createdAt: string;
  isRead: boolean;
};

export type NotificationResponse = {
  data: NotificationItem[];
  page: number;
  limit: number;
  total: number;
  unreadCount: number;
  hasMore: boolean;
};

export const TYPE_LABELS: Record<NotificationType, string> = {
  transaction: "Transaksi",
  inventory: "Inventori",
  catalog: "Produk & katalog",
  team: "Tim",
  device: "Perangkat",
  settings: "Pengaturan",
  operations: "Operasional",
};

export const TYPE_STYLES: Record<NotificationType, string> = {
  transaction: "bg-blue-500",
  inventory: "bg-amber-500",
  catalog: "bg-violet-500",
  team: "bg-fuchsia-500",
  device: "bg-cyan-500",
  settings: "bg-slate-500",
  operations: "bg-emerald-500",
};

export function NotificationIcon({ type }: { type: NotificationType }) {
  const className = "size-4 text-muted-foreground";
  if (type === "transaction") return <IconReceipt className={className} />;
  if (type === "inventory") return <IconPackage className={className} />;
  if (type === "catalog") return <IconBox className={className} />;
  if (type === "team") return <IconUsers className={className} />;
  if (type === "device") return <IconDeviceDesktop className={className} />;
  if (type === "settings") return <IconSettings className={className} />;
  return <IconBell className={className} />;
}

export function relativeTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return formatDistanceToNowStrict(date, { addSuffix: true, locale: id });
}
