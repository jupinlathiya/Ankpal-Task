import { defineStore } from 'pinia';
import { ref } from 'vue';
import { salesApi } from '@/api/sales.api';
import type { Sale, CreateSaleRequest, SaleFilter, SaleStatus } from '@/types/sale.types';
import type { PaginationMeta } from '@/types/api.types';

export const useSalesStore = defineStore('sales', () => {
    const sales = ref<Sale[]>([]);
    const currentSale = ref<Sale | null>(null);
    const loading = ref(false);
    const meta = ref<PaginationMeta | null>(null);

    async function fetchSales(filters?: SaleFilter) {
        loading.value = true;
        try {
            const response = await salesApi.getSales(filters || {});
            sales.value = response.data.data;
            meta.value = response.data.meta || null;
        } finally {
            loading.value = false;
        }
    }

    async function fetchSale(id: number) {
        loading.value = true;
        try {
            const response = await salesApi.getSale(id);
            currentSale.value = response.data.data;
            return response.data.data;
        } finally {
            loading.value = false;
        }
    }

    async function createSale(data: CreateSaleRequest) {
        const response = await salesApi.createSale(data);
        return response.data.data;
    }

    async function updateSaleStatus(id: number, status: SaleStatus) {
        const response = await salesApi.updateStatus(id, status);
        return response.data.data;
    }

    async function cancelSale(id: number) {
        const response = await salesApi.cancelSale(id);
        return response.data.data;
    }

    return {
        sales,
        currentSale,
        loading,
        meta,
        fetchSales,
        fetchSale,
        createSale,
        updateSaleStatus,
        cancelSale,
    };
});
