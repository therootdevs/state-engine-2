import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { CampusController } from '@/modules/campus/controllers/campus.controller';
import { CampusService } from '@/modules/campus/services/campus.service';

@Module({
  imports: [CommonModule],
  controllers: [CampusController],
  providers: [CampusService],
  exports: [CampusService],
})
export class CampusModule {}
