<script setup lang="ts">
interface Props {
  title?: string;
  bordered?: boolean;
  hoverable?: boolean;
  padding?: number | string;
}

const props = withDefaults(defineProps<Props>(), {
  bordered: true,
  hoverable: false,
  padding: 16,
});
</script>

<template>
  <div
    class="my-card"
    :class="{ 'is-bordered': props.bordered, 'is-hoverable': props.hoverable }"
    :style="{ padding: typeof props.padding === 'number' ? `${props.padding}px` : props.padding }"
  >
    <div v-if="props.title" class="my-card-header">
      <h3 class="my-card-title">{{ props.title }}</h3>
    </div>
    <div class="my-card-body">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.my-card {
  background: #fff;
  border-radius: 8px;
  transition: all 0.2s;
}

.is-bordered {
  border: 1px solid #f0f0f0;
}

.is-hoverable:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.my-card-header {
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 12px;
}

.my-card-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.my-card-body {
  color: #666;
}
</style>
