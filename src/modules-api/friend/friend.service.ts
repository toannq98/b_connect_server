import { Injectable } from '@nestjs/common';
import { AppException } from 'src/common/exceptions/app.exception';
import { cursorPaginate } from 'src/common/helpers/pagination/cursor-pagination.helper';
import { PrismaService } from 'src/modules-system/prisma/prisma.service';
import { USER_PUBLIC_SELECT } from '../user/constant/user-select';
import { FRIEND_ERROR_CODE } from './constant/error-code.constant';
import { FRIEND_CONFIG } from './constant/friend.config';
import { FriendRequestStatus } from './constant/request-status.constant';
import { AcceptFriendRequestDto } from './dto/accept-friend-request.dto';
import { CancelFriendRequestDto } from './dto/cancel-friend-request.dto';
import { ListFriendQueryDto } from './dto/list-friend-query.dto';
import { RejectFriendRequestDto } from './dto/reject-friend-request.dto';
import { SendFriendRequestDto } from './dto/send-friend-request.dto';
import { UnfriendDto } from './dto/unfriend.dto';
import { NotificationService } from '../notification/notification.service';
import { NotificationType } from '../notification/enums/notification-type.enum';
import { NotificationEntityType } from '../notification/enums/notification-entity-type.enum';

@Injectable()
export class FriendService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly notificationService: NotificationService,
  ) {}

  async request(senderId: number, dto: SendFriendRequestDto) {
    const { receiverId } = dto;

    // 1️⃣ Không được tự kết bạn
    if (senderId === receiverId) {
      throw new AppException({
        statusCode: 400,
        errorCode: FRIEND_ERROR_CODE.SELF_REQUEST,
        message: 'You cannot send a friend request to yourself',
      });
    }

    // 2️⃣ Đã là bạn
    const existedFriend = await this.prismaService.friends.findUnique({
      where: {
        user_id_friend_id: {
          user_id: senderId,
          friend_id: receiverId,
        },
      },
    });

    if (existedFriend) {
      throw new AppException({
        statusCode: 409,
        errorCode: FRIEND_ERROR_CODE.ALREADY_FRIEND,
        message: 'You are already friends',
      });
    }

    // 3️⃣ Lấy request gần nhất (2 chiều)
    const lastRequest = await this.prismaService.friend_requests.findFirst({
      where: {
        OR: [
          { sender_id: senderId, receiver_id: receiverId },
          { sender_id: receiverId, receiver_id: senderId },
        ],
      },
      orderBy: { updated_at: 'desc' },
    });

    // 4️⃣ Nếu pending → chặn
    if (lastRequest && lastRequest.status === 'pending') {
      throw new AppException({
        statusCode: 409,
        errorCode: FRIEND_ERROR_CODE.FRIEND_REQUEST_EXISTS,
        message: 'Friend request already exists',
      });
    }

    // 5️⃣ Nếu rejected → check cooldown
    if (lastRequest && lastRequest.status === 'rejected') {
      if (!lastRequest.rejected_at) {
        throw new AppException({
          statusCode: 500,
          errorCode: FRIEND_ERROR_CODE.INVALID_REQUEST_STATE,
          message: 'Rejected request missing rejected_at',
        });
      }

      const canRetry =
        Date.now() - lastRequest.rejected_at.getTime() >
        FRIEND_CONFIG.REQUEST_COOLDOWN_TIME;

      if (!canRetry) {
        throw new AppException({
          statusCode: 429,
          errorCode: FRIEND_ERROR_CODE.FRIEND_REQUEST_COOLDOWN,
          message: 'You can send a new request later',
        });
      }
    }

    // 6️⃣ ♻️ REUSE RECORD nếu tồn tại
    if (lastRequest) {
      const updatedRequest = await this.prismaService.friend_requests.update({
        where: { id: lastRequest.id },
        data: {
          sender_id: senderId,
          receiver_id: receiverId,
          status: FriendRequestStatus.PENDING,
          rejected_at: null,
          accepted_at: null,
          requested_at: new Date(),
        },
      });

      await this.notificationService.create({
        userId: receiverId,
        actorId: senderId,
        type: NotificationType.FRIEND_REQUEST,
        title: 'Friend request',
        content: 'You have a new friend request',
        entityType: NotificationEntityType.FRIEND_REQUEST,
        entityId: updatedRequest.id,
      });

      return {
        message: 'Friend request sent successfully',
      };
    }

    // 7️⃣ 🆕 CREATE nếu chưa từng có
    const request = await this.prismaService.friend_requests.create({
      data: {
        sender_id: senderId,
        receiver_id: receiverId,
        status: FriendRequestStatus.PENDING,
        requested_at: new Date(),
      },
    });

    await this.notificationService.create({
      userId: receiverId,
      actorId: senderId,
      type: NotificationType.FRIEND_REQUEST,
      title: 'Friend request',
      content: 'You have a new friend request',
      entityType: NotificationEntityType.FRIEND_REQUEST,
      entityId: request.id,
    });

    return {
      message: 'Friend request sent successfully',
    };
  }

  async accept(receiverId: number, dto: AcceptFriendRequestDto) {
    const { senderId } = dto;

    const request = await this.prismaService.friend_requests.findFirst({
      where: {
        sender_id: senderId,
        receiver_id: receiverId,
        status: FriendRequestStatus.PENDING,
      },
    });

    if (!request) {
      throw new AppException({
        statusCode: 404,
        errorCode: FRIEND_ERROR_CODE.REQUEST_NOT_FOUND,
        message: 'Friend request not found',
      });
    }

    const [, , receiverFriend] = await this.prismaService.$transaction([
      // update request
      this.prismaService.friend_requests.update({
        where: { id: request.id },
        data: {
          status: FriendRequestStatus.ACCEPTED,
          accepted_at: new Date(),
        },
      }),

      // insert sender -> receiver
      this.prismaService.friends.create({
        data: {
          user_id: senderId,
          friend_id: receiverId,
        },
      }),

      // insert receiver -> sender
      this.prismaService.friends.create({
        data: {
          user_id: receiverId,
          friend_id: senderId,
        },
        include: {
          users_friends_friend_idTousers: {
            select: USER_PUBLIC_SELECT,
          },
        },
      }),
    ]);

    await this.notificationService.markHandled({
      userId: receiverId,
      entityType: NotificationEntityType.FRIEND_REQUEST,
      entityId: request.id,
    });

    await this.notificationService.create({
      userId: senderId,
      actorId: receiverId,
      type: NotificationType.FRIEND_ACCEPTED,
      title: 'Friend request accepted',
      content: 'Đã chấp nhận lời mời kết bạn',
      entityType: NotificationEntityType.FRIEND_REQUEST,
      entityId: request.id,
    });

    return {
      data: receiverFriend.users_friends_friend_idTousers,
    };
  }

  async cancel(senderId: number, dto: CancelFriendRequestDto) {
    const { receiverId } = dto;

    const request = await this.prismaService.friend_requests.findFirst({
      where: {
        sender_id: senderId,
        receiver_id: receiverId,
        status: FriendRequestStatus.PENDING,
      },
    });

    if (!request) {
      throw new AppException({
        statusCode: 404,
        errorCode: FRIEND_ERROR_CODE.REQUEST_NOT_FOUND,
        message: 'Friend request not found or cannot be cancelled',
      });
    }

    await this.prismaService.$transaction([
      // update request
      this.prismaService.friend_requests.update({
        where: { id: request.id },
        data: { status: FriendRequestStatus.CANCELED },
      }),

      // ✅ xoá notification friend request đã gửi cho receiver
      this.prismaService.notifications.deleteMany({
        where: {
          user_id: receiverId,
          entity_type: NotificationEntityType.FRIEND_REQUEST,
          entity_id: request.id,
        },
      }),
    ]);

    return {
      message: 'Friend request cancelled successfully',
    };
  }

  async reject(receiverId: number, dto: RejectFriendRequestDto) {
    const { senderId } = dto;

    const request = await this.prismaService.friend_requests.findFirst({
      where: {
        sender_id: senderId,
        receiver_id: receiverId,
        status: FriendRequestStatus.PENDING,
      },
    });

    if (!request) {
      throw new AppException({
        statusCode: 404,
        errorCode: FRIEND_ERROR_CODE.REQUEST_NOT_FOUND,
        message: 'Friend request not found',
      });
    }

    const updatedRequest = await this.prismaService.friend_requests.update({
      where: { id: request.id },
      data: { status: FriendRequestStatus.REJECTED, rejected_at: new Date() },
    });

    await this.notificationService.markHandled({
      userId: receiverId,
      entityType: NotificationEntityType.FRIEND_REQUEST,
      entityId: updatedRequest.id,
    });

    // await this.notificationService.create({
    //   userId: senderId,
    //   actorId: receiverId,
    //   type: NotificationType.FRIEND_REJECTED,
    //   title: 'Friend request rejected',
    //   content: 'Your friend request has been rejected',
    //   entityType: NotificationEntityType.FRIEND_REQUEST,
    //   entityId: updatedRequest.id,
    // });

    return {
      message: 'Friend request rejected',
    };
  }

  async list(userId: number, query: ListFriendQueryDto) {
    const friend = await cursorPaginate({
      model: this.prismaService.friends,
      where: {
        user_id: userId,
      },
      orderBy: [{ created_at: 'desc' }, { friend_id: 'desc' }],
      limit: query.limit,
      cursor: query.cursor,
      include: {
        users_friends_friend_idTousers: {
          select: USER_PUBLIC_SELECT,
        },
      },
    });

    return {
      data: friend.data.map((r) => r.users_friends_friend_idTousers),
      nextCursor: friend.nextCursor,
      hasMore: friend.hasMore,
    };
  }

  // friend.service.ts
  async getRequests(userId: number, query: ListFriendQueryDto) {
    // console.log('query', query);

    const result = await cursorPaginate({
      model: this.prismaService.friend_requests,
      where: {
        status: FriendRequestStatus.PENDING,
        receiver_id: userId,
      },
      orderBy: [{ created_at: 'desc' }, { id: 'desc' }],
      limit: query.limit,
      cursor: query.cursor,
      include: {
        users_friend_requests_sender_idTousers: {
          select: USER_PUBLIC_SELECT,
        },
        users_friend_requests_receiver_idTousers: {
          select: USER_PUBLIC_SELECT,
        },
      },
    });

    const data = result.data.map((r) => {
      const isIncoming = r.receiver_id === userId;

      return {
        request_id: r.id,
        status: r.status,
        type: isIncoming ? 'incoming' : 'outgoing',
        user: isIncoming
          ? r.users_friend_requests_sender_idTousers
          : r.users_friend_requests_receiver_idTousers,
        created_at: r.created_at,
      };
    });

    return {
      data,
      nextCursor: result.nextCursor,
      hasMore: result.hasMore,
    };
  }

  async getRequestsCount(userId: number) {
    const requestCount = await this.prismaService.friend_requests.count({
      where: {
        status: FriendRequestStatus.PENDING,
        receiver_id: userId,
      },
    });
    return {
      count: requestCount,
    };
  }

  async unfriend(userId: number, dto: UnfriendDto) {
    const { friendId } = dto;

    if (userId === friendId) {
      throw new AppException({
        statusCode: 400,
        errorCode: FRIEND_ERROR_CODE.SELF_UNFRIEND,
        message: 'You cannot unfriend yourself',
      });
    }

    const existedFriend = await this.prismaService.friends.findUnique({
      where: {
        user_id_friend_id: {
          user_id: userId,
          friend_id: friendId,
        },
      },
    });

    if (!existedFriend) {
      throw new AppException({
        statusCode: 404,
        errorCode: FRIEND_ERROR_CODE.NOT_FRIEND,
        message: 'You are not friends',
      });
    }

    await this.prismaService.$transaction([
      this.prismaService.friends.delete({
        where: {
          user_id_friend_id: {
            user_id: userId,
            friend_id: friendId,
          },
        },
      }),
      this.prismaService.friends.delete({
        where: {
          user_id_friend_id: {
            user_id: friendId,
            friend_id: userId,
          },
        },
      }),
    ]);

    // const friendUser = await this.prismaService.users.findUnique({
    //   where: { id: friendId },
    //   select: USER_PUBLIC_SELECT,
    // });

    // if (!friendUser) {
    //   throw new AppException({
    //     statusCode: 404,
    //     errorCode: FRIEND_ERROR_CODE.USER_NOT_FOUND,
    //     message: 'User not found',
    //   });
    // }

    // return {
    //   data: {
    //     ...friendUser,
    //     // relationship_status: 'NONE',
    //   },
    // };
    return {
      message: 'Unfriend successfully',
    };
  }
}
