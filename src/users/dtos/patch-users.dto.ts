import {
  IsString,
  MinLength,
  MaxLength,
  Matches,
  IsEmail,
  IsOptional,
  IsIn,
} from 'class-validator';

export class PatchUsersDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name!: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(50)
  email!: string;

  @IsOptional()
  @IsString()
  @Matches(/^\+[1-9]\d{1,14}$/, {
    message:
      'phoneNumber must follow international formatting, ex: +5511999999999',
  })
  phoneNumber!: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  city!: string;

  @IsOptional()
  @Matches(/^\d{5}-?\d{3}$/, { message: 'zipCode must be valid' })
  zipCode!: string;

  @IsOptional()
  @IsIn(['pt', 'en'])
  language: string;
}
