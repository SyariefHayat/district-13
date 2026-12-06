import { Injectable, NotFoundException } from '@nestjs/common';
import {
  and,
  count,
  desc,
  eq,
  ilike,
  inArray,
  isNull,
  or,
  sql,
} from 'drizzle-orm';
import { DatabaseService } from '../drizzle/database/database.service.js';
import {
  auditLogs,
  notificationDeliveries,
  users,
} from '../drizzle/schema/index.js';
import type { AuthenticatedUser } from '../auth/types/auth.types.js';
import type { ListNotificationsDto } from './dto/list-notifications.dto.js';

const NOTIFICATION_ACTIONS = [
  'USER_CREATED',
  'USER_UPDATED',
  'USER_DEACTIVATED',
  'USER_ACTIVATED',
  'USER_DELETED',
  'USER_PASSWORD_RESET',
  'USER_ROLE_CHANGED',
  'PRODUCT_CREATED',
  'PRODUCT_UPDATED',
  'PRODUCT_PRICE_UPDATED',
  'PRODUCT_DEACTIVATED',
  'PRODUCT_AVAILABILITY_CHANGED',
  'CATEGORY_CREATED',
  'CATEGORY_UPDATED',
  'CATEGORY_DEACTIVATED',
  'CATEGORY_REACTIVATED',
  'BRAND_CREATED',
  'BRAND_UPDATED',
  'BRAND_DEACTIVATED',
  'BRAND_REACTIVATED',
  'ADDON_CREATED',
  'ADDON_UPDATED',
  'ADDON_DEACTIVATED',
  'DISCOUNT_CREATED',
  'DISCOUNT_UPDATED',
  'DISCOUNT_DELETED',
  'INVENTORY_STOCK_IN',
  'INVENTORY_TRANSFERRED',
  'INVENTORY_SALE_DEDUCTED',
  'INVENTORY_VOID_RETURNED',
  'INVENTORY_ADJUSTED',
  'INVENTORY_REVIEW_RESOLVED',
  'TRANSACTION_CREATED',
  'TRANSACTION_VOIDED',
  'SHIFT_OPENED',
  'SHIFT_CLOSED',
  'SHIFT_CLOSED_BY_SUPERVISOR',
  'CASH_MOVEMENT_IN_RECORDED',
  'CASH_MOVEMENT_OUT_RECORDED',
  'CASH_MOVEMENT_UPDATED',
  'CASH_MOVEMENT_DELETED',
  'SCHEDULE_CREATED',
  'SCHEDULE_UPDATED',
  'SCHEDULE_DELETED',
  'SCHEDULES_BATCH_DELETED',
  'STORE_SETTING_UPDATED',
  'DEVICE_CREATED',
  'DEVICE_UPDATED',
  'DEVICE_DEACTIVATED',
  'QUEUE_COUNTER_RESET',
] as const;

const TYPE_ACTIONS = {
  transaction: ['TRANSACTION_CREATED', 'TRANSACTION_VOIDED'],
  inventory: [
    'INVENTORY_STOCK_IN',
    'INVENTORY_TRANSFERRED',
    'INVENTORY_SALE_DEDUCTED',
    'INVENTORY_VOID_RETURNED',
    'INVENTORY_ADJUSTED',
    'INVENTORY_REVIEW_RESOLVED',
  ],
  catalog: [
    'PRODUCT_CREATED',
    'PRODUCT_UPDATED',
    'PRODUCT_PRICE_UPDATED',
    'PRODUCT_DEACTIVATED',
    'PRODUCT_AVAILABILITY_CHANGED',
    'CATEGORY_CREATED',
    'CATEGORY_UPDATED',
    'CATEGORY_DEACTIVATED',
    'CATEGORY_REACTIVATED',
    'BRAND_CREATED',
    'BRAND_UPDATED',
    'BRAND_DEACTIVATED',
    'BRAND_REACTIVATED',
    'ADDON_CREATED',
    'ADDON_UPDATED',
    'ADDON_DEACTIVATED',
    'DISCOUNT_CREATED',
    'DISCOUNT_UPDATED',
    'DISCOUNT_DELETED',
  ],
  team: [
    'USER_CREATED',
    'USER_UPDATED',
    'USER_DEACTIVATED',
    'USER_ACTIVATED',
    'USER_DELETED',
    'USER_PASSWORD_RESET',
    'USER_ROLE_CHANGED',
    'SCHEDULE_CREATED',
    'SCHEDULE_UPDATED',
    'SCHEDULE_DELETED',
    'SCHEDULES_BATCH_DELETED',
  ],
  device: [
    'DEVICE_CREATED',
    'DEVICE_UPDATED',
    'DEVICE_DEACTIVATED',
    'QUEUE_COUNTER_RESET',
  ],
  settings: ['STORE_SETTING_UPDATED'],
  operations: [
    'SHIFT_OPENED',
    'SHIFT_CLOSED',
    'SHIFT_CLOSED_BY_SUPERVISOR',
    'CASH_MOVEMENT_IN_RECORDED',
    'CASH_MOVEMENT_OUT_RECORDED',
    'CASH_MOVEMENT_UPDATED',
    'CASH_MOVEMENT_DELETED',
  ],
} as const;

