import { IsOptional, IsString } from 'class-validator';

export class LoginDto {
  @IsString()
  username: string;

  @IsOptional()
  @IsString()
  password?: string;

  @IsOptional()
  @IsString()
  pin?: string;
}

export class UnlockDto {
  @IsString()
  pin: string;

  @IsString()
  userId: string;
}

export class AuthorizeManagerDto {
  @IsString()
  pin: string;
}
