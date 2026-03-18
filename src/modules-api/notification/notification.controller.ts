import { Controller, Get, Post, Body, Query, Param, Req } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { ListNotificationDto } from './dto/list-notification.dto';
import type { Request } from 'express';
import { User } from '../user/types';
import { Infinite } from 'src/common/decorators/infinite.decorator';

@Controller('notifications')
export class NotificationController {
  constructor(private readonly service: NotificationService) {}

  @Get()
  @Infinite()
  list(@Req() req: Request, @Query() query: ListNotificationDto) {
    const user = req.user as User;
    const userId = user.id;
    return this.service.list(userId, query);
  }

  @Get('unread-count')
  async unreadCount(@Req() req: Request) {
    const user = req.user as User;
    const userId = user.id;
    const count = await this.service.getUnreadCount(userId);
    return { count };
  }

  @Post(':id/read')
  markRead(@Req() req: Request, @Param('id') id: number) {
    const user = req.user as User;
    const userId = user.id;
    return this.service.markRead(userId, id);
  }

  @Post('read-all')
  markAllRead(@Req() req: Request) {
    const user = req.user as User;
    const userId = user.id;
    return this.service.markAllRead(userId);
  }
}
