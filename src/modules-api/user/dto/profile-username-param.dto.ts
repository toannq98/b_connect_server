import { IsString, Length, Matches } from 'class-validator';

export class ProfileUsernameParamDto {
  @IsString()
  @Length(1, 25, {
    message: 'Username must be between 1 and 25 characters long',
  })
  @Matches(/^[a-zA-Z0-9_]+$/, {
    message: 'Username can only contain letters, numbers, and underscores',
  })
  username: string;
}
