import { IsString, IsOptional, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateBoxDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  gridRows?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  gridCols?: number;

  @IsOptional()
  @IsString()
  color?: string;
}
