import {
    BelongsTo,
    Column,
    DataType,
    ForeignKey,
    Model,
    Table,
} from 'sequelize-typescript';
import { Purchase } from './purchase.model';
import { Product } from '../../inventory/models/product.model';

@Table({ tableName: 'purchase_items', timestamps: false })
export class PurchaseItem extends Model {
    @Column({
        type: DataType.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    })
    declare id: number;

    @ForeignKey(() => Purchase)
    @Column({ type: DataType.INTEGER, allowNull: false, field: 'purchase_id' })
    declare purchaseId: number;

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

    @BelongsTo(() => Purchase)
    declare purchase: Purchase;

    @BelongsTo(() => Product)
    declare product: Product;
}
