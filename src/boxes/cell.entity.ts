import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Box } from './box.entity';
import { Product } from '../products/product.entity';

@Entity('cells')
@Unique(['box', 'row', 'col'])
export class Cell {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  row: number;

  @Column()
  col: number;

  @Column({ default: 1 })
  count: number;

  @ManyToOne(() => Box, (box) => box.cells, { onDelete: 'CASCADE' })
  box: Box;

  @ManyToOne(() => Product, (product) => product.cells, {
    nullable: true,
    onDelete: 'SET NULL',
    eager: true,
  })
  product: Product;
}
