import { Injectable } from '@nestjs/common';
import { cursorPaginate } from 'src/common/helpers/pagination/cursor-pagination.helper';
import { PrismaService } from 'src/modules-system/prisma/prisma.service';
import { ListNotificationDto } from './dto/list-notification.dto';
import { NotificationGateway } from './notification.gateway';
import { NotificationPayload } from './types/notification.types';

@Injectable()
export class NotificationService {
  constructor(
    private readonly gateway: NotificationGateway,
    private readonly prismaService: PrismaService,
  ) {}

  async create(payload: NotificationPayload) {
    const noti = await this.prismaService.notifications.create({
      data: {
        user_id: payload.userId,
        actor_id: payload.actorId,
        type: payload.type,
        title: payload.title,
        content: payload.content,
        entity_type: payload.entityType,
        entity_id: payload.entityId,
      },
    });

    this.gateway.emitNewNotification(payload.userId, {
      id: noti.id,
      type: noti.type,
      actorId: payload.actorId as number,
      entityType: payload.entityType,
      entityId: payload.entityId,
      createdAt: noti.created_at.toISOString(),
    });

    return noti;
  }

  async deleteNotification(userId: number, notificationId: number) {
    // đảm bảo chỉ user sở hữu noti mới xoá được
    await this.prismaService.notifications.deleteMany({
      where: {
        id: notificationId,
        user_id: userId,
      },
    });

    return { success: true };
  }

  async deleteAllNotifications(userId: number) {
    await this.prismaService.notifications.deleteMany({
      where: {
        user_id: userId,
      },
    });

    return { success: true };
  }

  async deleteByEntity(params: {
    userId: number;
    entityType: string;
    entityId: number;
  }) {
    await this.prismaService.notifications.deleteMany({
      where: {
        user_id: params.userId,
        entity_type: params.entityType,
        entity_id: params.entityId,
      },
    });

    return { success: true };
  }

  /* ---------- QUERY ---------- */

  async list(userId: number, query: ListNotificationDto) {
    const result = await cursorPaginate({
      model: this.prismaService.notifications,
      where: { user_id: userId },
      orderBy: [{ created_at: 'desc' }, { id: 'desc' }],
      limit: query.limit,
      cursor: query.cursor,
      include: {
        users_notifications_actor_idTousers: {
          select: {
            id: true,
            full_name: true,
            avatar: true,
            username: true,
          },
        },
      },
    });

    return {
      data: result.data.map((n) => {
        const hasAction =
          !!n.entity_type && !!n.entity_id && n.handled_at === null;

        return {
          id: n.id,
          type: n.type,
          title: n.title,
          content: n.content,
          is_read: n.is_read,
          created_at: n.created_at,

          actor: n.users_notifications_actor_idTousers,

          // ⭐ QUAN TRỌNG
          entity_type: n.entity_type,
          entity_id: n.entity_id,
          hasAction,
        };
      }),
      nextCursor: result.nextCursor,
      hasMore: result.hasMore,
    };
  }

  async getUnreadCount(userId: number) {
    return this.prismaService.notifications.count({
      where: {
        user_id: userId,
        is_read: false,
      },
    });
  }

  /* ---------- READ ---------- */

  async markHandled(params: {
    userId: number;
    entityType: string;
    entityId: number;
  }) {
    const result = await this.prismaService.notifications.updateMany({
      where: {
        user_id: params.userId,
        entity_type: params.entityType,
        entity_id: params.entityId,
      },
      data: {
        is_read: true,
        handled_at: new Date(),
      },
    });

    this.gateway.emitNewNotification(params.userId);
  }

  async markRead(userId: number, notificationId: number) {
    await this.prismaService.notifications.updateMany({
      where: {
        id: notificationId,
        user_id: userId,
      },
      data: { is_read: true },
    });
  }

  async markAllRead(userId: number) {
    await this.prismaService.notifications.updateMany({
      where: {
        user_id: userId,
        is_read: false,
      },
      data: { is_read: true },
    });
  }
}
