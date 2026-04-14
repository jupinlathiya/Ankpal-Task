import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { Op } from 'sequelize';
import { Sale } from './models/sale.model';
import { SaleItem } from './models/sale-item.model';
import { Product } from '../inventory/models/product.model';
import { Stock } from '../inventory/models/stock.model';
import { User } from '../users/models/user.model';
import { CreateSaleDto } from './dto/create-sale.dto';
import { SaleFilterDto } from './dto/sale-filter.dto';
import { UpdateSaleStatusDto } from './dto/update-sale-status.dto';
import { SaleStatus } from './enums/sale-status.enum';

@Injectable()
export class SalesService {
    constructor(
        @InjectModel(Sale) private saleModel: typeof Sale,
        @InjectModel(SaleItem) private saleItemModel: typeof SaleItem,
        @InjectModel(Product) private productModel: typeof Product,
        @InjectModel(Stock) private stockModel: typeof Stock,
        private sequelize: Sequelize,
    ) { }

    async findAll(filters: SaleFilterDto) {
        const page = filters.page || 1;
        const limit = filters.limit || 10;
        const offset = (page - 1) * limit;

        const where: any = {};

        if (filters.status) where.status = filters.status;

        if (filters.startDate || filters.endDate) {
            where.createdAt = {};
            if (filters.startDate) {
                where.createdAt[Op.gte] = new Date(filters.startDate);
            }
            if (filters.endDate) {
                const end = new Date(filters.endDate);
                end.setHours(23, 59, 59, 999);
                where.createdAt[Op.lte] = end;
            }
        }

        const { rows, count } = await this.saleModel.findAndCountAll({
            where,
            include: [
                { model: User, attributes: ['id', 'name', 'email'] },
            ],
            limit,
            offset,
            order: [['createdAt', 'DESC']],
        });

        return {
            success: true,
            message: 'Sales retrieved successfully',
            data: rows,
            meta: {
                page,
                limit,
                total: count,
                totalPages: Math.ceil(count / limit),
            },
        };
    }

    async findOne(id: number) {
        const sale = await this.saleModel.findByPk(id, {
            include: [
                { model: User, attributes: ['id', 'name', 'email'] },
                {
                    model: SaleItem,
                    include: [
                        {
                            model: Product,
                            attributes: ['id', 'name', 'sku', 'category'],
                        },
                    ],
                },
            ],
        });

        if (!sale) {
            throw new NotFoundException('Sale not found');
        }

        return sale;
    }

    async create(dto: CreateSaleDto, userId: number) {
        const transaction = await this.sequelize.transaction();

        try {
            const saleNumber = await this.generateSaleNumber();

            let totalAmount = 0;
            const itemsData: Array<{
                productId: number;
                quantity: number;
                unitPrice: number;
                subtotal: number;
            }> = [];

            for (const item of dto.items) {
                const product = await this.productModel.findOne({
                    where: { id: item.productId, isDeleted: false },
                    include: [{ model: Stock }],
                    transaction,
                });

                if (!product) {
                    throw new BadRequestException(
                        `Product with ID ${item.productId} not found`,
                    );
                }

                // Sales always check for stock
                if (!product.stock || product.stock.quantity < item.quantity) {
                    throw new BadRequestException(
                        `Insufficient stock for product "${product.name}". Available: ${product.stock?.quantity || 0}, Requested: ${item.quantity}`,
                    );
                }

                const unitPrice = Number(product.unitPrice);
                const subtotal = unitPrice * item.quantity;
                totalAmount += subtotal;

                itemsData.push({
                    productId: item.productId,
                    quantity: item.quantity,
                    unitPrice,
                    subtotal,
                });
            }

            const sale = await this.saleModel.create(
                {
                    saleNumber,
                    status: SaleStatus.PENDING,
                    totalAmount,
                    notes: dto.notes,
                    createdBy: userId,
                } as any,
                { transaction },
            );

            for (const itemData of itemsData) {
                await this.saleItemModel.create(
                    { saleId: sale.id, ...itemData } as any,
                    { transaction },
                );
            }

            await transaction.commit();

            return this.findOne(sale.id);
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    async updateStatus(id: number, dto: UpdateSaleStatusDto) {
        const sale = await this.findOne(id);
        const previousStatus = sale.status;
        const newStatus = dto.status;

        this.validateStatusTransition(previousStatus, newStatus);

        const transaction = await this.sequelize.transaction();

        try {
            if (newStatus === SaleStatus.COMPLETED) {
                await this.applyStockChanges(sale, transaction);
            }

            if (
                newStatus === SaleStatus.CANCELLED &&
                previousStatus === SaleStatus.COMPLETED
            ) {
                await this.reverseStockChanges(sale, transaction);
            }

            await sale.update({ status: newStatus }, { transaction });
            await transaction.commit();

            return this.findOne(id);
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    async cancelSale(id: number) {
        const sale = await this.findOne(id);

        if (sale.status !== SaleStatus.PENDING) {
            throw new BadRequestException(
                'Only pending sales can be directly cancelled',
            );
        }

        await sale.update({ status: SaleStatus.CANCELLED });
        return this.findOne(id);
    }

    private validateStatusTransition(
        current: SaleStatus,
        next: SaleStatus,
    ) {
        const validTransitions: Record<SaleStatus, SaleStatus[]> = {
            [SaleStatus.PENDING]: [SaleStatus.CONFIRMED, SaleStatus.CANCELLED],
            [SaleStatus.CONFIRMED]: [SaleStatus.COMPLETED, SaleStatus.CANCELLED],
            [SaleStatus.COMPLETED]: [SaleStatus.CANCELLED],
            [SaleStatus.CANCELLED]: [],
        };

        if (!validTransitions[current]?.includes(next)) {
            throw new BadRequestException(
                `Cannot transition from ${current} to ${next}`,
            );
        }
    }

    private async applyStockChanges(sale: Sale, transaction: any) {
        for (const item of sale.items) {
            const stock = await this.stockModel.findOne({
                where: { productId: item.productId },
                transaction,
            });

            if (!stock) {
                throw new BadRequestException(
                    `Stock record not found for product ${item.productId}`,
                );
            }

            if (stock.quantity < item.quantity) {
                throw new BadRequestException(
                    `Insufficient stock for product ${item.productId}`,
                );
            }
            await stock.update(
                {
                    quantity: stock.quantity - item.quantity,
                    lastUpdated: new Date(),
                },
                { transaction },
            );
        }
    }

    private async reverseStockChanges(sale: Sale, transaction: any) {
        for (const item of sale.items) {
            const stock = await this.stockModel.findOne({
                where: { productId: item.productId },
                transaction,
            });

            if (!stock) continue;

            await stock.update(
                {
                    quantity: stock.quantity + item.quantity,
                    lastUpdated: new Date(),
                },
                { transaction },
            );
        }
    }

    private async generateSaleNumber(): Promise<string> {
        const today = new Date();
        const dateStr =
            today.getFullYear().toString() +
            (today.getMonth() + 1).toString().padStart(2, '0') +
            today.getDate().toString().padStart(2, '0');

        const prefix = `SAL-${dateStr}-`;

        const lastSale = await this.saleModel.findOne({
            where: {
                saleNumber: { [Op.like]: `${prefix}%` },
            },
            order: [['saleNumber', 'DESC']],
        });

        let sequence = 1;
        if (lastSale) {
            const lastSeq = parseInt(
                lastSale.saleNumber.replace(prefix, ''),
                10,
            );
            sequence = lastSeq + 1;
        }

        return `${prefix}${sequence.toString().padStart(4, '0')}`;
    }
}
