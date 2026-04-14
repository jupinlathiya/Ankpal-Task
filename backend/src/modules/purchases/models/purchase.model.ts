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
import { PurchaseItem } from './purchase-item.model';
import { PurchaseStatus } from '../enums/purchase-status.enum';

@Table({ tableName: 'purchases' })
export class Purchase extends Model {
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
        field: 'purchase_number',
    })
    declare purchaseNumber: string;

    @Column({
        type: DataType.ENUM(...Object.values(PurchaseStatus)),
        defaultValue: PurchaseStatus.PENDING,
    })
    declare status: PurchaseStatus;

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

    @HasMany(() => PurchaseItem)
    declare items: PurchaseItem[];

    @CreatedAt
    @Column({ field: 'created_at' })
    declare createdAt: Date;

    @UpdatedAt
    @Column({ field: 'updated_at' })
    declare updatedAt: Date;
}
