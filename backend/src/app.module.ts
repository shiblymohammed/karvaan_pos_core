import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { BackupModule } from './backup/backup.module';
import { BillingModule } from './billing/billing.module';
import { HistoryModule } from './history/history.module';
import { KdsModule } from './kds/kds.module';
import { SyncModule } from './sync/sync.module';
import { UploadModule } from './upload/upload.module';
import { SettingsModule } from './settings/settings.module';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { TenantModule } from './tenant/tenant.module';
import { PrinterModule } from './printer/printer.module';

@Module({
  imports: [
    // Enables @Cron() decorator for scheduled tasks (daily backup, etc.)
    ScheduleModule.forRoot(),
    BackupModule,
    BillingModule,
    HistoryModule,
    KdsModule,
    SyncModule,
    UploadModule,
    SettingsModule,
    AuthModule,
    PrismaModule,
    TenantModule,
    PrinterModule,
  ],
})
export class AppModule {}
