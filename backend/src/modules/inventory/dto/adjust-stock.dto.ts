import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class AdjustStockDto {
  @ApiProperty({ example: 50 })
  @IsInt()
  @Min(0)
  quantity: number;
}
