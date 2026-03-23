<script setup lang="ts">
interface Props {
  type?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger';
  size?: 'small' | 'medium' | 'large';
  defaultText?: string;
}

const props = withDefaults(defineProps<Props>(), {
  type: 'primary',
  size: 'medium',
  defaultText: '文本内容',
});
</script>

<template>
  <span class="my-text" :class="[`my-text-${props.type}`, `my-text-${props.size}`]">
    <slot>{{ props.defaultText }}</slot>
  </span>
</template>

<style scoped>
.my-text {
  display: inline;
  color: #333;
  font-size: 14px;
  line-height: 1.5;
}

/* 类型 */
.my-text-primary {
  color: #333;
}

.my-text-secondary {
  color: #666;
}

.my-text-success {
  color: #52c41a;
}

.my-text-warning {
  color: #faad14;
}

.my-text-danger {
  color: #ff4d4f;
}

/* 尺寸 */
.my-text-small {
  font-size: 12px;
}

.my-text-medium {
  font-size: 14px;
}

.my-text-large {
  font-size: 16px;
}
</style>
