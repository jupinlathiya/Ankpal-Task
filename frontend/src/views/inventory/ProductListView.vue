<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useInventoryStore } from '@/stores/inventory.store';
import { useToast } from '@/composables/useToast';
import { usePagination } from '@/composables/usePagination';
import { formatCurrency } from '@/utils/formatCurrency';
import PageWrapper from '@/components/layout/PageWrapper.vue';
import AppButton from '@/components/common/AppButton.vue';
import AppInput from '@/components/common/AppInput.vue';
import AppTable from '@/components/common/AppTable.vue';
import AppBadge from '@/components/common/AppBadge.vue';
import AppModal from '@/components/common/AppModal.vue';
import AppSelect from '@/components/common/AppSelect.vue';
import AppPagination from '@/components/common/AppPagination.vue';

const router = useRouter();
const inventoryStore = useInventoryStore();
const toast = useToast();
const pagination = usePagination();

const search = ref('');
const category = ref('');
const deleteModal = ref(false);
const productToDelete = ref<string | null>(null);

const categories = [
  { value: '', label: 'All Categories' },
  { value: 'Electronics', label: 'Electronics' },
  { value: 'Office Supplies', label: 'Office Supplies' },
  { value: 'Furniture', label: 'Furniture' },
];

let debounceTimer: ReturnType<typeof setTimeout>;

const columns = [
  { key: 'name', label: 'Product' },
  { key: 'sku', label: 'SKU' },
  { key: 'category', label: 'Category' },
  { key: 'unitPrice', label: 'Price' },
  { key: 'stock', label: 'Stock' },
  { key: 'actions', label: 'Actions' },
];

async function loadProducts() {
  await inventoryStore.fetchProducts({
    page: pagination.page.value,
    limit: pagination.limit.value,
    search: search.value || undefined,
    category: category.value || undefined,
  });
  if (inventoryStore.meta) {
    pagination.setMeta(inventoryStore.meta);
  }
}

function handleSearch() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    pagination.page.value = 1;
    loadProducts();
  }, 300);
}

function confirmDelete(id: string) {
  productToDelete.value = id;
  deleteModal.value = true;
}

async function handleDelete() {
  if (!productToDelete.value) return;
  try {
    await inventoryStore.deleteProduct(productToDelete.value);
    toast.success('Product deleted successfully');
    loadProducts();
  } catch {
    toast.error('Failed to delete product');
  } finally {
    deleteModal.value = false;
    productToDelete.value = null;
  }
}

function getStockBadgeColor(product: any): 'green' | 'yellow' | 'red' {
  if (!product.stock) return 'red';
  if (product.stock.quantity <= 0) return 'red';
  if (product.stock.quantity <= product.stock.lowStockThreshold) return 'yellow';
  return 'green';
}

watch(() => pagination.page.value, loadProducts);
watch(() => category.value, () => {
  pagination.page.value = 1;
  loadProducts();
});

onMounted(loadProducts);
</script>

<template>
  <PageWrapper title="Products">
    <template #actions>
      <AppButton @click="router.push('/products/new')">
        + Add Product
      </AppButton>
    </template>

    <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div class="flex flex-col sm:flex-row gap-4 mb-6">
        <div class="flex-1">
          <AppInput
            v-model="search"
            placeholder="Search products by name or SKU..."
            @input="handleSearch"
          />
        </div>
        <div class="w-48">
          <AppSelect
            v-model="category"
            :options="categories"
          />
        </div>
      </div>

      <AppTable :columns="columns" :data="inventoryStore.products" :loading="inventoryStore.loading">
        <template #name="{ row }">
          <div>
            <p class="font-medium text-gray-900">{{ row.name }}</p>
            <p v-if="row.description" class="text-xs text-gray-500 truncate max-w-xs">{{ row.description }}</p>
          </div>
        </template>
        <template #unitPrice="{ row }">
          {{ formatCurrency(row.unitPrice) }}
        </template>
        <template #stock="{ row }">
          <AppBadge :color="getStockBadgeColor(row)">
            {{ row.stock?.quantity ?? 0 }} units
          </AppBadge>
        </template>
        <template #actions="{ row }">
          <div class="flex gap-2">
            <button
              class="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
              @click="router.push(`/products/${row.id}/edit`)"
            >
              Edit
            </button>
            <button
              class="text-red-600 hover:text-red-800 text-sm font-medium"
              @click="confirmDelete(row.id)"
            >
              Delete
            </button>
          </div>
        </template>
      </AppTable>

      <AppPagination
        :current-page="pagination.page.value"
        :total-pages="pagination.totalPages.value"
        @change="pagination.goToPage"
      />
    </div>

    <AppModal
      :show="deleteModal"
      title="Delete Product"
      confirm-text="Delete"
      confirm-variant="danger"
      @close="deleteModal = false"
      @confirm="handleDelete"
    >
      Are you sure you want to delete this product? This action cannot be undone.
    </AppModal>
  </PageWrapper>
</template>
