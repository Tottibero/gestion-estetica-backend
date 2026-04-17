import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Cell } from './cell.entity';

@Entity('boxes')
export class Box {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ default: 8 })
  gridRows: number;

  @Column({ default: 8 })
  gridCols: number;

  @Column({ nullable: true })
  color: string;

  @OneToMany(() => Cell, (cell) => cell.box, {
    cascade: true,
    eager: true,
  })
  cells: Cell[];
}