const NOTIFICATION_TITLES: Record<string, string> = {
  USER_CREATED: 'Akun karyawan ditambahkan',
  USER_UPDATED: 'Data karyawan diperbarui',
  USER_DEACTIVATED: 'Akun karyawan dinonaktifkan',
  USER_ACTIVATED: 'Akun karyawan diaktifkan',
  USER_DELETED: 'Akun karyawan dihapus',
  USER_PASSWORD_RESET: 'Kata sandi karyawan diatur ulang',
  USER_ROLE_CHANGED: 'Peran karyawan diperbarui',
  PRODUCT_CREATED: 'Produk ditambahkan',
  PRODUCT_UPDATED: 'Produk diperbarui',
  PRODUCT_PRICE_UPDATED: 'Harga produk diperbarui',
  PRODUCT_DEACTIVATED: 'Produk dinonaktifkan',
  PRODUCT_AVAILABILITY_CHANGED: 'Ketersediaan produk berubah',
  CATEGORY_CREATED: 'Kategori ditambahkan',
  CATEGORY_UPDATED: 'Kategori diperbarui',
  CATEGORY_DEACTIVATED: 'Kategori dinonaktifkan',
  CATEGORY_REACTIVATED: 'Kategori diaktifkan kembali',
  BRAND_CREATED: 'Merek ditambahkan',
  BRAND_UPDATED: 'Merek diperbarui',
  BRAND_DEACTIVATED: 'Merek dinonaktifkan',
  BRAND_REACTIVATED: 'Merek diaktifkan kembali',
  ADDON_CREATED: 'Tambahan produk dibuat',
  ADDON_UPDATED: 'Tambahan produk diperbarui',
  ADDON_DEACTIVATED: 'Tambahan produk dinonaktifkan',
  DISCOUNT_CREATED: 'Diskon ditambahkan',
  DISCOUNT_UPDATED: 'Diskon diperbarui',
  DISCOUNT_DELETED: 'Diskon dihapus',
  TRANSACTION_CREATED: 'Transaksi baru',
  TRANSACTION_VOIDED: 'Transaksi dibatalkan',
  INVENTORY_STOCK_IN: 'Stok barang diperbarui',
  INVENTORY_TRANSFERRED: 'Stok dipindahkan',
  INVENTORY_SALE_DEDUCTED: 'Stok berkurang karena penjualan',
  INVENTORY_VOID_RETURNED: 'Stok dikembalikan',
  INVENTORY_ADJUSTED: 'Stok disesuaikan',
  INVENTORY_REVIEW_RESOLVED: 'Pemeriksaan stok diselesaikan',
  SHIFT_OPENED: 'Shift dibuka',
  SHIFT_CLOSED: 'Shift ditutup',
  SHIFT_CLOSED_BY_SUPERVISOR: 'Shift ditutup oleh supervisor',
  CASH_MOVEMENT_IN_RECORDED: 'Kas masuk dicatat',
  CASH_MOVEMENT_OUT_RECORDED: 'Kas keluar dicatat',
  CASH_MOVEMENT_UPDATED: 'Catatan kas diperbarui',
  CASH_MOVEMENT_DELETED: 'Catatan kas dihapus',
  SCHEDULE_CREATED: 'Jadwal ditambahkan',
  SCHEDULE_UPDATED: 'Jadwal diperbarui',
  SCHEDULE_DELETED: 'Jadwal dihapus',
  SCHEDULES_BATCH_DELETED: 'Jadwal dihapus',
  STORE_SETTING_UPDATED: 'Pengaturan toko diperbarui',
  DEVICE_CREATED: 'Perangkat ditambahkan',
  DEVICE_UPDATED: 'Perangkat diperbarui',
  DEVICE_DEACTIVATED: 'Perangkat dinonaktifkan',
  QUEUE_COUNTER_RESET: 'Nomor antrean diatur ulang',
};

function titleFor(action: string): string {
  if (NOTIFICATION_TITLES[action]) return NOTIFICATION_TITLES[action];
  return 'Aktivitas toko';
}

