import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/auth/LoginView.vue'),
      meta: { public: true },
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('@/views/auth/RegisterView.vue'),
      meta: { public: true },
    },
    {
      path: '/',
      redirect: '/dashboard',
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: () => import('@/views/dashboard/DashboardView.vue'),
    },
    {
      path: '/products',
      name: 'products',
      component: () => import('@/views/inventory/ProductListView.vue'),
    },
    {
      path: '/products/new',
      name: 'product-create',
      component: () => import('@/views/inventory/ProductFormView.vue'),
    },
    {
      path: '/products/:id/edit',
      name: 'product-edit',
      component: () => import('@/views/inventory/ProductFormView.vue'),
    },
    {
      path: '/sales',
      name: 'sales',
      component: () => import('@/views/sales/SalesListView.vue'),
    },
    {
      path: '/sales/:id',
      name: 'sale-detail',
      component: () => import('@/views/sales/SaleDetailView.vue'),
    },
    {
      path: '/purchases',
      name: 'purchases',
      component: () => import('@/views/purchases/PurchasesListView.vue'),
    },
    {
      path: '/purchases/:id',
      name: 'purchase-detail',
      component: () => import('@/views/purchases/PurchaseDetailView.vue'),
    },
  ],
});

router.beforeEach(async (to, _from, next) => {
  const authStore = useAuthStore();

  if (!authStore.initialized) {
    await authStore.initPromise;
  }

  if (!to.meta.public && !authStore.isAuthenticated) {
    next('/login');
  } else if (to.meta.public && authStore.isAuthenticated && (to.name === 'login' || to.name === 'register')) {
    next('/dashboard');
  } else {
    next();
  }
});

export default router;
