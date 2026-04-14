import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { PurchaseStatus } from '../enums/purchase-status.enum';

export class PurchaseFilterDto {
    @ApiPropertyOptional({ enum: PurchaseStatus })
    @IsEnum(PurchaseStatus)
    @IsOptional()
    status?: PurchaseStatus;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    startDate?: string;

    @ApiPropertyOptional()
    @IsString()
    @IsOptional()
    endDate?: string;

    @ApiPropertyOptional({ default: 1 })
    @Type(() => Number)
    @IsNumber()
    @IsOptional()
    page?: number;

    @ApiPropertyOptional({ default: 10 })
    @Type(() => Number)
    @IsNumber()
    @IsOptional()
    limit?: number;
}
