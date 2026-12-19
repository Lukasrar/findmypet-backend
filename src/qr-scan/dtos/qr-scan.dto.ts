import { IsNumber, IsOptional } from 'class-validator';

export class QrScanDto {
  @IsNumber()
  @IsOptional()
  longitude?: number;

  @IsNumber()
  @IsOptional()
  latitude?: number;
}
