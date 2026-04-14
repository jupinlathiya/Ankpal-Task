import {
    BelongsTo,
    Column,
    DataType,
    ForeignKey,
    Model,
    Table,
} from 'sequelize-typescript';
import { Sale } from './sale.model';
import { Product } from '../../inventory/models/product.model';

@Table({ tableName: 'sale_items', timestamps: false })
export class SaleItem extends Model {
    @Column({
        type: DataType.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    })
    declare id: number;

    @ForeignKey(() => Sale)
    @Column({ type: DataType.INTEGER, allowNull: false, field: 'sale_id' })
    declare saleId: number;

    @ForeignKey(() => Product)
    @Column({ type: DataType.INTEGER, allowNull: false, field: 'product_id' })
    declare productId: number;

    @Column({ type: DataType.INTEGER, allowNull: false })
    declare quantity: number;

    @Column({
        type: DataType.DECIMAL(10, 2),
        allowNull: false,
        field: 'unit_price',
    })
    declare unitPrice: number;

    @Column({ type: DataType.DECIMAL(10, 2), allowNull: false })
    declare subtotal: number;

    @BelongsTo(() => Sale)
    declare sale: Sale;

    @BelongsTo(() => Product)
    declare product: Product;
}
