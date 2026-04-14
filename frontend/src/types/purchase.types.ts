export type PurchaseStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';

export interface PurchaseItem {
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

export interface Purchase {
    id: number;
    purchaseNumber: string;
    status: PurchaseStatus;
    totalAmount: number;
    notes: string | null;
    createdBy: number;
    creator?: {
        id: number;
        name: string;
        email: string;
    };
    items?: PurchaseItem[];
    createdAt: string;
    updatedAt: string;
}

export interface CreatePurchaseRequest {
    notes?: string;
    items: Array<{
        productId: number;
        quantity: number;
    }>;
}

export interface PurchaseFilter {
    status?: PurchaseStatus;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
}
