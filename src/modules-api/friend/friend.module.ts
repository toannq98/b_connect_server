import { Module } from '@nestjs/common';
import { FriendService } from './friend.service';
import { PrismaModule } from 'src/modules-system/prisma/prisma.module';
import { FriendController } from './friend.controller';
import { NotificationModule } from '../notification/notification.module';

@Module({
  //   exports: [],
  imports: [PrismaModule, NotificationModule],
  controllers: [FriendController],
  providers: [FriendService],
})
export class FriendModule {}
