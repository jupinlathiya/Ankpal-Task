<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { usePurchasesStore } from '@/stores/purchases.store';
import { useToast } from '@/composables/useToast';
import { formatCurrency } from '@/utils/formatCurrency';
import { formatDateTime } from '@/utils/formatDate';
import type { PurchaseStatus } from '@/types/purchase.types';
import PageWrapper from '@/components/layout/PageWrapper.vue';
import AppButton from '@/components/common/AppButton.vue';
import AppBadge from '@/components/common/AppBadge.vue';

const route = useRoute();
const router = useRouter();
const purchasesStore = usePurchasesStore();
const toast = useToast();
const updating = ref(false);

const purchaseId = computed(() => Number(route.params.id));

const statusColors: Record<string, 'yellow' | 'blue' | 'green' | 'red'> = {
  PENDING: 'yellow',
  CONFIRMED: 'blue',
  COMPLETED: 'green',
  CANCELLED: 'red',
};

const nextStatusOptions = computed(() => {
  const purchase = purchasesStore.currentPurchase;
  if (!purchase) return [];

  const transitions: Record<string, { label: string; status: PurchaseStatus; variant: 'primary' | 'danger' }[]> = {
    PENDING: [
      { label: 'Confirm', status: 'CONFIRMED', variant: 'primary' },
      { label: 'Cancel', status: 'CANCELLED', variant: 'danger' },
    ],
    CONFIRMED: [
      { label: 'Complete', status: 'COMPLETED', variant: 'primary' },
      { label: 'Cancel', status: 'CANCELLED', variant: 'danger' },
    ],
    COMPLETED: [
      { label: 'Cancel (Reverse)', status: 'CANCELLED', variant: 'danger' },
    ],
    CANCELLED: [],
  };

  return transitions[purchase.status] || [];
});

async function handleStatusUpdate(status: PurchaseStatus) {
  updating.value = true;
  try {
    await purchasesStore.updatePurchaseStatus(purchaseId.value, status);
    toast.success(`Purchase status updated to ${status}`);
    await purchasesStore.fetchPurchase(purchaseId.value);
  } catch (err: any) {
    toast.error(err.response?.data?.message || 'Failed to update status');
  } finally {
    updating.value = false;
  }
}

onMounted(async () => {
  try {
    await purchasesStore.fetchPurchase(purchaseId.value);
  } catch {
    toast.error('Purchase not found');
    router.push('/purchases');
  }
});
</script>

<template>
  <PageWrapper title="Purchase Details">
    <template #actions>
      <AppButton variant="secondary" @click="router.push('/purchases')">
        Back to Purchases
      </AppButton>
    </template>

    <div v-if="purchasesStore.currentPurchase" class="space-y-6">
      <!-- Purchase Header -->
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p class="text-sm text-gray-500">Invoice No.</p>
            <p class="text-lg font-semibold text-gray-900">
              {{ purchasesStore.currentPurchase.purchaseNumber }}
            </p>
          </div>
          <div>
            <p class="text-sm text-gray-500">Status</p>
            <AppBadge :color="statusColors[purchasesStore.currentPurchase.status]" class="mt-1">
              {{ purchasesStore.currentPurchase.status }}
            </AppBadge>
          </div>
          <div>
            <p class="text-sm text-gray-500">Total Amount</p>
            <p class="text-lg font-semibold text-gray-900">
              {{ formatCurrency(purchasesStore.currentPurchase.totalAmount) }}
            </p>
          </div>
          <div>
            <p class="text-sm text-gray-500">Added By</p>
            <p class="text-sm text-gray-900">
              {{ purchasesStore.currentPurchase.creator?.name || '-' }}
            </p>
          </div>
          <div>
            <p class="text-sm text-gray-500">Date</p>
            <p class="text-sm text-gray-900">
              {{ formatDateTime(purchasesStore.currentPurchase.createdAt) }}
            </p>
          </div>
          <div v-if="purchasesStore.currentPurchase.notes" class="md:col-span-2">
            <p class="text-sm text-gray-500">Notes</p>
            <p class="text-sm text-gray-900">{{ purchasesStore.currentPurchase.notes }}</p>
          </div>
        </div>

        <div v-if="nextStatusOptions.length > 0" class="mt-6 pt-4 border-t flex gap-3">
          <AppButton
            v-for="option in nextStatusOptions"
            :key="option.status"
            :variant="option.variant"
            :loading="updating"
            size="sm"
            @click="handleStatusUpdate(option.status)"
          >
            {{ option.label }}
          </AppButton>
        </div>
      </div>

      <!-- Purchase Items -->
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Purchase Items</h3>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">SKU</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unit Price</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subtotal</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              <tr v-for="item in purchasesStore.currentPurchase.items" :key="item.id">
                <td class="px-4 py-3 text-sm font-medium text-gray-900">
                  {{ item.product?.name || '-' }}
                </td>
                <td class="px-4 py-3 text-sm text-gray-500">
                  {{ item.product?.sku || '-' }}
                </td>
                <td class="px-4 py-3 text-sm text-gray-900">{{ item.quantity }}</td>
                <td class="px-4 py-3 text-sm text-gray-900">{{ formatCurrency(item.unitPrice) }}</td>
                <td class="px-4 py-3 text-sm font-medium text-gray-900">{{ formatCurrency(item.subtotal) }}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="bg-gray-50">
                <td colspan="4" class="px-4 py-3 text-sm font-semibold text-gray-900 text-right">
                  Total
                </td>
                <td class="px-4 py-3 text-sm font-bold text-gray-900">
                  {{ formatCurrency(purchasesStore.currentPurchase.totalAmount) }}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>

    <div v-else class="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
      <div class="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto"></div>
      <p class="mt-4 text-gray-500">Loading purchase details...</p>
    </div>
  </PageWrapper>
</template>
