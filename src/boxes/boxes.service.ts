import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Box } from './box.entity';
import { Cell } from './cell.entity';
import { Product } from '../products/product.entity';
import { CreateBoxDto } from './dto/create-box.dto';
import { UpdateBoxDto } from './dto/update-box.dto';
import { SetCellDto } from './dto/set-cell.dto';

@Injectable()
export class BoxesService {
  constructor(
    @InjectRepository(Box) private readonly boxRepo: Repository<Box>,
    @InjectRepository(Cell) private readonly cellRepo: Repository<Cell>,
    @InjectRepository(Product) private readonly productRepo: Repository<Product>,
  ) {}

  findAll() {
    return this.boxRepo.find({ order: { name: 'ASC' } });
  }

  async findOne(id: string) {
    const box = await this.boxRepo.findOne({ where: { id } });
    if (!box) throw new NotFoundException(`Caja ${id} no encontrada`);
    return box;
  }

  create(dto: CreateBoxDto) {
    const box = this.boxRepo.create({
      name:     dto.name,
      gridRows: dto.gridRows ?? 8,
      gridCols: dto.gridCols ?? 8,
      color:    dto.color,
      cells:    [],
    });
    return this.boxRepo.save(box);
  }

  async update(id: string, dto: UpdateBoxDto) {
    const box = await this.findOne(id);
    Object.assign(box, dto);
    return this.boxRepo.save(box);
  }

  async remove(id: string) {
    const box = await this.findOne(id);
    return this.boxRepo.remove(box);
  }

  async setCell(boxId: string, row: number, col: number, dto: SetCellDto) {
    await this.findOne(boxId);

    let cell = await this.cellRepo.findOne({
      where: { box: { id: boxId }, row, col },
    });

    if (!cell) {
      cell = this.cellRepo.create({ row, col, box: { id: boxId } as Box });
    }

    cell.count   = dto.count ?? 1;
    cell.product = dto.productId
      ? await this.productRepo.findOne({ where: { id: dto.productId } })
      : null;

    await this.cellRepo.save(cell);
    return this.findOne(boxId);
  }

  async clearCell(boxId: string, row: number, col: number) {
    await this.findOne(boxId);
    await this.cellRepo.delete({ box: { id: boxId }, row, col });
    return this.findOne(boxId);
  }
}
