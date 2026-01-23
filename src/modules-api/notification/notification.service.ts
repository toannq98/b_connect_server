import { Injectable } from '@nestjs/common';
import { SocketService } from 'src/modules-system/socket/socket.service';

@Injectable()
export class NotificationService {
  constructor(private readonly socketService: SocketService) {}

  sendFriendRequest(toUserId: number) {
    this.socketService.emitToUser(toUserId, 'friend:request');
  }
}
