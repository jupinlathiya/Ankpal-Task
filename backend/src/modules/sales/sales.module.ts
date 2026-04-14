import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { SalesController } from './sales.controller';
import { SalesService } from './sales.service';
import { Sale } from './models/sale.model';
import { SaleItem } from './models/sale-item.model';
import { Product } from '../inventory/models/product.model';
import { Stock } from '../inventory/models/stock.model';

@Module({
    imports: [
        SequelizeModule.forFeature([Sale, SaleItem, Product, Stock]),
    ],
    controllers: [SalesController],
    providers: [SalesService],
    exports: [SalesService],
})
export class SalesModule { }
