<script setup lang="ts">
import { ref, computed } from 'vue';

interface Props {
  current?: number;
  pageSize?: number;
  total?: number;
  showSizeChanger?: boolean;
  showTotal?: boolean;
  pageSizeOptions?: number[];
}

const props = withDefaults(defineProps<Props>(), {
  current: 1,
  pageSize: 10,
  total: 50,
  showSizeChanger: true,
  showTotal: true,
  pageSizeOptions: () => [10, 20, 50, 100],
});

const emit = defineEmits<{
  (e: 'update:current', page: number): void;
  (e: 'update:pageSize', size: number): void;
  (e: 'change', page: number, pageSize: number): void;
}>();

const currentPage = computed({
  get: () => props.current,
  set: (val) => emit('update:current', val),
});

const pageSize = computed({
  get: () => props.pageSize,
  set: (val) => emit('update:pageSize', val),
});

const totalPages = computed(() => Math.ceil(props.total / props.pageSize));

const visiblePages = computed(() => {
  const pages: number[] = [];
  const total = totalPages.value;
  const current = currentPage.value;

  if (total <= 7) {
    for (let i = 1; i <= total; i++) pages.push(i);
  } else {
    if (current <= 3) {
      for (let i = 1; i <= 5; i++) pages.push(i);
    } else if (current >= total - 2) {
      for (let i = total - 4; i <= total; i++) pages.push(i);
    } else {
      for (let i = current - 2; i <= current + 2; i++) pages.push(i);
    }
  }

  return pages;
});

function handlePageChange(page: number) {
  if (page < 1 || page > totalPages.value || page === currentPage.value) return;
  currentPage.value = page;
  emit('change', page, pageSize.value);
}

function handlePageSizeChange(event: Event) {
  const target = event.target as HTMLSelectElement;
  const newSize = parseInt(target.value);
  pageSize.value = newSize;
  emit('update:pageSize', newSize);
  emit('change', 1, newSize);
}
</script>

<template>
  <div class="my-pagination">
    <div class="my-pagination-info">
      <span v-if="props.showTotal" class="my-pagination-total">
        共 {{ props.total }} 条
      </span>
    </div>
    <div class="my-pagination-list">
      <button
        class="my-pagination-prev"
        :disabled="currentPage <= 1"
        @click="handlePageChange(currentPage - 1)"
      >
        ‹
      </button>

      <template v-for="page in visiblePages" :key="page">
        <span v-if="page === currentPage - 3 && page > 1" class="my-pagination-ellipsis">...</span>
        <button
          v-if="page > 0 && page <= totalPages"
          class="my-pagination-item"
          :class="{ active: page === currentPage }"
          @click="handlePageChange(page)"
        >
          {{ page }}
        </button>
        <span v-if="page === currentPage + 3 && page < totalPages" class="my-pagination-ellipsis">...</span>
      </template>

      <button
        class="my-pagination-next"
        :disabled="currentPage >= totalPages"
        @click="handlePageChange(currentPage + 1)"
      >
        ›
      </button>
    </div>
    <div v-if="props.showSizeChanger" class="my-pagination-size-changer">
      <select :value="pageSize" @change="handlePageSizeChange">
        <option v-for="size in props.pageSizeOptions" :key="size" :value="size">
          {{ size }} 条/页
        </option>
      </select>
    </div>
  </div>
</template>

<style scoped>
.my-pagination {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 0;
}

.my-pagination-info {
  color: #666;
  font-size: 14px;
}

.my-pagination-list {
  display: flex;
  align-items: center;
  gap: 4px;
}

.my-pagination-prev,
.my-pagination-next,
.my-pagination-item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 32px;
  height: 32px;
  padding: 0 8px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  background: #fff;
  color: #333;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.my-pagination-prev:hover,
.my-pagination-next:hover,
.my-pagination-item:hover {
  border-color: #0066ff;
  color: #0066ff;
}

.my-pagination-item.active {
  background: #0066ff;
  border-color: #0066ff;
  color: #fff;
}

.my-pagination-prev:disabled,
.my-pagination-next:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.my-pagination-ellipsis {
  color: #999;
  padding: 0 4px;
}

.my-pagination-size-changer select {
  padding: 4px 8px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 14px;
  outline: none;
  cursor: pointer;
}
</style>
