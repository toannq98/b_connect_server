import { IsInt, IsOptional, IsString } from 'class-validator';

export class ListFriendQueryDto {
  @IsOptional()
  @IsInt()
  limit?: number = 10;

  @IsOptional()
  @IsString()
  cursor?: string; // base64 encode
}
