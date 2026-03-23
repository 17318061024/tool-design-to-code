<script setup lang="ts">
import { ref, watch, nextTick } from 'vue';
import { useDesignStore } from '../stores/designStore';

const store = useDesignStore();
const codeRef = ref<HTMLPreElement | null>(null);

// 复制功能
const copied = ref(false);

async function copyCode() {
  if (!store.code) return;

  try {
    await navigator.clipboard.writeText(store.code);
    copied.value = true;
    setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch (e) {
    console.error('复制失败:', e);
  }
}

// 下载功能
function downloadCode() {
  if (!store.code) return;

  const blob = new Blob([store.code], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'GeneratedPage.vue';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
</script>

<template>
  <div class="code-preview">
    <div class="preview-header">
      <h3>生成的代码</h3>
      <div class="header-actions">
        <button class="action-btn" @click="copyCode">
          {{ copied ? '✓ 已复制' : '复制代码' }}
        </button>
        <button class="action-btn" @click="downloadCode">
          下载 .vue
        </button>
      </div>
    </div>

    <div class="code-container">
      <pre v-if="store.code" ref="codeRef" class="code-block">{{ store.code }}</pre>
      <div v-else class="empty-state">
        暂无生成的代码
      </div>
    </div>

    <!-- 使用的组件列表 -->
    <div v-if="store.components.length > 0" class="components-used">
      <span class="label">使用组件:</span>
      <span
        v-for="comp in store.components"
        :key="comp"
        class="component-tag"
      >
        {{ comp }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.code-preview {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
  height: 100%;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
}

.preview-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  padding: 6px 12px;
  background: #f5f7fa;
  border: 1px solid #e5e5e5;
  border-radius: 6px;
  font-size: 13px;
  color: #666;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:hover {
  background: #e5e5e5;
  color: #333;
}

.code-container {
  flex: 1;
  overflow: auto;
  background: #1e1e1e;
}

.code-block {
  margin: 0;
  padding: 20px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 13px;
  line-height: 1.6;
  color: #d4d4d4;
  white-space: pre;
  overflow-x: auto;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: #666;
  font-size: 14px;
}

.components-used {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  border-top: 1px solid #f0f0f0;
  flex-wrap: wrap;
}

.label {
  font-size: 13px;
  color: #666;
}

.component-tag {
  display: inline-block;
  padding: 4px 10px;
  background: #e6f7ff;
  border: 1px solid #91d5ff;
  border-radius: 4px;
  font-size: 12px;
  color: #0066ff;
}

/* 代码高亮 */
:deep(.hl-tag) {
  color: #4ec9b0;
}

:deep(.hl-attr) {
  color: #9cdcfe;
}

:deep(.hl-string) {
  color: #ce9178;
}

:deep(.hl-comment) {
  color: #6a9955;
}
</style>
