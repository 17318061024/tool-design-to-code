<script setup lang="ts">
interface Props {
  direction?: 'horizontal' | 'vertical';
  dashed?: boolean;
  plain?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  direction: 'horizontal',
  dashed: false,
  plain: false,
});
</script>

<template>
  <div
    class="my-divider"
    :class="[
      `my-divider-${props.direction}`,
      { 'is-dashed': props.dashed, 'is-plain': props.plain }
    ]"
  >
    <span v-if="$slots.default && props.direction === 'horizontal'" class="my-divider-inner-text">
      <slot />
    </span>
  </div>
</template>

<style scoped>
.my-divider {
  background: #f0f0f0;
}

.my-divider-horizontal {
  display: block;
  height: 1px;
  width: 100%;
  margin: 16px 0;
}

.my-divider-vertical {
  display: inline-block;
  width: 1px;
  height: 1em;
  margin: 0 8px;
  vertical-align: middle;
  position: relative;
  top: -0.06em;
}

.is-dashed {
  background: none;
  border-top: 1px dashed #f0f0f0;
}

.is-plain {
  font-size: 12px;
  color: #999;
}

.my-divider-inner-text {
  display: inline-block;
  padding: 0 10px;
  background: #fff;
  color: #999;
  font-size: 12px;
  position: relative;
  top: -10px;
}
</style>
