<script setup lang="ts">
import { ref, computed } from 'vue';

interface Props {
  modelValue?: string;
  placeholder?: string;
  type?: 'text' | 'password' | 'email' | 'number' | 'tel';
  disabled?: boolean;
  readonly?: boolean;
  size?: 'small' | 'medium' | 'large';
  prefix?: string;
  suffix?: string;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  placeholder: '请输入内容',
  type: 'text',
  disabled: false,
  readonly: false,
  size: 'medium',
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'focus', event: FocusEvent): void;
  (e: 'blur', event: FocusEvent): void;
  (e: 'change', value: string): void;
  (e: 'input', value: string): void;
}>();

const inputValue = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
});

function handleInput(event: Event) {
  const target = event.target as HTMLInputElement;
  emit('update:modelValue', target.value);
  emit('input', target.value);
}

function handleChange(event: Event) {
  const target = event.target as HTMLInputElement;
  emit('change', target.value);
}

function handleFocus(event: FocusEvent) {
  emit('focus', event);
}

function handleBlur(event: FocusEvent) {
  emit('blur', event);
}
</script>

<template>
  <div class="my-input-wrapper" :class="[`my-input-${props.size}`]">
    <span v-if="props.prefix" class="my-input-prefix">{{ props.prefix }}</span>
    <input
      v-model="inputValue"
      class="my-input"
      :type="props.type"
      :placeholder="props.placeholder"
      :disabled="props.disabled"
      :readonly="props.readonly"
      @input="handleInput"
      @change="handleChange"
      @focus="handleFocus"
      @blur="handleBlur"
    />
    <span v-if="props.suffix" class="my-input-suffix">{{ props.suffix }}</span>
  </div>
</template>

<style scoped>
.my-input-wrapper {
  display: inline-flex;
  align-items: center;
  width: 100%;
}

.my-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 14px;
  outline: none;
  transition: all 0.2s;
  background: #fff;
  color: #333;
}

.my-input:focus {
  border-color: #0066ff;
  box-shadow: 0 0 0 2px rgba(0, 102, 255, 0.1);
}

.my-input:disabled {
  background: #f5f5f5;
  cursor: not-allowed;
  opacity: 0.6;
}

.my-input::placeholder {
  color: #bfbfbf;
}

/* 尺寸 */
.my-input-small .my-input {
  padding: 4px 8px;
  font-size: 12px;
}

.my-input-large .my-input {
  padding: 12px 16px;
  font-size: 16px;
}

/* 前缀后缀 */
.my-input-prefix,
.my-input-suffix {
  display: flex;
  align-items: center;
  color: #666;
  font-size: 14px;
}

.my-input-prefix {
  margin-right: 8px;
}

.my-input-suffix {
  margin-left: 8px;
}
</style>
