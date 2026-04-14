import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { SaleStatus } from '../enums/sale-status.enum';

export class SaleFilterDto {
    @ApiPropertyOptional({ enum: SaleStatus })
    @IsEnum(SaleStatus)
    @IsOptional()
    status?: SaleStatus;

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
