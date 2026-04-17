import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThan, Repository } from 'typeorm';
import { Product } from './product.entity';
import { StockMovement } from './stock-movement.entity';
import { Brand } from '../brands/brand.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly repo: Repository<Product>,
    @InjectRepository(StockMovement)
    private readonly movRepo: Repository<StockMovement>,
    @InjectRepository(Brand)
    private readonly brandRepo: Repository<Brand>,
  ) {}

  findAll() {
    return this.repo.find({ order: { name: 'ASC' } });
  }

  async findOne(id: string) {
    const product = await this.repo.findOne({ where: { id } });
    if (!product) throw new NotFoundException(`Producto ${id} no encontrado`);
    return product;
  }

  async create(dto: CreateProductDto) {
    const product = this.repo.create({
      name:     dto.name,
      code:     dto.code,
      color:    dto.color,
      photo:    dto.photo,
      stock:    dto.stock ?? 0,
      minStock: dto.minStock ?? null,
      price:    dto.price ?? null,
    });
    if (dto.brandId) {
      product.brand = await this.brandRepo.findOne({ where: { id: dto.brandId } });
    }
    const saved = await this.repo.save(product);

    // Registrar stock inicial como movimiento 'in'
    if (saved.stock > 0) {
      await this.movRepo.save(
        this.movRepo.create({
          product:      saved,
          type:         'in',
          quantity:     saved.stock,
          unitPrice:    dto.price ?? null,
          remainingQty: saved.stock,
          notes:        'Stock inicial',
        }),
      );
    }

    return saved;
  }

  async update(id: string, dto: UpdateProductDto) {
    const product = await this.findOne(id);
    Object.assign(product, {
      name:     dto.name     ?? product.name,
      code:     dto.code     ?? product.code,
      color:    dto.color    ?? product.color,
      photo:    dto.photo    ?? product.photo,
      stock:    dto.stock    ?? product.stock,
      minStock: dto.minStock !== undefined ? dto.minStock : product.minStock,
      price:    dto.price    !== undefined ? dto.price    : product.price,
    });
    if (dto.brandId !== undefined) {
      product.brand = dto.brandId
        ? await this.brandRepo.findOne({ where: { id: dto.brandId } })
        : null;
    }
    return this.repo.save(product);
  }

  async remove(id: string) {
    const product = await this.findOne(id);
    return this.repo.remove(product);
  }

  // ── Movimientos ───────────────────────────────────────────────────────────

  getMovements(productId: string) {
    return this.movRepo.find({
      where: { product: { id: productId } },
      order: { createdAt: 'DESC' },
    });
  }

  async adjustStock(
    id: string,
    delta: number,
    unitPrice?: number,
    notes?: string,
  ): Promise<Product> {
    if (delta === 0) return this.findOne(id);
    if (delta > 0) return this.addStock(id, delta, unitPrice, notes);
    return this.removeStock(id, Math.abs(delta), notes);
  }

  private async addStock(
    id: string,
    quantity: number,
    unitPrice?: number,
    notes?: string,
  ): Promise<Product> {
    const product = await this.findOne(id);
    product.stock += quantity;
    const saved = await this.repo.save(product);

    const price = unitPrice ?? product.price ?? null;
    await this.movRepo.save(
      this.movRepo.create({
        product:      saved,
        type:         'in',
        quantity,
        unitPrice:    price,
        remainingQty: quantity,
        notes:        notes ?? null,
      }),
    );

    return saved;
  }

  private async removeStock(
    id: string,
    quantity: number,
    notes?: string,
  ): Promise<Product> {
    const product = await this.findOne(id);
    if (product.stock < quantity) {
      throw new BadRequestException('Stock insuficiente');
    }

    // FIFO: consumir lotes más antiguos primero
    const batches = await this.movRepo.find({
      where: { product: { id }, type: 'in', remainingQty: MoreThan(0) },
      order: { createdAt: 'ASC' },
    });

    let remaining = quantity;
    for (const batch of batches) {
      if (remaining <= 0) break;
      const consume = Math.min(batch.remainingQty, remaining);
      batch.remainingQty -= consume;
      remaining -= consume;
      await this.movRepo.save(batch);
    }

    await this.movRepo.save(
      this.movRepo.create({
        product,
        type:         'out',
        quantity,
        unitPrice:    null,
        remainingQty: 0,
        notes:        notes ?? null,
      }),
    );

    product.stock -= quantity;
    return this.repo.save(product);
  }
}
