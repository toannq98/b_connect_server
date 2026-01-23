import { Module } from '@nestjs/common';
import { TokenModule } from 'src/modules-system/token/token.module';
import { NotificationGateway } from './notification.gateway';
import { NotificationService } from './notification.service';
import { SocketModule } from 'src/modules-system/socket/socket.module';

@Module({
  // controllers: [],
  imports: [TokenModule, SocketModule],
  providers: [NotificationService, NotificationGateway],
})
export class NotificationModule {}
