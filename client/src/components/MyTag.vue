<script setup lang="ts">
interface Props {
  type?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
  size?: 'small' | 'medium';
  closable?: boolean;
  color?: string;
  defaultText?: string;
}

const props = withDefaults(defineProps<Props>(), {
  type: 'default',
  size: 'medium',
  closable: false,
  defaultText: '标签',
});

const emit = defineEmits<{
  (e: 'close'): void;
}>();

function handleClose(event: Event) {
  event.stopPropagation();
  emit('close');
}
</script>

<template>
  <span
    class="my-tag"
    :class="[
      `my-tag-${props.type}`,
      `my-tag-${props.size}`,
      { 'is-closable': props.closable }
    ]"
    :style="props.color ? { backgroundColor: props.color, borderColor: props.color, color: '#fff' } : {}"
  >
    <slot>{{ props.defaultText }}</slot>
    <span v-if="props.closable" class="my-tag-close" @click="handleClose">×</span>
  </span>
</template>

<style scoped>
.my-tag {
  display: inline-flex;
  align-items: center;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  line-height: 1;
  white-space: nowrap;
}

/* 类型 */
.my-tag-default {
  background: #f0f0f0;
  border: 1px solid #d9d9d9;
  color: #666;
}

.my-tag-primary {
  background: #e6f7ff;
  border: 1px solid #91d5ff;
  color: #0066ff;
}

.my-tag-success {
  background: #f6ffed;
  border: 1px solid #b7eb8f;
  color: #52c41a;
}

.my-tag-warning {
  background: #fffbe6;
  border: 1px solid #ffe58f;
  color: #faad14;
}

.my-tag-danger {
  background: #fff2f0;
  border: 1px solid #ffccc7;
  color: #ff4d4f;
}

/* 尺寸 */
.my-tag-small {
  padding: 2px 6px;
  font-size: 11px;
}

.my-tag-medium {
  padding: 4px 8px;
  font-size: 12px;
}

/* 可关闭 */
.is-closable {
  padding-right: 4px;
}

.my-tag-close {
  margin-left: 4px;
  cursor: pointer;
  border-radius: 50%;
  width: 14px;
  height: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  transition: all 0.2s;
}

.my-tag-close:hover {
  background: rgba(0, 0, 0, 0.1);
}
</style>
