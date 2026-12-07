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
import { notifications, users } from '../drizzle/schema/index.js';
import type { AuthenticatedUser } from '../auth/types/auth.types.js';
import type {
  ListNotificationsDto,
  NotificationType,
} from './dto/list-notifications.dto.js';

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
    'USER_PASSWORD_RESET',
    'USER_ROLE_CHANGED',
    'SCHEDULE_CREATED',
    'SCHEDULE_UPDATED',
    'SCHEDULE_DELETED',
    'SCHEDULES_BATCH_DELETED',
  ],
  device: ['DEVICE_DEACTIVATED'],
  settings: ['STORE_SETTING_UPDATED'],
  operations: ['SHIFT_CLOSED_BY_SUPERVISOR', 'CASH_MOVEMENT_OUT_RECORDED'],
} as const;

@Injectable()
export class NotificationsService {
  constructor(private readonly database: DatabaseService) {}

  private baseFilters(actor: AuthenticatedUser) {
    return [eq(notifications.recipientId, actor.id)];
  }

  async list(actor: AuthenticatedUser, query: ListNotificationsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const search = query.search?.trim();
    const base = this.baseFilters(actor);
    const filters = [...base];

    if (query.type) {
      filters.push(
        inArray(notifications.action, [...TYPE_ACTIONS[query.type]]),
      );
    }
    if (search) {
      filters.push(
        or(
          ilike(notifications.title, `%${search}%`),
          ilike(notifications.description, `%${search}%`),
          ilike(users.fullName, `%${search}%`),
          ilike(users.username, `%${search}%`),
        )!,
      );
    }
    if (query.unreadOnly === 'true') filters.push(isNull(notifications.readAt));

    const [rows, [total], [unreadCount]] = await Promise.all([
      this.database.db
        .select({
          id: notifications.id,
          action: notifications.action,
          type: notifications.type,
          title: notifications.title,
          description: notifications.description,
          actorName: sql<string>`coalesce(nullif(${users.fullName}, ''), ${users.username}, 'Sistem')`,
          actorUsername: users.username,
          actorRole: users.role,
          createdAt: notifications.createdAt,
          isRead: sql<boolean>`${notifications.readAt} IS NOT NULL`,
        })
        .from(notifications)
        .leftJoin(users, eq(users.id, notifications.actorUserId))
        .where(and(...filters))
        .orderBy(desc(notifications.createdAt), desc(notifications.id))
        .limit(limit)
        .offset((page - 1) * limit),
      this.database.db
        .select({ total: count() })
        .from(notifications)
        .leftJoin(users, eq(users.id, notifications.actorUserId))
        .where(and(...filters)),
      this.database.db
        .select({ total: count() })
        .from(notifications)
        .where(and(...base, isNull(notifications.readAt))),
    ]);

    return {
      data: rows.map((row) => ({
        id: row.id,
        type: row.type as NotificationType,
        title: row.title,
        description: row.description,
        actorName: row.actorName || 'Sistem',
        actorUsername: row.actorUsername,
        actorRole: row.actorRole?.toUpperCase() ?? null,
        createdAt: row.createdAt,
        isRead: row.isRead,
      })),
      page,
      limit,
      total: Number(total.total),
      unreadCount: Number(unreadCount.total),
      hasMore: page * limit < Number(total.total),
    };
  }

  async markRead(actor: AuthenticatedUser, id: string) {
    const [visible] = await this.database.db
      .select({ id: notifications.id })
      .from(notifications)
      .where(
        and(eq(notifications.id, id), eq(notifications.recipientId, actor.id)),
      )
      .limit(1);
    if (!visible) throw new NotFoundException('Notification not found');

    await this.database.db
      .update(notifications)
      .set({ readAt: new Date() })
      .where(
        and(
          eq(notifications.id, id),
          eq(notifications.recipientId, actor.id),
          isNull(notifications.readAt),
        ),
      );
    return { success: true };
  }

  async markAllRead(actor: AuthenticatedUser) {
    const updated = await this.database.db
      .update(notifications)
      .set({ readAt: new Date() })
      .where(
        and(
          eq(notifications.recipientId, actor.id),
          isNull(notifications.readAt),
        ),
      )
      .returning({ id: notifications.id });
    return { updated: updated.length };
  }

  async markUnread(actor: AuthenticatedUser, id: string) {
    const [updated] = await this.database.db
      .update(notifications)
      .set({ readAt: null })
      .where(
        and(eq(notifications.id, id), eq(notifications.recipientId, actor.id)),
      )
      .returning({ id: notifications.id });
    if (!updated) throw new NotFoundException('Notification not found');
    return { success: true };
  }

  async deleteNotification(actor: AuthenticatedUser, id: string) {
    const [deleted] = await this.database.db
      .delete(notifications)
      .where(
        and(eq(notifications.id, id), eq(notifications.recipientId, actor.id)),
      )
      .returning({ id: notifications.id });
    if (!deleted) throw new NotFoundException('Notification not found');
    return { success: true };
  }
}
