import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Product } from './models/product.model';
import { Stock } from './models/stock.model';
import { InventoryService } from './inventory.service';
import { InventoryController } from './inventory.controller';

@Module({
  imports: [SequelizeModule.forFeature([Product, Stock])],
  controllers: [InventoryController],
  providers: [InventoryService],
  exports: [InventoryService, SequelizeModule],
})
export class InventoryModule {}
