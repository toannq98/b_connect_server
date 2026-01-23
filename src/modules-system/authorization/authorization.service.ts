import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { User } from 'src/modules-api/user/types';

@Injectable()
export class AuthorizationService {
  constructor(private readonly prismaService: PrismaService) {}

  async checkPermission(options: {
    user: User;
    method: string;
    endpoint: string;
  }) {
    const { user, method, endpoint } = options;

    if (!user) {
      throw new ForbiddenException(
        "User don't exits, plesase check decorator is missing?",
      );
    }

    if (user.role_id === 1) {
      return true;
    }

    const permission = await this.prismaService.role_permission.findFirst({
      where: {
        role_id: user.role_id,
        is_active: true,
        permissions: {
          method,
          endpoint,
        },
      },
    });

    if (!permission) {
      throw new ForbiddenException(
        'You do not have permission to access this resource.',
      );
    }

    return true;
  }
}
