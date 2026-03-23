<script setup lang="ts">
interface Props {
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  bold?: boolean;
  defaultText?: string;
}

const props = withDefaults(defineProps<Props>(), {
  level: 1,
  bold: true,
  defaultText: '请输入标题',
});
</script>

<template>
  <component
    :is="`h${props.level}`"
    class="my-title"
    :class="[`my-title-h${props.level}`, { 'is-bold': props.bold }]"
  >
    <slot>{{ props.defaultText }}</slot>
  </component>
</template>

<style scoped>
.my-title {
  margin: 0;
  color: #333;
  line-height: 1.4;
}

.my-title-h1 {
  font-size: 32px;
}

.my-title-h2 {
  font-size: 24px;
}

.my-title-h3 {
  font-size: 20px;
}

.my-title-h4 {
  font-size: 16px;
}

.my-title-h5 {
  font-size: 14px;
}

.my-title-h6 {
  font-size: 12px;
}

.is-bold {
  font-weight: 600;
}
</style>
