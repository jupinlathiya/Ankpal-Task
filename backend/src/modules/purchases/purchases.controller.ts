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
import { PurchasesService } from './purchases.service';
import { CreatePurchaseDto } from './dto/create-purchase.dto';
import { PurchaseFilterDto } from './dto/purchase-filter.dto';
import { UpdatePurchaseStatusDto } from './dto/update-purchase-status.dto';

@ApiTags('Purchases')
@Controller('purchases')
export class PurchasesController {
    constructor(private purchasesService: PurchasesService) { }

    @Get()
    @ApiOperation({ summary: 'Get paginated list of purchases with filters' })
    async findAll(@Query() filters: PurchaseFilterDto) {
        return this.purchasesService.findAll(filters);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get purchase details by ID' })
    async findOne(@Param('id') id: string) {
        const data = await this.purchasesService.findOne(Number(id));
        return { success: true, message: 'Purchase retrieved successfully', data };
    }

    @Post()
    @ApiOperation({ summary: 'Create a new purchase' })
    async create(
        @Body() dto: CreatePurchaseDto,
        @CurrentUser('id') userId: string,
    ) {
        const data = await this.purchasesService.create(dto, Number(userId));
        return { success: true, message: 'Purchase created successfully', data };
    }

    @Patch(':id/status')
    @ApiOperation({ summary: 'Update purchase status' })
    async updateStatus(
        @Param('id') id: string,
        @Body() dto: UpdatePurchaseStatusDto,
    ) {
        const data = await this.purchasesService.updateStatus(Number(id), dto);
        return { success: true, message: 'Purchase status updated', data };
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Cancel a pending purchase' })
    async cancel(@Param('id') id: string) {
        const data = await this.purchasesService.cancelPurchase(Number(id));
        return { success: true, message: 'Purchase cancelled', data };
    }
}
