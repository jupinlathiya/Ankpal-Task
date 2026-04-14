import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { Op } from 'sequelize';
import { Purchase } from './models/purchase.model';
import { PurchaseItem } from './models/purchase-item.model';
import { Product } from '../inventory/models/product.model';
import { Stock } from '../inventory/models/stock.model';
import { User } from '../users/models/user.model';
import { CreatePurchaseDto } from './dto/create-purchase.dto';
import { PurchaseFilterDto } from './dto/purchase-filter.dto';
import { UpdatePurchaseStatusDto } from './dto/update-purchase-status.dto';
import { PurchaseStatus } from './enums/purchase-status.enum';

@Injectable()
export class PurchasesService {
    constructor(
        @InjectModel(Purchase) private purchaseModel: typeof Purchase,
        @InjectModel(PurchaseItem) private purchaseItemModel: typeof PurchaseItem,
        @InjectModel(Product) private productModel: typeof Product,
        @InjectModel(Stock) private stockModel: typeof Stock,
        private sequelize: Sequelize,
    ) { }

    async findAll(filters: PurchaseFilterDto) {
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

        const { rows, count } = await this.purchaseModel.findAndCountAll({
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
            message: 'Purchases retrieved successfully',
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
        const purchase = await this.purchaseModel.findByPk(id, {
            include: [
                { model: User, attributes: ['id', 'name', 'email'] },
                {
                    model: PurchaseItem,
                    include: [
                        {
                            model: Product,
                            attributes: ['id', 'name', 'sku', 'category'],
                        },
                    ],
                },
            ],
        });

        if (!purchase) {
            throw new NotFoundException('Purchase not found');
        }

        return purchase;
    }

    async create(dto: CreatePurchaseDto, userId: number) {
        const transaction = await this.sequelize.transaction();

        try {
            const purchaseNumber = await this.generatePurchaseNumber();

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
                    transaction,
                });

                if (!product) {
                    throw new BadRequestException(
                        `Product with ID ${item.productId} not found`,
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

            const purchase = await this.purchaseModel.create(
                {
                    purchaseNumber,
                    status: PurchaseStatus.PENDING,
                    totalAmount,
                    notes: dto.notes,
                    createdBy: userId,
                } as any,
                { transaction },
            );

            for (const itemData of itemsData) {
                await this.purchaseItemModel.create(
                    { purchaseId: purchase.id, ...itemData } as any,
                    { transaction },
                );
            }

            await transaction.commit();

            return this.findOne(purchase.id);
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    async updateStatus(id: number, dto: UpdatePurchaseStatusDto) {
        const purchase = await this.findOne(id);
        const previousStatus = purchase.status;
        const newStatus = dto.status;

        this.validateStatusTransition(previousStatus, newStatus);

        const transaction = await this.sequelize.transaction();

        try {
            if (newStatus === PurchaseStatus.COMPLETED) {
                await this.applyStockChanges(purchase, transaction);
            }

            if (
                newStatus === PurchaseStatus.CANCELLED &&
                previousStatus === PurchaseStatus.COMPLETED
            ) {
                await this.reverseStockChanges(purchase, transaction);
            }

            await purchase.update({ status: newStatus }, { transaction });
            await transaction.commit();

            return this.findOne(id);
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    async cancelPurchase(id: number) {
        const purchase = await this.findOne(id);

        if (purchase.status !== PurchaseStatus.PENDING) {
            throw new BadRequestException(
                'Only pending purchases can be directly cancelled',
            );
        }

        await purchase.update({ status: PurchaseStatus.CANCELLED });
        return this.findOne(id);
    }

    private validateStatusTransition(
        current: PurchaseStatus,
        next: PurchaseStatus,
    ) {
        const validTransitions: Record<PurchaseStatus, PurchaseStatus[]> = {
            [PurchaseStatus.PENDING]: [
                PurchaseStatus.CONFIRMED,
                PurchaseStatus.CANCELLED,
            ],
            [PurchaseStatus.CONFIRMED]: [
                PurchaseStatus.COMPLETED,
                PurchaseStatus.CANCELLED,
            ],
            [PurchaseStatus.COMPLETED]: [PurchaseStatus.CANCELLED],
            [PurchaseStatus.CANCELLED]: [],
        };

        if (!validTransitions[current]?.includes(next)) {
            throw new BadRequestException(
                `Cannot transition from ${current} to ${next}`,
            );
        }
    }

    private async applyStockChanges(purchase: Purchase, transaction: any) {
        for (const item of purchase.items) {
            const stock = await this.stockModel.findOne({
                where: { productId: item.productId },
                transaction,
            });

            if (!stock) {
                // Create stock if it doesn't exist
                await this.stockModel.create(
                    {
                        productId: item.productId,
                        quantity: item.quantity,
                        lowStockThreshold: 10,
                        lastUpdated: new Date(),
                    },
                    { transaction },
                );
            } else {
                await stock.update(
                    {
                        quantity: stock.quantity + item.quantity,
                        lastUpdated: new Date(),
                    },
                    { transaction },
                );
            }
        }
    }

    private async reverseStockChanges(
        purchase: Purchase,
        transaction: any,
    ) {
        for (const item of purchase.items) {
            const stock = await this.stockModel.findOne({
                where: { productId: item.productId },
                transaction,
            });

            if (!stock) continue;

            await stock.update(
                {
                    quantity: Math.max(0, stock.quantity - item.quantity),
                    lastUpdated: new Date(),
                },
                { transaction },
            );
        }
    }

    private async generatePurchaseNumber(): Promise<string> {
        const today = new Date();
        const dateStr =
            today.getFullYear().toString() +
            (today.getMonth() + 1).toString().padStart(2, '0') +
            today.getDate().toString().padStart(2, '0');

        const prefix = `PUR-${dateStr}-`;

        const lastPurchase = await this.purchaseModel.findOne({
            where: {
                purchaseNumber: { [Op.like]: `${prefix}%` },
            },
            order: [['purchaseNumber', 'DESC']],
        });

        let sequence = 1;
        if (lastPurchase) {
            const lastSeq = parseInt(
                lastPurchase.purchaseNumber.replace(prefix, ''),
                10,
            );
            sequence = lastSeq + 1;
        }

        return `${prefix}${sequence.toString().padStart(4, '0')}`;
    }
}
