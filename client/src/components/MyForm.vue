<script setup lang="ts">
interface Props {
  layout?: 'horizontal' | 'vertical' | 'inline';
  labelWidth?: number | string;
  labelAlign?: 'left' | 'right';
}

const props = withDefaults(defineProps<Props>(), {
  layout: 'horizontal',
  labelAlign: 'right',
});

const formClass = `my-form-${props.layout}`;
</script>

<template>
  <form class="my-form" :class="formClass">
    <slot />
  </form>
</template>

<style scoped>
.my-form {
  width: 100%;
}

.my-form-horizontal {
  /* 默认水平布局 */
}

.my-form-vertical .my-form-item {
  display: block;
}

.my-form-vertical .my-form-item label {
  display: block;
  width: 100%;
  text-align: left;
  margin-bottom: 8px;
}

.my-form-inline {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.my-form-inline :deep(.my-form-item) {
  display: inline-flex;
  margin-bottom: 0;
}
</style>
