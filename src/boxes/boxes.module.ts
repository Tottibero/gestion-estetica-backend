import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Box } from './box.entity';
import { Cell } from './cell.entity';
import { Product } from '../products/product.entity';
import { BoxesService } from './boxes.service';
import { BoxesController } from './boxes.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Box, Cell, Product])],
  providers: [BoxesService],
  controllers: [BoxesController],
})
export class BoxesModule {}
