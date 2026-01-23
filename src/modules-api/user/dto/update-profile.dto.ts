import {
  IsString,
  IsNotEmpty,
  IsInt,
  IsIn,
  IsOptional,
  Min,
  Max,
} from 'class-validator';

export class UpdateProfileDto {
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;

  @IsString()
  @IsOptional()
  avatar: string;

  @IsInt()
  @IsIn([0, 1], { message: 'gender must be 0 (female) or 1 (male)' })
  @IsOptional()
  gender: number;

  @IsInt()
  @IsOptional()
  @Min(0)
  @Max(13)
  level?: number;

  @IsString()
  @IsOptional()
  shoeType: string;

  @IsString()
  @IsOptional()
  racketType: string;
}
