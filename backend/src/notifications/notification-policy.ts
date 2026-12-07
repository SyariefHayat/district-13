import type { NotificationType } from './dto/list-notifications.dto.js';

const OWNER_ACTIONS = new Set([
  'USER_CREATED',
  'USER_DEACTIVATED',
  'USER_ROLE_CHANGED',
  'TRANSACTION_VOIDED',
  'INVENTORY_REVIEW_RESOLVED',
  'STORE_SETTING_UPDATED',
  'DEVICE_DEACTIVATED',
]);

const ADMIN_ACTIONS = new Set([
  'TRANSACTION_VOIDED',
  'INVENTORY_REVIEW_RESOLVED',
  'INVENTORY_ADJUSTED',
  'SCHEDULE_CREATED',
  'SCHEDULE_UPDATED',
  'SCHEDULE_DELETED',
  'SCHEDULES_BATCH_DELETED',
  'SHIFT_CLOSED_BY_SUPERVISOR',
]);

const PERSONAL_ACTIONS = new Set([
  'USER_CREATED',
  'USER_UPDATED',
  'USER_ACTIVATED',
  'USER_DEACTIVATED',
  'USER_PASSWORD_RESET',
  'USER_ROLE_CHANGED',
  'SCHEDULE_CREATED',
  'SCHEDULE_UPDATED',
  'SCHEDULE_DELETED',
  'SCHEDULES_BATCH_DELETED',
  'TRANSACTION_VOIDED',
  'SHIFT_CLOSED_BY_SUPERVISOR',
]);

const COPY: Record<
  string,
  { type: NotificationType; title: string; description: string }
> = {
  USER_CREATED: {
    type: 'team',
    title: 'Akun baru',
    description: 'Akun karyawan baru telah dibuat.',
  },
  USER_UPDATED: {
    type: 'team',
    title: 'Akun diperbarui',
    description: 'Informasi akun Anda telah diperbarui.',
  },
  USER_ACTIVATED: {
    type: 'team',
    title: 'Akun diaktifkan',
    description: 'Akun Anda telah diaktifkan kembali.',
  },
  USER_DEACTIVATED: {
    type: 'team',
    title: 'Akun dinonaktifkan',
    description: 'Akun karyawan telah dinonaktifkan.',
  },
  USER_PASSWORD_RESET: {
    type: 'team',
    title: 'Kata sandi diatur ulang',
    description: 'Kata sandi akun Anda telah diatur ulang.',
  },
  USER_ROLE_CHANGED: {
    type: 'team',
    title: 'Peran diubah',
    description: 'Peran akun Anda telah diperbarui.',
  },
  TRANSACTION_VOIDED: {
    type: 'transaction',
    title: 'Transaksi dibatalkan',
    description: 'Transaksi dibatalkan dan perlu ditinjau.',
  },
  INVENTORY_REVIEW_RESOLVED: {
    type: 'inventory',
    title: 'Stok ditinjau',
    description: 'Pemeriksaan stok barang telah diselesaikan.',
  },
  INVENTORY_ADJUSTED: {
    type: 'inventory',
    title: 'Stok disesuaikan',
    description: 'Jumlah stok barang telah disesuaikan.',
  },
  SCHEDULE_CREATED: {
    type: 'team',
    title: 'Jadwal baru',
    description: 'Jadwal shift baru telah ditetapkan untuk Anda.',
  },
  SCHEDULE_UPDATED: {
    type: 'team',
    title: 'Jadwal diperbarui',
    description: 'Jadwal shift Anda telah diperbarui.',
  },
  SCHEDULE_DELETED: {
    type: 'team',
    title: 'Jadwal dibatalkan',
    description: 'Jadwal shift Anda telah dibatalkan.',
  },
  SCHEDULES_BATCH_DELETED: {
    type: 'team',
    title: 'Jadwal dibatalkan',
    description: 'Satu atau beberapa jadwal shift Anda telah dibatalkan.',
  },
  SHIFT_CLOSED_BY_SUPERVISOR: {
    type: 'operations',
    title: 'Shift ditutup supervisor',
    description: 'Shift Anda telah ditutup oleh supervisor.',
  },
  STORE_SETTING_UPDATED: {
    type: 'settings',
    title: 'Pengaturan diperbarui',
    description: 'Pengaturan toko penting telah diperbarui.',
  },
  DEVICE_DEACTIVATED: {
    type: 'device',
    title: 'Perangkat dinonaktifkan',
    description: 'Sebuah perangkat toko telah dinonaktifkan.',
  },
};

export function notificationPolicy(action: string) {
  const content = COPY[action];
  if (!content) return null;

  return {
    content,
    notifyOwner: OWNER_ACTIONS.has(action),
    notifyAdmin: ADMIN_ACTIONS.has(action),
    notifyAffectedUser: PERSONAL_ACTIONS.has(action),
  };
}
