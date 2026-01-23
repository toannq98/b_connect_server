import {
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { SendFriendRequestDto } from './dto/send-friend-request.dto';
import type { Request } from 'express';
import { User } from '../user/types';
import { FriendService } from './friend.service';
import { AcceptFriendRequestDto } from './dto/accept-friend-request.dto';
import { RejectFriendRequestDto } from './dto/reject-friend-request.dto';
import { CancelFriendRequestDto } from './dto/cancel-friend-request.dto';
import { ListFriendQueryDto } from './dto/list-friend-query.dto';
import { Infinite } from 'src/common/decorators/infinite.decorator';
import { UnfriendDto } from './dto/unfriend.dto';

@Controller('friends')
export class FriendController {
  constructor(private readonly friendService: FriendService) {}
  @Post('request')
  async request(@Req() req: Request, @Body() dto: SendFriendRequestDto) {
    // console.log('dto', dto);

    const user = req.user as User;
    const userId = user.id;
    return this.friendService.request(userId, dto);
  }

  @Get('requests')
  @Infinite()
  getRequests(@Req() req: Request, @Query() query: ListFriendQueryDto) {
    const user = req.user as User;
    const userId = user.id;
    return this.friendService.getRequests(userId, query);
  }

  @Get('requests/count')
  async getRequestsCount(@Req() req: Request) {
    const user = req.user as User;
    const userId = user.id;
    return this.friendService.getRequestsCount(userId);
  }

  @Post('accept')
  async accept(@Req() req: Request, @Body() dto: AcceptFriendRequestDto) {
    const user = req.user as User;
    const userId = user.id;
    return this.friendService.accept(userId, dto);
  }

  @Post('reject')
  async reject(@Req() req: Request, @Body() dto: RejectFriendRequestDto) {
    const user = req.user as User;
    const userId = user.id;
    return this.friendService.reject(userId, dto);
  }

  @Get('')
  @Infinite()
  async list(@Req() req: Request, @Query() query: ListFriendQueryDto) {
    const user = req.user as User;
    const userId = user.id;
    return this.friendService.list(userId, query);
  }

  @Post('cancel')
  cancel(@Req() req: Request, @Body() dto: CancelFriendRequestDto) {
    const user = req.user as User;
    const userId = user.id;
    return this.friendService.cancel(userId, dto);
  }

  @Delete()
  unfriend(@Req() req: any, @Body() dto: UnfriendDto) {
    return this.friendService.unfriend(req.user.id, dto);
  }
}
