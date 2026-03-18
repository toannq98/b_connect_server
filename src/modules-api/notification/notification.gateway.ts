import {
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { AppException } from 'src/common/exceptions/app.exception';
import { TokenService } from 'src/modules-system/token/token.service';
import { NotificationSocketPayload } from './types/notification.types';

@WebSocketGateway({ namespace: '/notification' })
export class NotificationGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server!: Server;
  constructor(private readonly tokenService: TokenService) {}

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

  @SubscribeMessage('notification:join')
  handleJoin(@ConnectedSocket() socket: Socket) {
    const userId = socket.data.user.userId; // lấy từ token
    const room = `user_${userId}`;
    socket.join(room);
  }

  /* ====== EMIT HELPERS ====== */

  emitNewNotification(userId: number, payload?: NotificationSocketPayload) {
    console.log({ userId, payload });

    this.server.to(`user_${userId}`).emit('notification:new', payload);
  }
  // emitNotificationChanged(userId: number) {
  //   this.server.to(`user_${userId}`).emit('notification:changed');
  // }
}
