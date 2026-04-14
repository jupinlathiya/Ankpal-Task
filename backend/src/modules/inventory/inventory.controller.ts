import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { InventoryService } from './inventory.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { AdjustStockDto } from './dto/adjust-stock.dto';

@ApiTags('Inventory')
@Controller('inventory')
export class InventoryController {
  constructor(private inventoryService: InventoryService) { }

  @Get('products')
  @ApiOperation({ summary: 'Get paginated list of products' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'category', required: false })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('category') category?: string,
  ) {
    return this.inventoryService.findAll({ page, limit, search, category });
  }

  @Get('low-stock')
  @ApiOperation({ summary: 'Get products with low stock' })
  async getLowStock() {
    const data = await this.inventoryService.getLowStock();
    return { success: true, message: 'Low stock products retrieved', data };
  }

  @Get('products/:id')
  @ApiOperation({ summary: 'Get a single product by ID' })
  async findOne(@Param('id') id: string) {
    const data = await this.inventoryService.findOne(Number(id));
    return { success: true, message: 'Product retrieved successfully', data };
  }

  @Post('products')
  @ApiOperation({ summary: 'Create a new product' })
  async create(@Body() dto: CreateProductDto) {
    const data = await this.inventoryService.create(dto);
    return { success: true, message: 'Product created successfully', data };
  }

  @Put('products/:id')
  @ApiOperation({ summary: 'Update a product' })
  async update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    const data = await this.inventoryService.update(Number(id), dto);
    return { success: true, message: 'Product updated successfully', data };
  }

  @Delete('products/:id')
  @ApiOperation({ summary: 'Soft delete a product' })
  async remove(@Param('id') id: string) {
    return this.inventoryService.softDelete(Number(id));
  }

  @Patch('products/:id/stock')
  @ApiOperation({ summary: 'Adjust stock quantity' })
  async adjustStock(
    @Param('id') id: string,
    @Body() dto: AdjustStockDto,
  ) {
    const data = await this.inventoryService.adjustStock(Number(id), dto.quantity);
    return { success: true, message: 'Stock adjusted successfully', data };
  }
}
