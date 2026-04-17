import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Brand } from './brand.entity';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';

@Injectable()
export class BrandsService {
  constructor(
    @InjectRepository(Brand) private readonly repo: Repository<Brand>,
  ) {}

  findAll() {
    return this.repo.find({ order: { name: 'ASC' } });
  }

  async findOne(id: string) {
    const brand = await this.repo.findOne({ where: { id } });
    if (!brand) throw new NotFoundException(`Marca ${id} no encontrada`);
    return brand;
  }

  create(dto: CreateBrandDto) {
    return this.repo.save(this.repo.create(dto));
  }

  async update(id: string, dto: UpdateBrandDto) {
    await this.findOne(id);
    await this.repo.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: string) {
    const brand = await this.findOne(id);
    return this.repo.remove(brand);
  }
}
