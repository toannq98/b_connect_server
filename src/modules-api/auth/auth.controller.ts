import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { Public } from 'src/common/decorators/public.decorator';
import { GoogleAuthGuard } from 'src/modules-api/auth/guards/google-auth.guard';
import { SkipPermission } from 'src/modules-system/authorization/decorators/permission.decorator';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { TokenDataDto } from './dto/token-data.dto';
import { GoogleProfile } from './types/google-profile.type';
import { ChangePasswordDto } from './dto/change-password.dto';
import { User } from '../user/types';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  @Public()
  @SkipPermission()
  @Post('register')
  register(@Body() registerDto: RegisterDto) {
    const result = this.authService.register(registerDto);
    return result;
  }
  @Public()
  @SkipPermission()
  @Post('login')
  login(@Body() loginDto: LoginDto) {
    const result = this.authService.login(loginDto);
    return result;
  }

  // @Public()
  // @SkipPermission()
  @Post('change-password')
  async changePassword(@Req() req: Request, @Body() dto: ChangePasswordDto) {
    const user = req.user as User;
    const userId = user.id;

    const result = await this.authService.changePassword(userId, dto);

    return result;
  }

  @SkipPermission()
  @UseGuards(GoogleAuthGuard)
  @Public()
  @Get('google')
  async googleAuth() {
    // không cần code gì ở đây
  }

  @SkipPermission()
  @UseGuards(GoogleAuthGuard)
  @Public()
  @Get('google/callback')
  async googleCallback(@Req() req: Request, @Res() res: Response) {
    // console.log('ressssss', res);

    const user = req.user as GoogleProfile; // thông tin từ Google
    if (!user) {
      return res.redirect('/login'); // 👈 đây thay failureRedirect
    }
    // console.log('user', user);
    const result = await this.authService.validateGoogleUser(user);
    res.redirect(result);
  }

  @Public()
  @SkipPermission()
  @Post('refresh-token')
  refreshToken(@Body() tokenData: TokenDataDto) {
    const result = this.authService.refreshToken(tokenData);
    return result;
  }
}
