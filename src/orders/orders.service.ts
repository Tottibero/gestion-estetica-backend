import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderStatus } from './order.entity';
import { OrderItem } from './order-item.entity';
import { Product } from '../products/product.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { CreateOrderItemDto } from './dto/create-order-item.dto';
import { UpdateOrderItemDto } from './dto/update-order-item.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order) private readonly orderRepo: Repository<Order>,
    @InjectRepository(OrderItem) private readonly itemRepo: Repository<OrderItem>,
    @InjectRepository(Product) private readonly productRepo: Repository<Product>,
  ) {}

  findAll() {
    return this.orderRepo.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string) {
    const order = await this.orderRepo.findOne({ where: { id } });
    if (!order) throw new NotFoundException(`Pedido ${id} no encontrado`);
    return order;
  }

  create(dto: CreateOrderDto) {
    const order = this.orderRepo.create({
      reference: dto.reference,
      supplier:  dto.supplier,
      status:    dto.status ?? OrderStatus.DRAFT,
      items:     [],
    });
    return this.orderRepo.save(order);
  }

  async update(id: string, dto: UpdateOrderDto) {
    const order = await this.findOne(id);
    Object.assign(order, dto);
    return this.orderRepo.save(order);
  }

  async remove(id: string) {
    const order = await this.findOne(id);
    return this.orderRepo.remove(order);
  }

  async receive(id: string) {
    const order = await this.findOne(id);
    if (order.status === OrderStatus.RECEIVED) {
      throw new BadRequestException('El pedido ya fue recibido');
    }
    for (const item of order.items) {
      await this.productRepo.increment({ id: item.product.id }, 'stock', item.quantity);
    }
    order.status     = OrderStatus.RECEIVED;
    order.receivedAt = new Date();
    return this.orderRepo.save(order);
  }

  async addToDraft(dto: CreateOrderItemDto) {
    let order = await this.orderRepo.findOne({
      where: { status: OrderStatus.DRAFT },
      order: { createdAt: 'ASC' },
    });
    if (!order) {
      order = await this.orderRepo.save(
        this.orderRepo.create({ status: OrderStatus.DRAFT, items: [] }),
      );
    }
    return this.addItem(order.id, dto);
  }

  async addItem(orderId: string, dto: CreateOrderItemDto) {
    const order   = await this.findOne(orderId);
    const product = await this.productRepo.findOne({ where: { id: dto.productId } });
    if (!product) throw new NotFoundException(`Producto ${dto.productId} no encontrado`);

    const item = this.itemRepo.create({
      order,
      product,
      quantity: dto.quantity ?? 1,
      notes:    dto.notes,
    });
    await this.itemRepo.save(item);
    return this.findOne(orderId);
  }

  async updateItem(orderId: string, itemId: string, dto: UpdateOrderItemDto) {
    await this.findOne(orderId);
    const item = await this.itemRepo.findOne({ where: { id: itemId } });
    if (!item) throw new NotFoundException(`Item ${itemId} no encontrado`);
    Object.assign(item, dto);
    await this.itemRepo.save(item);
    return this.findOne(orderId);
  }

  async removeItem(orderId: string, itemId: string) {
    await this.findOne(orderId);
    await this.itemRepo.delete({ id: itemId });
    return this.findOne(orderId);
  }
}
