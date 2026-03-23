<script setup lang="ts">
import { ref, computed } from 'vue';

interface Column {
  title: string;
  dataIndex?: string;
  key?: string;
  width?: number | string;
  align?: 'left' | 'center' | 'right';
}

interface Props {
  columns?: Column[];
  data?: any[];
  rowKey?: string;
  bordered?: boolean;
  striped?: boolean;
  hoverable?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  columns: () => [
    { title: '列1', dataIndex: 'column1', key: 'column1' },
    { title: '列2', dataIndex: 'column2', key: 'column2' },
    { title: '列3', dataIndex: 'column3', key: 'column3' },
  ],
  data: () => [
    { id: 1, column1: '数据1', column2: '数据2', column3: '数据3' },
    { id: 2, column1: '数据4', column2: '数据5', column3: '数据6' },
    { id: 3, column1: '数据7', column2: '数据8', column3: '数据9' },
  ],
  rowKey: 'id',
  bordered: false,
  striped: true,
  hoverable: true,
});

const emit = defineEmits<{
  (e: 'row-click', row: any, index: number): void;
  (e: 'change', pagination: any, filters: any, sorter: any): void;
}>();

function getRowKey(row: any, index: number) {
  return props.rowKey ? row[props.rowKey] : index;
}

function handleRowClick(row: any, index: number) {
  emit('row-click', row, index);
}
</script>

<template>
  <div class="my-table-wrapper">
    <table class="my-table" :class="{ 'is-bordered': props.bordered, 'is-striped': props.striped, 'is-hoverable': props.hoverable }">
      <thead class="my-table-thead">
        <tr>
          <th
            v-for="col in props.columns"
            :key="col.key || col.dataIndex"
            :style="{ textAlign: col.align || 'left', width: col.width }"
            class="my-table-th"
          >
            {{ col.title }}
          </th>
        </tr>
      </thead>
      <tbody class="my-table-tbody">
        <tr
          v-for="(row, index) in props.data"
          :key="getRowKey(row, index)"
          class="my-table-tr"
          @click="handleRowClick(row, index)"
        >
          <td
            v-for="col in props.columns"
            :key="col.key || col.dataIndex"
            :style="{ textAlign: col.align || 'left' }"
            class="my-table-td"
          >
            {{ col.dataIndex ? row[col.dataIndex] : '' }}
          </td>
        </tr>
        <tr v-if="!props.data || props.data.length === 0">
          <td :colspan="props.columns.length" class="my-table-empty">
            暂无数据
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.my-table-wrapper {
  width: 100%;
  overflow-x: auto;
}

.my-table {
  width: 100%;
  border-collapse: collapse;
  background: #fff;
}

.my-table-th,
.my-table-td {
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
  font-size: 14px;
  color: #333;
}

.my-table-th {
  background: #fafafa;
  font-weight: 600;
  text-align: left;
}

.is-bordered .my-table-th,
.is-bordered .my-table-td {
  border: 1px solid #f0f0f0;
}

.is-striped .my-table-tr:nth-child(even) {
  background: #fafafa;
}

.is-hoverable .my-table-tr:hover {
  background: #f5f7fa;
  cursor: pointer;
}

.my-table-empty {
  text-align: center;
  color: #999;
  padding: 48px 16px;
}
</style>
