import { ref, computed } from 'vue';

export function usePagination(initialLimit = 10) {
  const page = ref(1);
  const limit = ref(initialLimit);
  const total = ref(0);

  const totalPages = computed(() => Math.ceil(total.value / limit.value) || 1);

  const setMeta = (meta: { page: number; limit: number; total: number; totalPages: number }) => {
    page.value = meta.page;
    limit.value = meta.limit;
    total.value = meta.total;
  };

  const goToPage = (p: number) => {
    if (p >= 1 && p <= totalPages.value) {
      page.value = p;
    }
  };

  const nextPage = () => goToPage(page.value + 1);
  const prevPage = () => goToPage(page.value - 1);

  return { page, limit, total, totalPages, setMeta, goToPage, nextPage, prevPage };
}
