import {
    BelongsTo,
    Column,
    CreatedAt,
    DataType,
    ForeignKey,
    HasMany,
    Model,
    Table,
    UpdatedAt,
} from 'sequelize-typescript';
import { User } from '../../users/models/user.model';
import { SaleItem } from './sale-item.model';
import { SaleStatus } from '../enums/sale-status.enum';

@Table({ tableName: 'sales' })
export class Sale extends Model {
    @Column({
        type: DataType.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    })
    declare id: number;

    @Column({
        type: DataType.STRING,
        allowNull: false,
        unique: true,
        field: 'sale_number',
    })
    declare saleNumber: string;

    @Column({
        type: DataType.ENUM(...Object.values(SaleStatus)),
        defaultValue: SaleStatus.PENDING,
    })
    declare status: SaleStatus;

    @Column({
        type: DataType.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
        field: 'total_amount',
    })
    declare totalAmount: number;

    @Column({ type: DataType.TEXT, allowNull: true })
    declare notes: string | null;

    @ForeignKey(() => User)
    @Column({ type: DataType.INTEGER, field: 'created_by' })
    declare createdBy: number;

    @BelongsTo(() => User)
    declare creator: User;

    @HasMany(() => SaleItem)
    declare items: SaleItem[];

    @CreatedAt
    @Column({ field: 'created_at' })
    declare createdAt: Date;

    @UpdatedAt
    @Column({ field: 'updated_at' })
    declare updatedAt: Date;
}
