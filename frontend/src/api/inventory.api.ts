import api from './axios';
import type { Product, CreateProductRequest, UpdateProductRequest } from '@/types/product.types';
import type { ApiResponse } from '@/types/api.types';

export const inventoryApi = {
  getProducts(params?: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
  }) {
    return api.get<ApiResponse<Product[]>>('/inventory/products', { params });
  },

  getProduct(id: string) {
    return api.get<ApiResponse<Product>>(`/inventory/products/${id}`);
  },

  createProduct(data: CreateProductRequest) {
    return api.post<ApiResponse<Product>>('/inventory/products', data);
  },

  updateProduct(id: string, data: UpdateProductRequest) {
    return api.put<ApiResponse<Product>>(`/inventory/products/${id}`, data);
  },

  deleteProduct(id: string) {
    return api.delete(`/inventory/products/${id}`);
  },

  getLowStock() {
    return api.get<ApiResponse<any[]>>('/inventory/low-stock');
  },

  adjustStock(id: string, quantity: number) {
    return api.patch<ApiResponse<Product>>(`/inventory/products/${id}/stock`, {
      quantity,
    });
  },
};
