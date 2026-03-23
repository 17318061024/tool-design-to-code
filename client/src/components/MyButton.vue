<script setup lang="ts">
interface Props {
  type?: 'primary' | 'default' | 'danger' | 'success';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  block?: boolean;
  defaultText?: string;
}

const props = withDefaults(defineProps<Props>(), {
  type: 'primary',
  size: 'medium',
  disabled: false,
  loading: false,
  block: false,
  defaultText: '按钮',
});

const emit = defineEmits<{
  (e: 'click', event: MouseEvent): void;
}>();

function handleClick(event: MouseEvent) {
  if (!props.disabled && !props.loading) {
    emit('click', event);
  }
}
</script>

<template>
  <button
    class="my-button"
    :class="[
      `my-button-${props.type}`,
      `my-button-${props.size}`,
      { 'is-disabled': props.disabled, 'is-loading': props.loading, 'is-block': props.block }
    ]"
    :disabled="props.disabled"
    @click="handleClick"
  >
    <span v-if="props.loading" class="my-button-loading">⏳</span>
    <slot>{{ props.defaultText }}</slot>
  </button>
</template>

<style scoped>
.my-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px 16px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  background: #fff;
  color: #333;
  border-color: #d9d9d9;
}

.my-button:hover {
  opacity: 0.9;
}

.my-button:active {
  transform: scale(0.98);
}

/* 类型 */
.my-button-primary {
  background: #0066ff;
  color: #fff;
  border-color: #0066ff;
}

.my-button-primary:hover {
  background: #0052d9;
  border-color: #0052d9;
}

.my-button-danger {
  background: #ff4d4f;
  color: #fff;
  border-color: #ff4d4f;
}

.my-button-danger:hover {
  background: #ff7875;
  border-color: #ff7875;
}

.my-button-success {
  background: #52c41a;
  color: #fff;
  border-color: #52c41a;
}

.my-button-success:hover {
  background: #73d13d;
  border-color: #73d13d;
}

/* 尺寸 */
.my-button-small {
  padding: 4px 12px;
  font-size: 12px;
}

.my-button-large {
  padding: 12px 24px;
  font-size: 16px;
}

/* 状态 */
.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.is-loading {
  cursor: wait;
}

.is-block {
  width: 100%;
}

.my-button-loading {
  margin-right: 6px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>
