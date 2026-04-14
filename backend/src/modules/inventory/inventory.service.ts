import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { Op } from 'sequelize';
import { Product } from './models/product.model';
import { Stock } from './models/stock.model';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class InventoryService {
  constructor(
    @InjectModel(Product) private productModel: typeof Product,
    @InjectModel(Stock) private stockModel: typeof Stock,
    private sequelize: Sequelize,
  ) { }

  async findAll(query: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
  }) {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const offset = (page - 1) * limit;

    const where: any = { isDeleted: false };

    if (query.search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${query.search}%` } },
        { sku: { [Op.iLike]: `%${query.search}%` } },
      ];
    }

    if (query.category) {
      where.category = query.category;
    }

    const { rows, count } = await this.productModel.findAndCountAll({
      where,
      include: [{ model: Stock, attributes: ['quantity', 'lowStockThreshold', 'lastUpdated'] }],
      limit,
      offset,
      order: [['createdAt', 'DESC']],
    });

    return {
      success: true,
      message: 'Products retrieved successfully',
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
    const product = await this.productModel.findOne({
      where: { id, isDeleted: false },
      include: [{ model: Stock }],
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async create(dto: CreateProductDto) {
    const existingProduct = await this.productModel.findOne({
      where: { sku: dto.sku },
    });
    if (existingProduct) {
      throw new BadRequestException('SKU already exists');
    }

    const transaction = await this.sequelize.transaction();
    try {
      const product = await this.productModel.create(
        {
          name: dto.name,
          sku: dto.sku,
          description: dto.description,
          category: dto.category,
          unitPrice: dto.unitPrice,
        } as any,
        { transaction },
      );

      await this.stockModel.create(
        {
          productId: product.id,
          quantity: dto.initialStock || 0,
          lowStockThreshold: dto.lowStockThreshold || 10,
        } as any,
        { transaction },
      );

      await transaction.commit();

      return this.findOne(product.id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async update(id: number, dto: UpdateProductDto) {
    const product = await this.findOne(id);

    const { lowStockThreshold, ...productData } = dto;

    if (Object.keys(productData).length > 0) {
      await product.update(productData);
    }

    if (lowStockThreshold !== undefined && product.stock) {
      await product.stock.update({ lowStockThreshold });
    }

    return this.findOne(id);
  }

  async softDelete(id: number) {
    const product = await this.findOne(id);
    await product.update({ isDeleted: true });
    return { message: 'Product deleted successfully' };
  }

  async getLowStock() {
    const stocks = await this.stockModel.findAll({
      include: [
        {
          model: Product,
          where: { isDeleted: false },
          attributes: ['id', 'name', 'sku', 'category', 'unitPrice'],
        },
      ],
      where: this.sequelize.where(
        this.sequelize.col('quantity'),
        { [Op.lte]: this.sequelize.col('low_stock_threshold') },
      ),
      order: [['quantity', 'ASC']],
    });

    return stocks;
  }

  async adjustStock(productId: number, quantity: number) {
    const product = await this.findOne(productId);

    if (!product.stock) {
      throw new NotFoundException('Stock record not found');
    }

    await product.stock.update({
      quantity,
      lastUpdated: new Date(),
    });

    return this.findOne(productId);
  }
}
