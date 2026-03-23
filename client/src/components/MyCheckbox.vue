<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  modelValue?: boolean | any[];
  label?: string;
  value?: any;
  disabled?: boolean;
  indeterminate?: boolean;
  checked?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  disabled: false,
  indeterminate: false,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'change', value: boolean): void;
}>();

const isChecked = computed(() => {
  if (Array.isArray(props.modelValue)) {
    return props.modelValue.includes(props.value);
  }
  return !!props.modelValue;
});

function handleChange() {
  if (props.disabled) return;

  if (Array.isArray(props.modelValue)) {
    const newValue = [...props.modelValue];
    if (isChecked.value) {
      const idx = newValue.indexOf(props.value);
      if (idx > -1) newValue.splice(idx, 1);
    } else {
      newValue.push(props.value);
    }
    emit('update:modelValue', newValue);
    emit('change', newValue);
  } else {
    const newValue = !props.modelValue;
    emit('update:modelValue', newValue);
    emit('change', newValue);
  }
}
</script>

<template>
  <label class="my-checkbox" :class="{ 'is-disabled': props.disabled }">
    <input
      type="checkbox"
      class="my-checkbox-input"
      :checked="isChecked"
      :indeterminate="props.indeterminate"
      :disabled="props.disabled"
      @change="handleChange"
    />
    <span v-if="props.label || $slots.default" class="my-checkbox-label">
      <slot>{{ props.label }}</slot>
    </span>
  </label>
</template>

<style scoped>
.my-checkbox {
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  user-select: none;
}

.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.my-checkbox-input {
  width: 16px;
  height: 16px;
  margin: 0 8px 0 0;
  cursor: pointer;
  accent-color: #0066ff;
}

.is-disabled .my-checkbox-input {
  cursor: not-allowed;
}

.my-checkbox-label {
  font-size: 14px;
  color: #333;
  cursor: pointer;
}

.is-disabled .my-checkbox-label {
  cursor: not-allowed;
}
</style>
