// dto/reject-friend-request.dto.ts
import { IsInt } from 'class-validator';

export class RejectFriendRequestDto {
  @IsInt()
  senderId: number;
}
