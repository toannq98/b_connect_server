import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class TokenDataDto {
  @ApiProperty({
    example:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjIsImlhdCI6MTc2NzMwNzI0MCwiZXhwIjoxNzY5ODk5MjQwfQ.aZ-Q5_oJQZ3qDuGQ-HS9YLLzf116sAHIxHolHydr-4I',
  })
  @IsNotEmpty()
  @IsString()
  accessToken: string;

  @ApiProperty({
    example:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjIsImlhdCI6MTc2NzMwNzI0MCwiZXhwIjoxNzY3MzkzNjQwfQ.F2XpgoH97wNJ1ykI3p28Yzshy076rUKH3OOcYmWWOVI',
  })
  @IsNotEmpty()
  @IsString()
  refreshToken: string;
}
