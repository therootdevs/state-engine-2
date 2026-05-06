import { Module } from '@nestjs/common';
import { AcademicsService } from '@/modules/academics/services/academics.service';
import { AcademicsController } from '@/modules/academics/controllers/academics.controller';
import { CommonModule } from '@/common/common.module';

@Module({
  imports: [CommonModule],
  controllers: [AcademicsController],
  providers: [AcademicsService],
  exports: [AcademicsService],
})
export class AcademicsModule {}
