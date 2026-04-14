<script setup lang="ts">
import { ref } from 'vue';
import { useAuth } from '@/composables/useAuth';
import AppModal from '@/components/common/AppModal.vue';

const { user, logout } = useAuth();
const showLogoutModal = ref(false);

function handleLogout() {
  showLogoutModal.value = false;
  logout();
}
</script>

<template>
  <header class="fixed top-0 right-0 left-64 z-30 bg-white border-b border-gray-200 h-16">
    <div class="flex items-center justify-between h-full px-6">
      <h2 class="text-lg font-semibold text-gray-800">
        <slot name="title" />
      </h2>

      <div class="flex items-center gap-4">
        <div class="text-right">
          <p class="text-sm font-medium text-gray-700">{{ user?.name }}</p>
          <p class="text-xs text-gray-500 capitalize">{{ user?.role }}</p>
        </div>
        <div class="w-9 h-9 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-semibold text-sm">
          {{ user?.name?.charAt(0)?.toUpperCase() }}
        </div>
        <button
          class="text-gray-400 hover:text-gray-600 transition-colors"
          title="Logout"
          @click="showLogoutModal = true"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
        </button>
      </div>
    </div>

    <AppModal
      :show="showLogoutModal"
      title="Logout Confirmation"
      confirm-text="Logout"
      confirm-variant="danger"
      @close="showLogoutModal = false"
      @confirm="handleLogout"
    >
      Are you sure you want to log out of your account?
    </AppModal>
  </header>
</template>
