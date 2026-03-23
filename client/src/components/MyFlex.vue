<script setup lang="ts">
interface Props {
  direction?: 'row' | 'column' | 'row-reverse' | 'column-reverse';
  justify?: 'start' | 'end' | 'center' | 'space-between' | 'space-around' | 'space-evenly';
  align?: 'start' | 'end' | 'center' | 'baseline' | 'stretch';
  wrap?: 'nowrap' | 'wrap' | 'wrap-reverse';
  gap?: number | string;
}

const props = withDefaults(defineProps<Props>(), {
  direction: 'row',
  justify: 'start',
  align: 'stretch',
  wrap: 'nowrap',
});

const flexStyle = {
  flexDirection: props.direction,
  justifyContent: getJustifyValue(props.justify),
  alignItems: getAlignValue(props.align),
  flexWrap: props.wrap,
  gap: typeof props.gap === 'number' ? `${props.gap}px` : props.gap,
};

function getJustifyValue(val: string) {
  const map: Record<string, string> = {
    start: 'flex-start',
    end: 'flex-end',
    center: 'center',
    spaceBetween: 'space-between',
    spaceAround: 'space-around',
    spaceEvenly: 'space-evenly',
  };
  return map[val] || val;
}

function getAlignValue(val: string) {
  const map: Record<string, string> = {
    start: 'flex-start',
    end: 'flex-end',
    center: 'center',
    baseline: 'baseline',
    stretch: 'stretch',
  };
  return map[val] || val;
}
</script>

<template>
  <div class="my-flex" :style="flexStyle">
    <slot />
  </div>
</template>

<style scoped>
.my-flex {
  display: flex;
}
</style>
