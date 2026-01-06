import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthorizationService } from '../authorization.service';
import { SKIP_PERMISSION_KEY } from '../decorators/permission.decorator';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authorizationService: AuthorizationService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const skipPermission = this.reflector.getAllAndOverride<boolean>(
      SKIP_PERMISSION_KEY,
      [context.getHandler(), context.getClass()],
    );

    // API được đánh dấu skip
    if (skipPermission) return true;

    const req = context.switchToHttp().getRequest();

    const user = req.user;
    const method = req.method;
    const endpoint = req.baseUrl + req.route?.path;

    await this.authorizationService.checkPermission({
      user,
      method,
      endpoint,
    });

    return true;
  }
}
