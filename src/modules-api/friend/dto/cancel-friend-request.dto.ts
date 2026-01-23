import { IsInt } from 'class-validator';

export class CancelFriendRequestDto {
  @IsInt()
  receiverId: number;
}
