import { IsString, IsNotEmpty, IsOptional, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateBoxDto {
  @IsString()
  @IsNotEmpty()
  name: string;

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
