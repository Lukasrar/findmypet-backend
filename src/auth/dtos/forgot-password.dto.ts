import {
  IsEmail,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class ForgotPasswordDto {
  @IsString()
  username!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @Matches(/^\d{5}-?\d{3}$/, { message: 'zipCode must be valid' })
  zipCode!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password!: string;
}
