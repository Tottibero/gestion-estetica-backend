import { IsString, IsOptional, IsEnum } from 'class-validator';
import { OrderStatus } from '../order.entity';

export class CreateOrderDto {
  @IsOptional()
  @IsString()
  reference?: string;

  @IsOptional()
  @IsString()
  supplier?: string;

  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;
}
