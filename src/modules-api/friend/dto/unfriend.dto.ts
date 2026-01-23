// dto/unfriend.dto.ts
import { IsInt } from 'class-validator';

export class UnfriendDto {
  @IsInt()
  friendId: number;
}
