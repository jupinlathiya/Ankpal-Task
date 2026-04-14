<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';

interface Props {
  modelValue: string | number;
  options: Array<{ value: string | number; label: string }>;
  placeholder?: string;
  label?: string;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'update:modelValue': [value: string | number];
}>();

const isOpen = ref(false);
const selectRef = ref<HTMLElement | null>(null);
const dropdownStyle = ref({ top: '0px', left: '0px', width: '0px' });

const selectedLabel = computed(() => {
  const option = props.options.find(o => o.value === props.modelValue);
  return option ? option.label : (props.placeholder || 'Select option');
});

function toggleDropdown() {
  if (isOpen.value) {
    isOpen.value = false;
  } else {
    updateDropdownPosition();
    isOpen.value = true;
  }
}

function updateDropdownPosition() {
  if (selectRef.value) {
    const rect = selectRef.value.getBoundingClientRect();
    dropdownStyle.value = {
      top: `${rect.bottom + window.scrollY + 4}px`,
      left: `${rect.left + window.scrollX}px`,
      width: `${rect.width}px`
    };
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
  window.addEventListener('scroll', updateDropdownPosition, true);
  window.addEventListener('resize', updateDropdownPosition);
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
  window.removeEventListener('scroll', updateDropdownPosition, true);
  window.removeEventListener('resize', updateDropdownPosition);
});

function handleClickOutside(event: MouseEvent) {
  if (selectRef.value && !selectRef.value.contains(event.target as Node)) {
    isOpen.value = false;
  }
}

function selectOption(value: string | number) {
  emit('update:modelValue', value);
  isOpen.value = false;
}
</script>

<template>
  <div class="space-y-1" ref="selectRef">
    <label v-if="label" class="block text-sm font-medium text-gray-700">
      {{ label }}
    </label>
    <div class="relative">
      <button
        type="button"
        class="relative w-full cursor-default rounded-xl border border-gray-200 bg-white py-2.5 pl-4 pr-10 text-left text-sm font-medium text-gray-700 shadow-sm transition-all duration-200 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 hover:border-gray-300"
        @click="toggleDropdown"
      >
        <span class="block truncate">{{ selectedLabel }}</span>
        <span class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
          <svg
            class="h-4 w-4 text-gray-400 transition-transform duration-200"
            :class="{ 'rotate-180': isOpen }"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
          </svg>
        </span>
      </button>

      <Teleport to="body">
        <transition name="dropdown">
          <div
            v-if="isOpen"
            class="fixed z-[9999] max-h-60 overflow-auto rounded-xl bg-white p-1 text-base shadow-2xl ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm"
            :style="dropdownStyle"
          >
            <div
              v-for="option in options"
              :key="option.value"
              @click="selectOption(option.value)"
              class="relative cursor-pointer select-none rounded-lg py-2.5 pl-4 pr-9 transition-colors duration-150"
              :class="[
                option.value === modelValue
                  ? 'bg-indigo-50 text-indigo-700 font-semibold'
                  : 'text-gray-700 hover:bg-gray-50'
              ]"
            >
              <span class="block truncate">{{ option.label }}</span>
              <span
                v-if="option.value === modelValue"
                class="absolute inset-y-0 right-0 flex items-center pr-3 text-indigo-600"
              >
                <svg class="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                </svg>
              </span>
            </div>
          </div>
        </transition>
      </Teleport>
    </div>
  </div>
</template>

<style scoped>
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
