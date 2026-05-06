import { Module } from '@nestjs/common';
import { UsersService } from '@/modules/users/services/users.service';
import { UsersController } from '@/modules/users/controllers/users.controller';
import { CommonModule } from '@/common/common.module';

@Module({
  imports: [CommonModule],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
