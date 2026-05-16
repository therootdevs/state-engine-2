import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { PlatformAnalyticsController } from '@/modules/platform/platform-analytics/platform-analytics.controller';
import { PlatformAnalyticsService } from '@/modules/platform/platform-analytics/platform-analytics.service';

@Module({
  imports: [CommonModule],
  controllers: [PlatformAnalyticsController],
  providers: [PlatformAnalyticsService],
  exports: [PlatformAnalyticsService],
})
export class PlatformAnalyticsModule {}
