import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ResponseInterceptor } from './common/interceptor/response.interceptor';
import { AuthModule } from './modules-api/auth/auth.module';
import { FriendModule } from './modules-api/friend/friend.module';
import { NotificationModule } from './modules-api/notification/notification.module';
import { UploadModule } from './modules-api/upload/upload.module';
import { UserModule } from './modules-api/user/user.module';
import { AuthorizationModule } from './modules-system/authorization/authorization.module';
import { PrismaModule } from './modules-system/prisma/prisma.module';
import { TokenModule } from './modules-system/token/token.module';
// import { GoogleStrategy } from './modules-api/auth/strategies/google.strategy';

@Module({
  imports: [
    ConfigModule.forRoot(),
    AuthModule,
    PrismaModule,
    TokenModule,
    AuthorizationModule,
    UserModule,
    UploadModule,
    FriendModule,
    NotificationModule,
  ],
  controllers: [AppController],
  providers: [AppService, ResponseInterceptor],
})
export class AppModule {}
