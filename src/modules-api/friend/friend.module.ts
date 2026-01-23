import { Module } from '@nestjs/common';
import { FriendService } from './friend.service';
import { PrismaModule } from 'src/modules-system/prisma/prisma.module';
import { FriendController } from './friend.controller';

@Module({
  //   exports: [],
  imports: [PrismaModule],
  controllers: [FriendController],
  providers: [FriendService],
})
export class FriendModule {}
