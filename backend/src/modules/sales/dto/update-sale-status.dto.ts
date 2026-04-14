import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';
import { SaleStatus } from '../enums/sale-status.enum';

export class UpdateSaleStatusDto {
    @ApiProperty({ enum: SaleStatus })
    @IsEnum(SaleStatus)
    @IsNotEmpty()
    status: SaleStatus;
}
