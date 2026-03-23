<script setup lang="ts">
import { ref, watch, onMounted, nextTick } from 'vue';
import { useDesignStore } from '../stores/designStore';

const store = useDesignStore();
const iframeRef = ref<HTMLIFrameElement | null>(null);

// 使用 srcdoc 预览
function updatePreview() {
  if (!iframeRef.value || !store.preview) return;

  nextTick(() => {
    iframeRef.value!.srcdoc = store.preview;
  });
}

watch(() => store.preview, updatePreview);

onMounted(() => {
  if (store.preview) {
    updatePreview();
  }
});
</script>

<template>
  <div class="live-preview">
    <div class="preview-header">
      <h3>页面预览</h3>
      <div class="header-info">
        <span class="preview-tip">实时预览</span>
      </div>
    </div>

    <div class="preview-container">
      <iframe
        v-if="store.preview"
        ref="iframeRef"
        class="preview-iframe"
        sandbox="allow-same-origin"
      ></iframe>
      <div v-else class="empty-state">
        <div class="empty-icon">👁</div>
        <p>生成代码后将显示预览</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.live-preview {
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

.header-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.preview-tip {
  font-size: 12px;
  color: #52c41a;
  background: #f6ffed;
  padding: 4px 8px;
  border-radius: 4px;
}

.preview-container {
  flex: 1;
  background: #f5f7fa;
  min-height: 400px;
}

.preview-iframe {
  width: 100%;
  height: 100%;
  border: none;
  min-height: 500px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  min-height: 400px;
  color: #999;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.empty-state p {
  font-size: 14px;
}
</style>
