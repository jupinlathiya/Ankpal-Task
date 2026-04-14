<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  currentPage: number;
  totalPages: number;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  change: [page: number];
}>();

const pages = computed(() => {
  const items: (number | string)[] = [];
  const total = props.totalPages;
  const current = props.currentPage;

  if (total <= 7) {
    for (let i = 1; i <= total; i++) items.push(i);
  } else {
    items.push(1);
    if (current > 3) items.push('...');
    for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) {
      items.push(i);
    }
    if (current < total - 2) items.push('...');
    items.push(total);
  }

  return items;
});
</script>

<template>
  <nav v-if="totalPages > 1" class="flex items-center justify-center gap-1 mt-4">
    <button
      :disabled="currentPage === 1"
      class="px-3 py-1.5 text-sm rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
      @click="emit('change', currentPage - 1)"
    >
      Previous
    </button>
    <template v-for="(page, index) in pages" :key="index">
      <span v-if="page === '...'" class="px-2 text-gray-400">...</span>
      <button
        v-else
        :class="[
          'px-3 py-1.5 text-sm rounded-lg border',
          page === currentPage
            ? 'bg-indigo-600 text-white border-indigo-600'
            : 'border-gray-300 hover:bg-gray-50',
        ]"
        @click="emit('change', page as number)"
      >
        {{ page }}
      </button>
    </template>
    <button
      :disabled="currentPage === totalPages"
      class="px-3 py-1.5 text-sm rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
      @click="emit('change', currentPage + 1)"
    >
      Next
    </button>
  </nav>
</template>
