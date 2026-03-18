import { IsOptional, IsNumber } from 'class-validator';

export class ListNotificationDto {
  @IsOptional()
  @IsNumber()
  limit?: number;

  @IsOptional()
  cursor?: string;
}
