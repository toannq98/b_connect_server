import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { AppException } from 'src/common/exceptions/app.exception';
import { TokenService } from 'src/modules-system/token/token.service';

export abstract class BaseSocketGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  constructor(protected readonly tokenService: TokenService) {}

  async handleConnection(client: Socket) {
    const token = client.handshake.auth?.token;
    if (!token) throw new AppException({ message: 'No token' });

    const payload = this.tokenService.verifyAccessToken(token);
    client.data.user = payload;

    console.log(`[socket] user ${payload.userId} connected`);
  }

  handleDisconnect(client: Socket) {
    const user = client.data.user;
    if (user) {
      console.log(`[socket] user ${user.id} disconnected`);
    }
  }
}
