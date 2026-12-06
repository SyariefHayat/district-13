import { pgTable, primaryKey, timestamp, uuid } from 'drizzle-orm/pg-core';
import { auditLogs } from './audit-logs.schema.js';
import { users } from './users.schema.js';

export const notificationReads = pgTable(
  'notification_reads',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    auditLogId: uuid('audit_log_id')
      .notNull()
      .references(() => auditLogs.id, { onDelete: 'cascade' }),
    readAt: timestamp('read_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.auditLogId] })],
);