@Injectable()
export class NotificationsService {
  constructor(private readonly database: DatabaseService) {}

  private baseFilters(actor: AuthenticatedUser) {
    return [
      inArray(auditLogs.action, [...NOTIFICATION_ACTIONS]),
      eq(notificationDeliveries.userId, actor.id),
    ];
  }

  async list(actor: AuthenticatedUser, query: ListNotificationsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const search = query.search?.trim();
    const unreadOnly = query.unreadOnly === 'true';
    const base = this.baseFilters(actor);
    const filters = [...base];

    if (query.type) {
      filters.push(inArray(auditLogs.action, [...TYPE_ACTIONS[query.type]]));
    }
    if (search) {
      filters.push(
        or(
          ilike(auditLogs.description, `%${search}%`),
          ilike(users.fullName, `%${search}%`),
          ilike(users.username, `%${search}%`),
        )!,
      );
    }
    if (unreadOnly) filters.push(isNull(notificationDeliveries.readAt));

    const [rows, [total], [unreadCount]] = await Promise.all([
      this.database.db
        .select({
          id: auditLogs.id,
          action: auditLogs.action,
          description: auditLogs.description,
          actorName: sql<string>`coalesce(nullif(${users.fullName}, ''), ${users.username}, 'Sistem')`,
          actorUsername: users.username,
          actorRole: users.role,
          createdAt: auditLogs.createdAt,
          isRead: sql<boolean>`${notificationDeliveries.readAt} IS NOT NULL`,
        })
        .from(auditLogs)
        .innerJoin(
          notificationDeliveries,
          and(
            eq(notificationDeliveries.auditLogId, auditLogs.id),
            eq(notificationDeliveries.userId, actor.id),
          ),
        )
        .leftJoin(users, eq(users.id, auditLogs.userId))
        .where(and(...filters))
        .orderBy(desc(auditLogs.createdAt), desc(auditLogs.id))
        .limit(limit)
        .offset((page - 1) * limit),
      this.database.db
        .select({ total: count() })
        .from(auditLogs)
        .innerJoin(
          notificationDeliveries,
          and(
            eq(notificationDeliveries.auditLogId, auditLogs.id),
            eq(notificationDeliveries.userId, actor.id),
          ),
        )
        .leftJoin(users, eq(users.id, auditLogs.userId))
        .where(and(...filters)),
      this.database.db
        .select({ total: count() })
        .from(auditLogs)
        .innerJoin(
          notificationDeliveries,
          and(
            eq(notificationDeliveries.auditLogId, auditLogs.id),
            eq(notificationDeliveries.userId, actor.id),
          ),
        )
        .where(and(...base, isNull(notificationDeliveries.readAt))),
    ]);

    return {
      data: rows.map((row) => {
        const type =
          (Object.keys(TYPE_ACTIONS) as (keyof typeof TYPE_ACTIONS)[]).find(
            (key) =>
              (TYPE_ACTIONS[key] as readonly string[]).includes(row.action),
          ) ?? 'operations';
        return {
          id: row.id,
          type,
          title: titleFor(row.action),
          description: row.description,
          actorName: row.actorName || 'Sistem',
          actorUsername: row.actorUsername,
          actorRole: row.actorRole?.toUpperCase() ?? null,
          createdAt: row.createdAt,
          isRead: row.isRead,
        };
      }),
      page,
      limit,
      total: Number(total.total),
      unreadCount: Number(unreadCount.total),
      hasMore: page * limit < Number(total.total),
    };
  }

  async markRead(actor: AuthenticatedUser, id: string) {
    const [visible] = await this.database.db
      .select({ id: notificationDeliveries.auditLogId })
      .from(notificationDeliveries)
      .where(
        and(
          eq(notificationDeliveries.auditLogId, id),
          eq(notificationDeliveries.userId, actor.id),
        ),
      )
      .limit(1);
    if (!visible) throw new NotFoundException('Notification not found');

    await this.database.db
      .update(notificationDeliveries)
      .set({ readAt: new Date() })
      .where(
        and(
          eq(notificationDeliveries.userId, actor.id),
          eq(notificationDeliveries.auditLogId, id),
          isNull(notificationDeliveries.readAt),
        ),
      );
    return { success: true };
  }

  async markAllRead(actor: AuthenticatedUser) {
    const updated = await this.database.db
      .update(notificationDeliveries)
      .set({ readAt: new Date() })
      .where(
        and(
          eq(notificationDeliveries.userId, actor.id),
          isNull(notificationDeliveries.readAt),
        ),
      )
      .returning({ auditLogId: notificationDeliveries.auditLogId });
    return { updated: updated.length };
  }
}
