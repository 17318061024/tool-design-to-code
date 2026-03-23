<script setup lang="ts">
import { ref, computed } from 'vue';

interface Option {
  label: string;
  value: any;
  disabled?: boolean;
}

interface Props {
  modelValue?: any;
  options?: Option[];
  placeholder?: string;
  disabled?: boolean;
  clearable?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  options: () => [
    { label: '选项1', value: 'option1' },
    { label: '选项2', value: 'option2' },
    { label: '选项3', value: 'option3' },
  ],
  placeholder: '请选择',
  disabled: false,
  clearable: true,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: any): void;
  (e: 'change', value: any): void;
  (e: 'clear'): void;
}>();

const isOpen = ref(false);

const selectedLabel = computed(() => {
  const option = props.options.find(opt => opt.value === props.modelValue);
  return option?.label || props.modelValue;
});

function toggleDropdown() {
  if (!props.disabled) {
    isOpen.value = !isOpen.value;
  }
}

function selectOption(option: Option) {
  if (option.disabled) return;
  emit('update:modelValue', option.value);
  emit('change', option.value);
  isOpen.value = false;
}

function clear(event: Event) {
  event.stopPropagation();
  emit('update:modelValue', '');
  emit('clear');
}

function handleBlur() {
  isOpen.value = false;
}
</script>

<template>
  <div class="my-select" :class="{ 'is-disabled': props.disabled, 'is-open': isOpen }">
    <div class="my-select-input" @click="toggleDropdown" @blur="handleBlur" tabindex="0">
      <span v-if="props.modelValue" class="my-select-value">{{ selectedLabel }}</span>
      <span v-else class="my-select-placeholder">{{ props.placeholder }}</span>
      <span v-if="props.clearable && props.modelValue" class="my-select-clear" @click="clear">×</span>
      <span class="my-select-arrow">▼</span>
    </div>
    <div v-if="isOpen" class="my-select-dropdown">
      <div
        v-for="option in props.options"
        :key="option.value"
        class="my-select-option"
        :class="{
          'is-selected': option.value === props.modelValue,
          'is-disabled': option.disabled
        }"
        @click="selectOption(option)"
      >
        {{ option.label }}
      </div>
      <div v-if="!props.options || props.options.length === 0" class="my-select-empty">
        无数据
      </div>
    </div>
  </div>
</template>

<style scoped>
.my-select {
  position: relative;
  display: inline-block;
  width: 100%;
}

.my-select-input {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
  transition: all 0.2s;
  min-height: 36px;
}

.my-select-input:hover {
  border-color: #0066ff;
}

.my-select.is-open .my-select-input {
  border-color: #0066ff;
}

.is-disabled .my-select-input {
  background: #f5f5f5;
  cursor: not-allowed;
  opacity: 0.6;
}

.my-select-value {
  color: #333;
}

.my-select-placeholder {
  color: #bfbfbf;
}

.my-select-arrow {
  font-size: 10px;
  color: #999;
  transition: transform 0.2s;
}

.is-open .my-select-arrow {
  transform: rotate(180deg);
}

.my-select-clear {
  font-size: 16px;
  color: #999;
  margin-right: 8px;
}

.my-select-clear:hover {
  color: #333;
}

.my-select-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  margin-top: 4px;
  background: #fff;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 100;
  max-height: 200px;
  overflow-y: auto;
}

.my-select-option {
  padding: 8px 12px;
  cursor: pointer;
  transition: background 0.2s;
}

.my-select-option:hover {
  background: #f5f5f5;
}

.my-select-option.is-selected {
  background: #e6f7ff;
  color: #0066ff;
}

.my-select-option.is-disabled {
  color: #ccc;
  cursor: not-allowed;
}

.my-select-empty {
  padding: 12px;
  color: #999;
  text-align: center;
}
</style>
