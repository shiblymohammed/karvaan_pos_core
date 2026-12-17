import { Module, forwardRef } from '@nestjs/common';
import { KdsGateway } from './kds.gateway';
import { BillingModule } from '../billing/billing.module';
import { SettingsModule } from '../settings/settings.module';

@Module({
  imports: [forwardRef(() => BillingModule), SettingsModule],
  providers: [KdsGateway],
  exports: [KdsGateway],
})
export class KdsModule {}
