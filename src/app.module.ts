import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BrandsModule } from './brands/brands.module';
import { ProductsModule } from './products/products.module';
import { BoxesModule } from './boxes/boxes.module';
import { OrdersModule } from './orders/orders.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const url = config.get<string>('DATABASE_URL');
        if (url) {
          return {
            type: 'postgres',
            url,
            autoLoadEntities: true,
            synchronize: true,
            ssl: { rejectUnauthorized: false },
          };
        }
        return {
          type: 'postgres',
          host:     config.get('DB_HOST',     'localhost'),
          port:     config.get<number>('DB_PORT', 5432),
          username: config.get('DB_USER',     'postgres'),
          password: config.get('DB_PASSWORD', 'postgres'),
          database: config.get('DB_NAME',     'gestion_estetica'),
          autoLoadEntities: true,
          synchronize: true,
        };
      },
    }),
    BrandsModule,
    ProductsModule,
    BoxesModule,
    OrdersModule,
  ],
})
export class AppModule {}
