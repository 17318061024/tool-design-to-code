<script setup lang="ts">
import { ref, computed } from 'vue';

interface Props {
  modelValue?: string;
  placeholder?: string;
  rows?: number;
  autosize?: boolean | { minRows?: number; maxRows?: number };
  disabled?: boolean;
  readonly?: boolean;
  maxlength?: number;
  showCount?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  placeholder: '',
  rows: 4,
  autosize: false,
  disabled: false,
  readonly: false,
  showCount: false,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'change', value: string): void;
  (e: 'input', value: string): void;
}>();

const textareaValue = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
});

function handleInput(event: Event) {
  const target = event.target as HTMLTextAreaElement;
  emit('update:modelValue', target.value);
  emit('input', target.value);
}

function handleChange(event: Event) {
  const target = event.target as HTMLTextAreaElement;
  emit('change', target.value);
}
</script>

<template>
  <div class="my-textarea-wrapper">
    <textarea
      v-model="textareaValue"
      class="my-textarea"
      :placeholder="props.placeholder"
      :rows="props.rows"
      :disabled="props.disabled"
      :readonly="props.readonly"
      :maxlength="props.maxlength"
      @input="handleInput"
      @change="handleChange"
    />
    <span v-if="props.showCount" class="my-textarea-count">
      {{ props.modelValue.length }}{{ props.maxlength ? ` / ${props.maxlength}` : '' }}
    </span>
  </div>
</template>

<style scoped>
.my-textarea-wrapper {
  position: relative;
  width: 100%;
}

.my-textarea {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 14px;
  outline: none;
  resize: vertical;
  transition: all 0.2s;
  font-family: inherit;
  background: #fff;
  color: #333;
}

.my-textarea:focus {
  border-color: #0066ff;
  box-shadow: 0 0 0 2px rgba(0, 102, 255, 0.1);
}

.my-textarea:disabled {
  background: #f5f5f5;
  cursor: not-allowed;
  opacity: 0.6;
}

.my-textarea::placeholder {
  color: #bfbfbf;
}

.my-textarea-count {
  position: absolute;
  bottom: 8px;
  right: 12px;
  font-size: 12px;
  color: #999;
}
</style>
