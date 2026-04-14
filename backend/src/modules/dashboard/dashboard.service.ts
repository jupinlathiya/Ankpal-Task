import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { Op } from 'sequelize';
import { Product } from '../inventory/models/product.model';
import { Stock } from '../inventory/models/stock.model';
import { Sale } from '../sales/models/sale.model';
import { Purchase } from '../purchases/models/purchase.model';
import { SaleStatus } from '../sales/enums/sale-status.enum';
import { User } from '../users/models/user.model';

@Injectable()
export class DashboardService {
    constructor(
        @InjectModel(Product) private productModel: typeof Product,
        @InjectModel(Stock) private stockModel: typeof Stock,
        @InjectModel(Sale) private saleModel: typeof Sale,
        @InjectModel(Purchase) private purchaseModel: typeof Purchase,
        private sequelize: Sequelize,
    ) { }

    async getStats() {
        const totalProducts = await this.productModel.count({
            where: { isDeleted: false },
        });

        const totalSales = await this.saleModel.count();
        const totalPurchases = await this.purchaseModel.count();

        const lowStockCount = await this.stockModel.count({
            where: this.sequelize.where(
                this.sequelize.col('quantity'),
                { [Op.lte]: this.sequelize.col('low_stock_threshold') },
            ),
            include: [{ model: Product, where: { isDeleted: false }, attributes: [] }],
        });

        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);

        const todaysSales = await this.saleModel.sum('totalAmount', {
            where: {
                status: { [Op.in]: [SaleStatus.COMPLETED, SaleStatus.CONFIRMED] },
                createdAt: { [Op.between]: [todayStart, todayEnd] },
            },
        });

        const recentSales = await this.saleModel.findAll({
            include: [{ model: User, attributes: ['id', 'name'] }],
            order: [['createdAt', 'DESC']],
            limit: 5,
        });

        return {
            totalProducts,
            totalSales,
            totalPurchases,
            totalOrders: totalSales + totalPurchases,
            lowStockCount,
            todaysSales: todaysSales || 0,
            recentOrders: recentSales, // Keeping keys same as before for frontend compatibility if possible
        };
    }
}
