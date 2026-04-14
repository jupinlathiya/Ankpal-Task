import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post,
    Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { SalesService } from './sales.service';
import { CreateSaleDto } from './dto/create-sale.dto';
import { SaleFilterDto } from './dto/sale-filter.dto';
import { UpdateSaleStatusDto } from './dto/update-sale-status.dto';

@ApiTags('Sales')
@Controller('sales')
export class SalesController {
    constructor(private salesService: SalesService) { }

    @Get()
    @ApiOperation({ summary: 'Get paginated list of sales with filters' })
    async findAll(@Query() filters: SaleFilterDto) {
        return this.salesService.findAll(filters);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get sale details by ID' })
    async findOne(@Param('id') id: string) {
        const data = await this.salesService.findOne(Number(id));
        return { success: true, message: 'Sale retrieved successfully', data };
    }

    @Post()
    @ApiOperation({ summary: 'Create a new sale' })
    async create(
        @Body() dto: CreateSaleDto,
        @CurrentUser('id') userId: string,
    ) {
        const data = await this.salesService.create(dto, Number(userId));
        return { success: true, message: 'Sale created successfully', data };
    }

    @Patch(':id/status')
    @ApiOperation({ summary: 'Update sale status' })
    async updateStatus(
        @Param('id') id: string,
        @Body() dto: UpdateSaleStatusDto,
    ) {
        const data = await this.salesService.updateStatus(Number(id), dto);
        return { success: true, message: 'Sale status updated', data };
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Cancel a pending sale' })
    async cancel(@Param('id') id: string) {
        const data = await this.salesService.cancelSale(Number(id));
        return { success: true, message: 'Sale cancelled', data };
    }
}
