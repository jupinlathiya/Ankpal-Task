<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import AppSidebar from '@/components/layout/AppSidebar.vue';
import AppNavbar from '@/components/layout/AppNavbar.vue';
import AppToast from '@/components/common/AppToast.vue';

const route = useRoute();
const authStore = useAuthStore();

const isAuthPage = computed(() => {
  return route.meta.public === true;
});
</script>

<template>
  <div class="min-h-screen">
    <template v-if="!isAuthPage && authStore.isAuthenticated">
      <div class="flex">
        <AppSidebar />
        <div class="flex-1 ml-64">
          <AppNavbar />
          <main class="p-6 mt-16">
            <router-view />
          </main>
        </div>
      </div>
    </template>
    <template v-else>
      <router-view />
    </template>
    <AppToast />
  </div>
</template>
