import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { PurchasesController } from './purchases.controller';
import { PurchasesService } from './purchases.service';
import { Purchase } from './models/purchase.model';
import { PurchaseItem } from './models/purchase-item.model';
import { Product } from '../inventory/models/product.model';
import { Stock } from '../inventory/models/stock.model';

@Module({
    imports: [
        SequelizeModule.forFeature([Purchase, PurchaseItem, Product, Stock]),
    ],
    controllers: [PurchasesController],
    providers: [PurchasesService],
    exports: [PurchasesService],
})
export class PurchasesModule { }
