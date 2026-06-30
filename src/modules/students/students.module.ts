import { Module } from '@nestjs/common';
import { StudentsService } from '@/modules/students/services/students.service';
import { StudentsController } from '@/modules/students/controllers/students.controller';
import { StudentProfileService } from '@/modules/students/services/student-profile.service';
import { StudentProfileController } from '@/modules/students/controllers/student-profile.controller';
import { StudentsEnhancedService } from '@/modules/students/services/students-enhanced.service';
import { StudentsEnhancedController } from '@/modules/students/controllers/students-enhanced.controller';
import { CommonModule } from '@/common/common.module';
import { NotificationsModule } from '@/modules/notifications/notifications.module';

@Module({
  imports: [CommonModule, NotificationsModule],
  controllers: [
    StudentsController,
    StudentProfileController,
    StudentsEnhancedController,
  ],
  providers: [StudentsService, StudentProfileService, StudentsEnhancedService],
  exports: [StudentsService, StudentProfileService, StudentsEnhancedService],
})
export class StudentsModule {}
