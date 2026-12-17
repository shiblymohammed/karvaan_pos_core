import { Module, forwardRef } from '@nestjs/common';
import { BillingController } from './billing.controller';
import { BillingService } from './billing.service';
import { WorkflowService } from './workflow.service';
import { StockPolicyService } from './stock-policy.service';
import { KdsModule } from '../kds/kds.module';
import { PrinterModule } from '../printer/printer.module';

@Module({
  imports: [forwardRef(() => KdsModule), PrinterModule],
  controllers: [BillingController],
  providers: [BillingService, WorkflowService, StockPolicyService],
  exports: [BillingService, WorkflowService, StockPolicyService],
})
export class BillingModule {}
