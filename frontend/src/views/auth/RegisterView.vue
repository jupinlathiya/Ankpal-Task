<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import AppButton from '@/components/common/AppButton.vue';
import AppInput from '@/components/common/AppInput.vue';

const router = useRouter();
const authStore = useAuthStore();

const name = ref('');
const email = ref('');
const password = ref('');
const confirmPassword = ref('');
const error = ref('');
const loading = ref(false);

const passwordError = computed(() => {
  if (confirmPassword.value && password.value !== confirmPassword.value) {
    return 'Passwords do not match';
  }
  return '';
});

const isValid = computed(() => {
  return (
    name.value.trim() &&
    email.value.trim() &&
    password.value.length >= 6 &&
    password.value === confirmPassword.value
  );
});

async function handleRegister() {
  if (!isValid.value) return;
  error.value = '';
  loading.value = true;
  try {
    await authStore.register({
      name: name.value,
      email: email.value,
      password: password.value,
    });
    router.push('/dashboard');
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Registration failed. Please try again.';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-100 px-4">
    <div class="w-full max-w-md">
      <div class="bg-white rounded-2xl shadow-lg p-8">
        <div class="text-center mb-8">
          <div class="w-14 h-14 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl mx-auto mb-4">
            IM
          </div>
          <h1 class="text-2xl font-bold text-gray-900">Create Account</h1>
          <p class="text-gray-500 text-sm mt-1">Sign up to get started</p>
        </div>

        <div
          v-if="error"
          class="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm"
        >
          {{ error }}
        </div>

        <form @submit.prevent="handleRegister" class="space-y-4">
          <AppInput
            v-model="name"
            label="Full Name"
            placeholder="John Doe"
          />
          <AppInput
            v-model="email"
            label="Email"
            type="email"
            placeholder="john@example.com"
          />
          <AppInput
            v-model="password"
            label="Password"
            type="password"
            placeholder="Minimum 6 characters"
          />
          <AppInput
            v-model="confirmPassword"
            label="Confirm Password"
            type="password"
            placeholder="Re-enter your password"
            :error="passwordError"
          />
          <AppButton
            type="submit"
            :loading="loading"
            :disabled="!isValid"
            class="w-full"
          >
            Create Account
          </AppButton>
        </form>

        <p class="mt-6 text-center text-sm text-gray-500">
          Already have an account?
          <router-link to="/login" class="text-indigo-600 hover:text-indigo-500 font-medium">
            Sign in
          </router-link>
        </p>
      </div>
    </div>
  </div>
</template>
