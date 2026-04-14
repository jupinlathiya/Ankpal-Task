import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { Product } from '../inventory/models/product.model';
import { Stock } from '../inventory/models/stock.model';
import { Sale } from '../sales/models/sale.model';
import { Purchase } from '../purchases/models/purchase.model';

@Module({
    imports: [
        SequelizeModule.forFeature([Product, Stock, Sale, Purchase]),
    ],
    controllers: [DashboardController],
    providers: [DashboardService],
})
export class DashboardModule { }
