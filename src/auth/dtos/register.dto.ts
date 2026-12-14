// import { UserMongooseSchema } from "../../users/schemas/user.schema.js";

import {
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

//this dto should follow UserMongooseSchema

export class RegisterDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(50)
  @Matches(/^[a-zA-Z0-9_.-]+$/, {
    message:
      'Username can only contain letters, numbers, periods, hyphens, and underscores.',
  })
  username!: string;

  @IsEmail()
  @MaxLength(50)
  email!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password!: string;

  @IsString()
  @Matches(/^\+[1-9]\d{1,14}$/, {
    message:
      'phoneNumber must follow international formatting, ex: +5511999999999',
  })
  phoneNumber!: string;

  @IsString()
  @MaxLength(50)
  city!: string;

  @Matches(/^\d{5}-?\d{3}$/, { message: 'zipCode must be valid' })
  zipCode!: string;

  @IsOptional()
  @IsIn(['pt', 'en'])
  language: string;
}
