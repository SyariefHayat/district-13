import {
  index,
  pgTable,
  primaryKey,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { auditLogs } from './audit-logs.schema.js';
import { users } from './users.schema.js';

export const notificationDeliveries = pgTable(
  'notification_deliveries',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    auditLogId: uuid('audit_log_id')
      .notNull()
      .references(() => auditLogs.id, { onDelete: 'cascade' }),
    deliveredAt: timestamp('delivered_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    readAt: timestamp('read_at', { withTimezone: true }),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.auditLogId] }),
    index('notification_deliveries_user_read_idx').on(
      table.userId,
      table.readAt,
      table.deliveredAt,
    ),
  ],
);
