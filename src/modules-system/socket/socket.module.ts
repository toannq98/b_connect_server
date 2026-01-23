import { Module } from '@nestjs/common';
import { TokenModule } from '../token/token.module';
import { SocketService } from './socket.service';

@Module({
  imports: [TokenModule],
  providers: [SocketService],
  exports: [SocketService],
})
export class SocketModule {}
