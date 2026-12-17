import { IsDateString, IsOptional, IsString, MaxLength } from 'class-validator';

export class MarkLostDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  lastSeenLocation?: string;

  @IsOptional()
  @IsDateString()
  lastSeenAt?: string;
}
