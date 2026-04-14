import { computed } from 'vue';
import { useAuthStore } from '@/stores/auth.store';
import { useRouter } from 'vue-router';

export function useAuth() {
  const authStore = useAuthStore();
  const router = useRouter();

  const isAuthenticated = computed(() => authStore.isAuthenticated);
  const user = computed(() => authStore.user);
  const isAdmin = computed(() => authStore.user?.role === 'admin');

  const logout = async () => {
    await authStore.logoutUser();
    router.push('/login');
  };

  return { isAuthenticated, user, isAdmin, logout };
}
