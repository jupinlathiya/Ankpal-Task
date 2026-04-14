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

export class PurchaseItemDto {
    @ApiProperty({ example: 1 })
    @IsInt()
    @IsNotEmpty()
    productId: number;

    @ApiProperty({ example: 50 })
    @IsInt()
    @Min(1)
    quantity: number;
}

export class CreatePurchaseDto {
    @ApiPropertyOptional({ example: 'Restocking inventory' })
    @IsString()
    @IsOptional()
    notes?: string;

    @ApiProperty({ type: [PurchaseItemDto] })
    @IsArray()
    @ArrayMinSize(1)
    @ValidateNested({ each: true })
    @Type(() => PurchaseItemDto)
    items: PurchaseItemDto[];
}
