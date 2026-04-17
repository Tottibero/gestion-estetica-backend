import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Brand } from '../brands/brand.entity';
import { Cell } from '../boxes/cell.entity';
import { OrderItem } from '../orders/order-item.entity';
import { StockMovement } from './stock-movement.entity';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  code: string;

  @Column({ nullable: true })
  color: string;

  @Column({ type: 'text', nullable: true })
  photo: string;

  @Column({ default: 0 })
  stock: number;

  @Column({ nullable: true, default: null })
  minStock: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true, default: null })
  price: number | null;

  @ManyToOne(() => Brand, (brand) => brand.products, {
    nullable: true,
    onDelete: 'SET NULL',
    eager: true,
  })
  brand: Brand;

  @OneToMany(() => Cell, (cell) => cell.product)
  cells: Cell[];

  @OneToMany(() => OrderItem, (item) => item.product)
  orderItems: OrderItem[];

  @OneToMany(() => StockMovement, (m) => m.product)
  movements: StockMovement[];
}
