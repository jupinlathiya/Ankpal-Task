export type SaleStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';

export interface SaleItem {
    id: number;
    productId: number;
    quantity: number;
    unitPrice: number;
    subtotal: number;
    product?: {
        id: number;
        name: string;
        sku: string;
        category: string;
    };
}

export interface Sale {
    id: number;
    saleNumber: string;
    status: SaleStatus;
    totalAmount: number;
    notes: string | null;
    createdBy: number;
    creator?: {
        id: number;
        name: string;
        email: string;
    };
    items?: SaleItem[];
    createdAt: string;
    updatedAt: string;
}

export interface CreateSaleRequest {
    notes?: string;
    items: Array<{
        productId: number;
        quantity: number;
    }>;
}

export interface SaleFilter {
    status?: SaleStatus;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
}
