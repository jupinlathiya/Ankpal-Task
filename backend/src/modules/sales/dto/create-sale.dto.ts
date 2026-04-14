import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    ArrayMinSize,
    IsArray,
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsString,
    Min,
    ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class SaleItemDto {
    @ApiProperty({ example: 1 })
    @IsInt()
    @IsNotEmpty()
    productId: number;

    @ApiProperty({ example: 5 })
    @IsInt()
    @Min(1)
    quantity: number;
}

export class CreateSaleDto {
    @ApiPropertyOptional({ example: 'Sale to customer A' })
    @IsString()
    @IsOptional()
    notes?: string;

    @ApiProperty({ type: [SaleItemDto] })
    @IsArray()
    @ArrayMinSize(1)
    @ValidateNested({ each: true })
    @Type(() => SaleItemDto)
    items: SaleItemDto[];
}
