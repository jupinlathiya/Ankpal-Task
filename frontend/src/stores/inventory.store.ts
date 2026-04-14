import { defineStore } from 'pinia';
import { ref } from 'vue';
import { inventoryApi } from '@/api/inventory.api';
import type { Product, CreateProductRequest, UpdateProductRequest } from '@/types/product.types';
import type { PaginationMeta } from '@/types/api.types';

export const useInventoryStore = defineStore('inventory', () => {
  const products = ref<Product[]>([]);
  const currentProduct = ref<Product | null>(null);
  const lowStockProducts = ref<any[]>([]);
  const loading = ref(false);
  const meta = ref<PaginationMeta | null>(null);

  async function fetchProducts(params?: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
  }) {
    loading.value = true;
    try {
      const response = await inventoryApi.getProducts(params);
      products.value = response.data.data;
      meta.value = response.data.meta || null;
    } finally {
      loading.value = false;
    }
  }

  async function fetchProduct(id: string) {
    loading.value = true;
    try {
      const response = await inventoryApi.getProduct(id);
      currentProduct.value = response.data.data;
      return response.data.data;
    } finally {
      loading.value = false;
    }
  }

  async function createProduct(data: CreateProductRequest) {
    const response = await inventoryApi.createProduct(data);
    return response.data.data;
  }

  async function updateProduct(id: string, data: UpdateProductRequest) {
    const response = await inventoryApi.updateProduct(id, data);
    return response.data.data;
  }

  async function deleteProduct(id: string) {
    await inventoryApi.deleteProduct(id);
    products.value = products.value.filter((p) => p.id !== id);
  }

  async function fetchLowStock() {
    const response = await inventoryApi.getLowStock();
    lowStockProducts.value = response.data.data;
  }

  async function adjustStock(id: string, quantity: number) {
    const response = await inventoryApi.adjustStock(id, quantity);
    return response.data.data;
  }

  return {
    products,
    currentProduct,
    lowStockProducts,
    loading,
    meta,
    fetchProducts,
    fetchProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    fetchLowStock,
    adjustStock,
  };
});
