<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { usePurchasesStore } from '@/stores/purchases.store';
import { useInventoryStore } from '@/stores/inventory.store';
import { useToast } from '@/composables/useToast';
import { usePagination } from '@/composables/usePagination';
import { formatCurrency } from '@/utils/formatCurrency';
import { formatDateTime } from '@/utils/formatDate';
import type { PurchaseStatus, CreatePurchaseRequest } from '@/types/purchase.types';
import PageWrapper from '@/components/layout/PageWrapper.vue';
import AppButton from '@/components/common/AppButton.vue';
import AppTable from '@/components/common/AppTable.vue';
import AppBadge from '@/components/common/AppBadge.vue';
import AppSelect from '@/components/common/AppSelect.vue';
import AppPagination from '@/components/common/AppPagination.vue';

const router = useRouter();
const purchasesStore = usePurchasesStore();
const inventoryStore = useInventoryStore();
const toast = useToast();
const pagination = usePagination();

const filterStatus = ref<PurchaseStatus | ''>('');

const showCreateModal = ref(false);
const createLoading = ref(false);
const purchaseNotes = ref('');
const purchaseItems = ref<Array<{ productId: number | ''; quantity: number }>>([
  { productId: '', quantity: 1 },
]);

const statusColors: Record<string, 'yellow' | 'blue' | 'green' | 'red'> = {
  PENDING: 'yellow',
  CONFIRMED: 'blue',
  COMPLETED: 'green',
  CANCELLED: 'red',
};

const productOptions = computed(() =>
  inventoryStore.products.map((p) => ({
    value: p.id,
    label: `${p.name} (${p.sku})`,
  }))
);

const statuses = [
  { value: '', label: 'All Statuses' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

const columns = [
  { key: 'purchaseNumber', label: 'Invoice No.' },
  { key: 'status', label: 'Status' },
  { key: 'totalAmount', label: 'Amount' },
  { key: 'creator', label: 'Added By' },
  { key: 'createdAt', label: 'Date' },
  { key: 'actions', label: '' },
];

async function loadPurchases() {
  await purchasesStore.fetchPurchases({
    page: pagination.page.value,
    limit: pagination.limit.value,
    status: filterStatus.value || undefined,
  });
  if (purchasesStore.meta) {
    pagination.setMeta(purchasesStore.meta);
  }
}

function openCreateModal() {
  purchaseNotes.value = '';
  purchaseItems.value = [{ productId: '', quantity: 1 }];
  showCreateModal.value = true;
  inventoryStore.fetchProducts({ limit: 100 });
}

function addItem() {
  purchaseItems.value.push({ productId: '', quantity: 1 });
}

function removeItem(index: number) {
  if (purchaseItems.value.length > 1) {
    purchaseItems.value.splice(index, 1);
  }
}

async function handleCreatePurchase() {
  const validItems = purchaseItems.value.filter((i) => i.productId !== '' && i.quantity > 0) as Array<{ productId: number; quantity: number }>;
  if (validItems.length === 0) {
    toast.error('Please add at least one item');
    return;
  }

  createLoading.value = true;
  try {
    const data: CreatePurchaseRequest = {
      notes: purchaseNotes.value || undefined,
      items: validItems,
    };
    await purchasesStore.createPurchase(data);
    toast.success('Purchase added successfully');
    showCreateModal.value = false;
    loadPurchases();
  } catch (err: any) {
    toast.error(err.response?.data?.message || 'Failed to add purchase');
  } finally {
    createLoading.value = false;
  }
}

watch([filterStatus], () => {
  pagination.page.value = 1;
  loadPurchases();
});

watch(() => pagination.page.value, loadPurchases);

onMounted(loadPurchases);
</script>

<template>
  <PageWrapper title="Purchases">
    <template #actions>
      <AppButton @click="openCreateModal">+ New Purchase</AppButton>
    </template>

    <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div class="flex flex-wrap gap-4 mb-6">
        <div class="w-48">
          <AppSelect
            v-model="filterStatus"
            :options="statuses"
          />
        </div>
      </div>

      <AppTable :columns="columns" :data="purchasesStore.purchases" :loading="purchasesStore.loading">
        <template #purchaseNumber="{ row }">
          <router-link
            :to="`/purchases/${row.id}`"
            class="text-indigo-600 hover:text-indigo-800 font-medium"
          >
            {{ row.purchaseNumber }}
          </router-link>
        </template>
        <template #status="{ row }">
          <AppBadge :color="statusColors[row.status]">{{ row.status }}</AppBadge>
        </template>
        <template #totalAmount="{ row }">
          {{ formatCurrency(row.totalAmount) }}
        </template>
        <template #creator="{ row }">
          {{ row.creator?.name || '-' }}
        </template>
        <template #createdAt="{ row }">
          {{ formatDateTime(row.createdAt) }}
        </template>
        <template #actions="{ row }">
          <button
            class="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
            @click="router.push(`/purchases/${row.id}`)"
          >
            View
          </button>
        </template>
      </AppTable>

      <AppPagination
        :current-page="pagination.page.value"
        :total-pages="pagination.totalPages.value"
        @change="pagination.goToPage"
      />
    </div>

    <!-- Create Purchase Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showCreateModal" class="fixed inset-0 z-50 flex items-center justify-center">
          <div class="fixed inset-0 bg-black/50" @click="showCreateModal = false" />
          <div class="relative bg-white rounded-xl shadow-xl max-w-lg w-full mx-4 p-6 max-h-[90vh] overflow-y-auto">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">New Purchase</h3>

            <div class="space-y-4">
              <div>
                <div class="flex items-center justify-between mb-2">
                  <label class="block text-sm font-medium text-gray-700">Items</label>
                  <button
                    type="button"
                    class="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
                    @click="addItem"
                  >
                    + Add Item
                  </button>
                </div>

                <div
                  v-for="(item, index) in purchaseItems"
                  :key="index"
                  class="flex gap-2 mb-2"
                >
                  <div class="flex-1">
                    <AppSelect
                      v-model="item.productId"
                      :options="productOptions"
                      placeholder="Select product"
                    />
                  </div>
                  <input
                    v-model.number="item.quantity"
                    type="number"
                    min="1"
                    class="w-20 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Qty"
                  />
                  <button
                    v-if="purchaseItems.length > 1"
                    class="text-red-500 hover:text-red-700 px-2"
                    @click="removeItem(index)"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              <div class="space-y-1">
                <label class="block text-sm font-medium text-gray-700">Notes (optional)</label>
                <textarea
                  v-model="purchaseNotes"
                  rows="2"
                  class="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Purchase notes..."
                ></textarea>
              </div>
            </div>

            <div class="flex justify-end gap-3 mt-6 pt-4 border-t">
              <AppButton variant="secondary" @click="showCreateModal = false">Cancel</AppButton>
              <AppButton :loading="createLoading" @click="handleCreatePurchase">New Purchase</AppButton>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </PageWrapper>
</template>

<style scoped>
.modal-enter-active, .modal-leave-active { transition: opacity 0.2s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
</style>
