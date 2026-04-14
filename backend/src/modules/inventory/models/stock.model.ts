import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';
import { Product } from './product.model';

@Table({ tableName: 'stock', timestamps: false })
export class Stock extends Model {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare id: number;

  @ForeignKey(() => Product)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    field: 'product_id',
  })
  declare productId: number;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  declare quantity: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 10,
    field: 'low_stock_threshold',
  })
  declare lowStockThreshold: number;

  @Column({
    type: DataType.DATE,
    defaultValue: DataType.NOW,
    field: 'last_updated',
  })
  declare lastUpdated: Date;

  @BelongsTo(() => Product)
  declare product: Product;
}
