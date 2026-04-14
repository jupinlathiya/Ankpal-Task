import { defineStore } from 'pinia';
import { ref } from 'vue';
import { dashboardApi } from '@/api/dashboard.api';
import type { DashboardStats } from '@/types/dashboard.types';

export const useDashboardStore = defineStore('dashboard', () => {
    const stats = ref<DashboardStats | null>(null);
    const loading = ref(false);

    async function fetchStats() {
        loading.value = true;
        try {
            const response = await dashboardApi.getStats();
            stats.value = response.data.data;
        } finally {
            loading.value = false;
        }
    }

    return {
        stats,
        loading,
        fetchStats,
    };
});
