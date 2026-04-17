import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Product } from './product.entity';

export type MovementType = 'in' | 'out';

@Entity('stock_movements')
export class StockMovement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Product, (p) => p.movements, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  product: Product;

  @Column({ type: 'varchar' })
  type: MovementType;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  unitPrice: number | null;

  // FIFO: cuántas unidades de este lote 'in' quedan disponibles
  // Para movimientos 'out' siempre es 0
  @Column({ type: 'int', default: 0 })
  remainingQty: number;

  @Column({ nullable: true })
  notes: string | null;

  @CreateDateColumn()
  createdAt: Date;
}
