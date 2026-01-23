import {
    SubscribeMessage,
    WebSocketGateway
} from '@nestjs/websockets';
import { BaseSocketGateway } from 'src/modules-system/socket/socket-base.gateway';
import { TokenService } from 'src/modules-system/token/token.service';
@WebSocketGateway({ namespace: '/notification' })
export class NotificationGateway extends BaseSocketGateway {
  constructor(tokenService: TokenService) {
    super(tokenService);
  }

  @SubscribeMessage('notification:ping')
  ping() {
    return 'pong';
  }
}
