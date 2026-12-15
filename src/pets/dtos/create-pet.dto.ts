import {
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreatePetDto {
  @IsString()
  @MinLength(3)
  @MaxLength(50)
  name!: string;

  @IsIn(['dog', 'cat'])
  species!: 'dog' | 'cat';

  @IsOptional()
  @IsString()
  breed?: string;

  @IsIn(['M', 'F'])
  sex: 'M' | 'F';

  @IsOptional()
  @IsNumber()
  @Max(25)
  yearsOld?: number;

  @IsOptional()
  @IsIn(['S', 'M', 'L', 'XL'])
  size?: 'S' | 'M' | 'L' | 'XL';

  @IsString()
  @MinLength(3)
  @MaxLength(50)
  color!: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @IsNumber()
  @Max(10000)
  reward?: number;
}
