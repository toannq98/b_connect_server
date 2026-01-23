import { IsInt } from 'class-validator';

export class AcceptFriendRequestDto {
  @IsInt()
  senderId: number;
}
