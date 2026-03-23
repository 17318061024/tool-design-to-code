<script setup lang="ts">
interface Props {
  label?: string;
  required?: boolean;
  error?: string;
  helpText?: string;
}

const props = withDefaults(defineProps<Props>(), {
  required: false,
});
</script>

<template>
  <div class="my-form-item" :class="{ 'has-error': props.error }">
    <label v-if="props.label" class="my-form-item-label">
      {{ props.label }}
      <span v-if="props.required" class="my-form-item-required">*</span>
    </label>
    <div class="my-form-item-content">
      <slot />
    </div>
    <div v-if="props.error" class="my-form-item-error">{{ props.error }}</div>
    <div v-else-if="props.helpText" class="my-form-item-help">{{ props.helpText }}</div>
  </div>
</template>

<style scoped>
.my-form-item {
  margin-bottom: 16px;
}

.my-form-item-label {
  display: inline-block;
  font-size: 14px;
  color: #333;
  padding-right: 12px;
  line-height: 32px;
}

.my-form-item-required {
  color: #ff4d4f;
  margin-left: 4px;
}

.my-form-item-content {
  display: inline-block;
  flex: 1;
}

.has-error .my-form-item-content :deep(.my-input) {
  border-color: #ff4d4f;
}

.has-error .my-form-item-content :deep(.my-input:focus) {
  box-shadow: 0 0 0 2px rgba(255, 77, 79, 0.1);
}

.my-form-item-error {
  color: #ff4d4f;
  font-size: 12px;
  margin-top: 4px;
}

.my-form-item-help {
  color: #999;
  font-size: 12px;
  margin-top: 4px;
}
</style>
