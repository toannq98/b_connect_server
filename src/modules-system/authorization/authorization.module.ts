import { Module } from '@nestjs/common';
// import { PermissionStrategy } from './strategies/permission.strategy';
import { PermissionGuard } from './guards/permissions.guard';
import { AuthorizationService } from './authorization.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [PermissionGuard, AuthorizationService],
})
export class AuthorizationModule {}
