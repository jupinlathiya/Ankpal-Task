<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useInventoryStore } from '@/stores/inventory.store';
import { useToast } from '@/composables/useToast';
import PageWrapper from '@/components/layout/PageWrapper.vue';
import AppButton from '@/components/common/AppButton.vue';
import AppInput from '@/components/common/AppInput.vue';
import AppSelect from '@/components/common/AppSelect.vue';

const route = useRoute();
const router = useRouter();
const inventoryStore = useInventoryStore();
const toast = useToast();

const isEdit = computed(() => !!route.params.id);
const productId = computed(() => route.params.id as string);
const loading = ref(false);

const form = ref({
  name: '',
  sku: '',
  description: '',
  category: '',
  unitPrice: 0,
  initialStock: 0,
  lowStockThreshold: 10,
});

const categoryOptions = [
  { value: 'Electronics', label: 'Electronics' },
  { value: 'Office Supplies', label: 'Office Supplies' },
  { value: 'Furniture', label: 'Furniture' },
];

async function loadProduct() {
  if (!isEdit.value) return;
  try {
    const product = await inventoryStore.fetchProduct(productId.value);
    if (product) {
      form.value.name = product.name;
      form.value.sku = product.sku;
      form.value.description = product.description || '';
      form.value.category = product.category;
      form.value.unitPrice = Number(product.unitPrice);
      form.value.lowStockThreshold = product.stock?.lowStockThreshold || 10;
      form.value.initialStock = product.stock?.quantity || 0;
    }
  } catch {
    toast.error('Failed to load product');
    router.push('/products');
  }
}

async function handleSubmit() {
  loading.value = true;
  try {
    if (isEdit.value) {
      await inventoryStore.updateProduct(productId.value, {
        name: form.value.name,
        description: form.value.description || undefined,
        category: form.value.category,
        unitPrice: Number(form.value.unitPrice),
        lowStockThreshold: Number(form.value.lowStockThreshold),
      });
      toast.success('Product updated successfully');
    } else {
      await inventoryStore.createProduct({
        name: form.value.name,
        sku: form.value.sku,
        description: form.value.description || undefined,
        category: form.value.category,
        unitPrice: Number(form.value.unitPrice),
        initialStock: Number(form.value.initialStock),
        lowStockThreshold: Number(form.value.lowStockThreshold),
      });
      toast.success('Product added successfully');
    }
    router.push('/products');
  } catch (err: any) {
    toast.error(err.response?.data?.message || 'Failed to save product');
  } finally {
    loading.value = false;
  }
}

onMounted(loadProduct);
</script>

<template>
  <PageWrapper :title="isEdit ? 'Edit Product' : 'New Product'">
    <div class="w-full">
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <form @submit.prevent="handleSubmit" class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AppInput
            v-model="form.name"
            label="Product Name"
            placeholder="Enter product name"
          />

          <AppInput
            v-model="form.sku"
            label="SKU"
            placeholder="e.g., ELEC-001"
            :disabled="isEdit"
          />

          <AppSelect
            v-model="form.category"
            label="Category"
            :options="categoryOptions"
            placeholder="Select a category"
          />

          <AppInput
            v-model="form.unitPrice"
            label="Unit Price"
            type="number"
            prefix="₹"
            placeholder="0.00"
          />

          <AppInput
            v-if="!isEdit"
            v-model="form.initialStock"
            label="Initial Stock"
            type="number"
            placeholder="0"
          />
          
          <AppInput
            v-model="form.lowStockThreshold"
            label="Low Stock Threshold"
            type="number"
            placeholder="10"
          />

          <div class="space-y-1 md:col-span-2">
            <label class="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              v-model="form.description"
              rows="3"
              class="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Optional product description"
            ></textarea>
          </div>

          <div class="flex gap-3 pt-4 md:col-span-2 border-t">
            <AppButton type="submit" :loading="loading">
              {{ isEdit ? 'Update Product' : 'Add Product' }}
            </AppButton>
            <AppButton variant="secondary" @click="router.push('/products')">
              Cancel
            </AppButton>
          </div>
        </form>
      </div>
    </div>
  </PageWrapper>
</template>
