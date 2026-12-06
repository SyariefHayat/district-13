import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { DatabaseModule } from './drizzle/database/database.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { ProductsModule } from './products/products.module.js';
import { CategoriesModule } from './categories/categories.module.js';
import { AddonsModule } from './addons/addons.module.js';
import { InventoryModule } from './inventory/inventory.module.js';
import { ShiftsModule } from './shifts/shifts.module.js';
import { SchedulesModule } from './schedules/schedules.module.js';
import { TransactionsModule } from './transactions/transactions.module.js';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard.js';
import { PermissionsGuard } from './auth/guards/permissions.guard.js';
import { ReportsModule } from './reports/reports.module.js';
import { AuditLogsModule } from './audit-logs/audit-logs.module.js';
import { DiscountsModule } from './discounts/discounts.module.js';
import { SettingsModule } from './settings/settings.module.js';
import { BrandsModule } from './brands/brands.module.js';
import { SyncModule } from './sync/sync.module.js';
import { MaintenanceModule } from './maintenance/maintenance.module.js';
import { NotificationsModule } from './notifications/notifications.module.js';

@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    UsersModule,
    ProductsModule,
    CategoriesModule,
    BrandsModule,
    AddonsModule,
    InventoryModule,
    ShiftsModule,
    SchedulesModule,
    TransactionsModule,
    ReportsModule,
    AuditLogsModule,
    DiscountsModule,
    SettingsModule,
    SyncModule,
    MaintenanceModule,
    NotificationsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_GUARD, useExisting: JwtAuthGuard },
    { provide: APP_GUARD, useExisting: PermissionsGuard },
  ],
})
export class AppModule {}
