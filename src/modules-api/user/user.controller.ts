import { Controller, Get, Req } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import type { Request } from 'express';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';

@Controller('user')
export class UserController {
  @Get('me')
  @ApiBearerAuth()
  @ResponseMessage('Get user info successfully')
  getMe(@Req() req: Request) {
    const user = req.user;
    return user;
  }
}
