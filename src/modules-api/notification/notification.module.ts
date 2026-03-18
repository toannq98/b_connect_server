import { Module } from '@nestjs/common';
import { TokenModule } from 'src/modules-system/token/token.module';
import { NotificationGateway } from './notification.gateway';
import { NotificationService } from './notification.service';
import { PrismaModule } from 'src/modules-system/prisma/prisma.module';
import { NotificationController } from './notification.controller';

@Module({
  // controllers: [],
  imports: [TokenModule, PrismaModule],
  providers: [NotificationService, NotificationGateway],
  controllers: [NotificationController],
  exports: [NotificationService],
})
export class NotificationModule {}
