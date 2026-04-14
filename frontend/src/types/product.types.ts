export interface Stock {
  quantity: number;
  lowStockThreshold: number;
  lastUpdated: string;
}

export interface Product {
  id: number;
  name: string;
  sku: string;
  description: string | null;
  category: string;
  unitPrice: number;
  isDeleted: boolean;
  stock: Stock | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductRequest {
  name: string;
  sku: string;
  description?: string;
  category: string;
  unitPrice: number;
  initialStock?: number;
  lowStockThreshold?: number;
}

export interface UpdateProductRequest {
  name?: string;
  description?: string;
  category?: string;
  unitPrice?: number;
  lowStockThreshold?: number;
}
