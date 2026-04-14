<script setup lang="ts">
import { onMounted } from 'vue';
import { useDashboardStore } from '@/stores/dashboard.store';
import { useInventoryStore } from '@/stores/inventory.store';
import { formatCurrency } from '@/utils/formatCurrency';
import { formatDateTime } from '@/utils/formatDate';
import PageWrapper from '@/components/layout/PageWrapper.vue';
import AppBadge from '@/components/common/AppBadge.vue';

const dashboardStore = useDashboardStore();
const inventoryStore = useInventoryStore();

const statusColors: Record<string, 'yellow' | 'blue' | 'green' | 'red'> = {
  PENDING: 'yellow',
  CONFIRMED: 'blue',
  COMPLETED: 'green',
  CANCELLED: 'red',
};

onMounted(async () => {
  await Promise.all([
    dashboardStore.fetchStats(),
  ]);
});
</script>

<template>
  <PageWrapper title="Dashboard">
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500">Total Products</p>
            <p class="text-2xl font-bold text-gray-900 mt-1">
              {{ dashboardStore.stats?.totalProducts || 0 }}
            </p>
          </div>
          <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500">Total Transactions</p>
            <p class="text-2xl font-bold text-gray-900 mt-1">
              {{ dashboardStore.stats?.totalOrders || 0 }}
            </p>
          </div>
          <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
            <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
        </div>
      </div>


      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500">Today's Sales</p>
            <p class="text-2xl font-bold text-gray-900 mt-1">
              {{ formatCurrency(dashboardStore.stats?.todaysSales || 0) }}
            </p>
          </div>
          <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
            <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-3 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Recent Sales</h3>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Invoice No.</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              <tr
                v-for="sale in dashboardStore.stats?.recentOrders || []"
                :key="sale.id"
                class="hover:bg-gray-50"
              >
                <td class="px-4 py-3 text-sm font-medium text-indigo-600">
                  <router-link :to="`/sales/${sale.id}`">
                    {{ sale.saleNumber }}
                  </router-link>
                </td>
                <td class="px-4 py-3 text-sm">
                  <AppBadge :color="statusColors[sale.status]">{{ sale.status }}</AppBadge>
                </td>
                <td class="px-4 py-3 text-sm">{{ formatCurrency(sale.totalAmount) }}</td>
                <td class="px-4 py-3 text-sm text-gray-500">{{ formatDateTime(sale.createdAt) }}</td>
              </tr>
              <tr v-if="!dashboardStore.stats?.recentOrders?.length">
                <td colspan="4" class="px-4 py-8 text-center text-gray-500 text-sm">
                  No recent sales
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </PageWrapper>
</template>
