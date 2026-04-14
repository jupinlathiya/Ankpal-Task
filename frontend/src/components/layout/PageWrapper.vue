<script setup lang="ts">
interface Props {
  title: string;
}

defineProps<Props>();
</script>

<template>
  <div>
    <div class="mb-6 flex items-center justify-between">
      <h1 class="text-2xl font-bold text-gray-900">{{ title }}</h1>
      <div>
        <slot name="actions" />
      </div>
    </div>
    <slot />
  </div>
</template>
