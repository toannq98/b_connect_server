import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/modules-system/prisma/prisma.service';
import { FRIEND_CONFIG } from '../friend/constant/friend.config';
import { RelationshipStatus } from '../friend/types/relationship-status.type';
import { USER_PUBLIC_SELECT } from './constant/user-select';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UserService {
  constructor(private readonly prismaService: PrismaService) {}
  async getProfile(viewerId: number, username: string) {
    const profile = await this.prismaService.users.findUnique({
      where: { username },
      select: {
        ...USER_PUBLIC_SELECT,
        full_name: true,
        avatar: true,
        level: true,
      },
    });

    if (!profile) {
      throw new NotFoundException('Profile not found, please check username.');
    }

    // 1️⃣ Check đã là bạn chưa
    const friend = await this.prismaService.friends.findUnique({
      where: {
        user_id_friend_id: {
          user_id: viewerId,
          friend_id: profile.id,
        },
      },
    });

    if (friend) {
      const relationship_status: RelationshipStatus = 'FRIENDS';
      return {
        ...profile,
        relationship_status,
      };
    }

    // 2️⃣ Check friend request (2 chiều)
    const friendRequest = await this.prismaService.friend_requests.findFirst({
      where: {
        OR: [
          { sender_id: viewerId, receiver_id: profile.id },
          { sender_id: profile.id, receiver_id: viewerId },
        ],
      },
      orderBy: {
        updated_at: 'desc',
      },
    });
    

    let relationship_status: RelationshipStatus = 'NONE';

    if (friendRequest) {
      if (friendRequest.status === 'PENDING') {
        relationship_status =
          friendRequest.sender_id === viewerId ? 'SENT' : 'RECEIVED';
      }

      if (friendRequest.status === 'REJECTED') {
        const canRetry =
          friendRequest.rejected_at &&
          Date.now() - friendRequest.rejected_at.getTime() >
            FRIEND_CONFIG.REQUEST_COOLDOWN_TIME;

        relationship_status = canRetry ? 'NONE' : 'COOLDOWN';
      }
    }

    return {
      ...profile,
      relationship_status,
    };
  }

  async updateMyProfile(userId: number, updateProfileDto: UpdateProfileDto) {
    return this.prismaService.users.update({
      where: { id: userId },
      data: {
        first_name: updateProfileDto.firstName,
        last_name: updateProfileDto.lastName,
        avatar: updateProfileDto.avatar,
        gender:
          updateProfileDto.gender !== undefined
            ? Boolean(updateProfileDto.gender)
            : undefined,
        level: updateProfileDto.level,
        shoe_type: updateProfileDto.shoeType,
        racket_type: updateProfileDto.racketType,
        full_name:
          `${updateProfileDto.firstName} ${updateProfileDto.lastName}`.trim(),
      },
      select: {
        id: true,
        username: true,
        first_name: true,
        last_name: true,
        avatar: true,
        gender: true,
        level: true,
        updated_at: true,
      },
    });
  }
}
