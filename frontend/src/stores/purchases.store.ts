import { defineStore } from 'pinia';
import { ref } from 'vue';
import { purchasesApi } from '@/api/purchases.api';
import type { Purchase, CreatePurchaseRequest, PurchaseFilter, PurchaseStatus } from '@/types/purchase.types';
import type { PaginationMeta } from '@/types/api.types';

export const usePurchasesStore = defineStore('purchases', () => {
    const purchases = ref<Purchase[]>([]);
    const currentPurchase = ref<Purchase | null>(null);
    const loading = ref(false);
    const meta = ref<PaginationMeta | null>(null);

    async function fetchPurchases(filters?: PurchaseFilter) {
        loading.value = true;
        try {
            const response = await purchasesApi.getPurchases(filters || {});
            purchases.value = response.data.data;
            meta.value = response.data.meta || null;
        } finally {
            loading.value = false;
        }
    }

    async function fetchPurchase(id: number) {
        loading.value = true;
        try {
            const response = await purchasesApi.getPurchase(id);
            currentPurchase.value = response.data.data;
            return response.data.data;
        } finally {
            loading.value = false;
        }
    }

    async function createPurchase(data: CreatePurchaseRequest) {
        const response = await purchasesApi.createPurchase(data);
        return response.data.data;
    }

    async function updatePurchaseStatus(id: number, status: PurchaseStatus) {
        const response = await purchasesApi.updateStatus(id, status);
        return response.data.data;
    }

    async function cancelPurchase(id: number) {
        const response = await purchasesApi.cancelPurchase(id);
        return response.data.data;
    }

    return {
        purchases,
        currentPurchase,
        loading,
        meta,
        fetchPurchases,
        fetchPurchase,
        createPurchase,
        updatePurchaseStatus,
        cancelPurchase,
    };
});
