import { Body, Controller, Get, Param, Patch, Put, Req } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import type { Request } from 'express';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { UserService } from './user.service';
import { ProfileUsernameParamDto } from './dto/profile-username-param.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { User } from './types';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}
  @Get('me')
  @ApiBearerAuth()
  @ResponseMessage('Get user info successfully')
  getMe(@Req() req: Request) {
    const user = req.user;
    return user;
  }

  @Get('profile/:username')
  getProfile(
    @Param() { username }: ProfileUsernameParamDto,
    @Req() req: Request,
  ) {
    const user = req.user as User;
    return this.userService.getProfile(user.id, username);
  }

  @Patch('me')
  updateMyProfile(@Req() req: Request, @Body() dto: UpdateProfileDto) {
    const user = req.user as User;
    return this.userService.updateMyProfile(user.id, dto);
  }
}
