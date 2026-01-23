import { Injectable } from '@nestjs/common';
import { Server } from 'socket.io';

@Injectable()
export class SocketService {
  private server: Server;

  setServer(server: Server) {
    this.server = server;
  }

  emitToUser(userId: number, event: string, payload?: any) {
    this.server.sockets.sockets.forEach((socket) => {
      if (socket.data.user?.id === userId) {
        socket.emit(event, payload);
      }
    });
  }
}
