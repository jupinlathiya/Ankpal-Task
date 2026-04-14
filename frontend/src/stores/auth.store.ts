import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import axios from 'axios';
import { authApi } from '@/api/auth.api';
import type { User, LoginRequest, RegisterRequest } from '@/types/auth.types';

export const useAuthStore = defineStore('auth', () => {
  const accessToken = ref<string | null>(null);
  const user = ref<User | null>(null);
  const loading = ref(false);
  const initialized = ref(false);

  const isAuthenticated = computed(() => !!accessToken.value && !!user.value);

  async function init() {
    try {
      console.log('Initiating auth refresh...');
      const response = await axios.post(
        '/api/auth/refresh',
        {},
        { withCredentials: true },
      );
      console.log('Refresh successful:', response.data.data.user?.email);
      accessToken.value = response.data.data.accessToken;
      user.value = response.data.data.user;
    } catch (err) {
      console.error('Refresh failed:', err);
      accessToken.value = null;
      user.value = null;
    }
    initialized.value = true;
  }

  function setAccessToken(token: string) {
    accessToken.value = token;
  }

  async function login(credentials: LoginRequest) {
    loading.value = true;
    try {
      const response = await authApi.login(credentials);
      const { accessToken: token, user: userData } = response.data.data;
      accessToken.value = token;
      user.value = userData;
      return response.data;
    } finally {
      loading.value = false;
    }
  }

  async function register(data: RegisterRequest) {
    loading.value = true;
    try {
      const response = await authApi.register(data);
      const { accessToken: token, user: userData } = response.data.data;
      accessToken.value = token;
      user.value = userData;
      return response.data;
    } finally {
      loading.value = false;
    }
  }

  async function logoutUser() {
    try {
      await authApi.logout();
    } catch {
      // ignore errors on logout
    } finally {
      logout();
    }
  }

  function logout() {
    accessToken.value = null;
    user.value = null;
  }

  const initPromise = init();

  return {
    accessToken,
    user,
    loading,
    initialized,
    isAuthenticated,
    initPromise,
    setAccessToken,
    login,
    register,
    logoutUser,
    logout,
  };
});
