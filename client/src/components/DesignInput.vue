<script setup lang="ts">
import { ref } from 'vue';
import { useDesignStore } from '../stores/designStore';

const emit = defineEmits<{
  (e: 'submit', request: string, imageBase64?: string): void;
}>();

const store = useDesignStore();
const request = ref('');
const activeTab = ref<'text' | 'image'>('text');
const imageFile = ref<File | null>(null);
const imagePreview = ref('');
const imageLoading = ref(false);

function handleSubmit() {
  if (activeTab.value === 'text') {
    if (!request.value.trim()) return;
    emit('submit', request.value);
  } else {
    if (!imageFile.value) return;
    imageLoading.value = true;

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      emit('submit', '根据上传的图片生成页面', base64);
      imageLoading.value = false;
    };
    reader.readAsDataURL(imageFile.value);
  }
}

function handleImageSelect(event: Event) {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files[0]) {
    imageFile.value = input.files[0];
    const reader = new FileReader();
    reader.onload = (e) => {
      imagePreview.value = e.target?.result as string;
    };
    reader.readAsDataURL(imageFile.value);
  }
}

function clearImage() {
  imageFile.value = null;
  imagePreview.value = '';
}
</script>

<template>
  <div class="design-input">
    <!-- Tab 切换 -->
    <div class="tabs">
      <button
        class="tab"
        :class="{ active: activeTab === 'text' }"
        @click="activeTab = 'text'"
      >
        📝 文字描述
      </button>
      <button
        class="tab"
        :class="{ active: activeTab === 'image' }"
        @click="activeTab = 'image'"
      >
        🖼️ 上传图片
      </button>
    </div>

    <!-- 文字输入 -->
    <div v-show="activeTab === 'text'" class="tab-content">
      <div class="input-header">
        <h2>描述你的需求</h2>
        <p>用自然语言描述你想要生成的页面，例如：</p>
        <ul class="examples">
          <li @click="request = '生成一个用户管理页面，包含搜索栏、用户表格，分页'">"生成一个用户管理页面，包含搜索栏、用户表格，分页"</li>
          <li @click="request = '创建一个登录页面，包含用户名密码输入框和登录按钮'">"创建一个登录页面，包含用户名密码输入框和登录按钮"</li>
          <li @click="request = '设计一个产品列表页面，有筛选条件和商品卡片'">"设计一个产品列表页面，有筛选条件和商品卡片"</li>
        </ul>
      </div>

      <div class="input-body">
        <textarea
          v-model="request"
          class="request-textarea"
          placeholder="在这里描述你的需求..."
          :disabled="store.loading"
          @keydown.ctrl.enter="handleSubmit"
        ></textarea>

        <div class="input-actions">
          <button
            type="button"
            class="submit-btn"
            :disabled="!request.trim() || store.loading"
            @click="handleSubmit"
          >
            <span v-if="store.loading" class="loading-spinner"></span>
            {{ store.loading ? '生成中...' : '生成代码' }}
          </button>
        </div>
      </div>
    </div>

    <!-- 图片上传 -->
    <div v-show="activeTab === 'image'" class="tab-content">
      <div class="input-header">
        <h2>上传设计稿</h2>
        <p>上传设计稿图片，AI 将识别设计元素并生成代码（开发中）</p>
      </div>

      <div class="image-upload-area" @click="$refs.fileInput.click()">
        <input
          ref="fileInput"
          type="file"
          accept="image/*"
          style="display: none"
          @change="handleImageSelect"
        >
        <div v-if="imagePreview" class="image-preview">
          <img :src="imagePreview" alt="预览" />
          <button class="clear-btn" @click.stop="clearImage">×</button>
        </div>
        <div v-else class="upload-placeholder">
          <div class="upload-icon">🖼️</div>
          <p>点击或拖拽图片到这里</p>
          <p class="upload-hint">支持 PNG、JPG 格式</p>
        </div>
      </div>

      <div class="input-actions">
        <button
          class="submit-btn"
          :disabled="!imageFile || store.loading || imageLoading"
          @click="handleSubmit"
        >
          <span v-if="imageLoading || store.loading" class="loading-spinner"></span>
          {{ imageLoading ? '识别中...' : store.loading ? '生成中...' : '生成代码' }}
        </button>
      </div>

      <div class="coming-soon-badge">🚧 图片识别功能开发中</div>
    </div>

    <div v-if="store.error" class="error-message">
      {{ store.error }}
    </div>
  </div>
</template>

<style scoped>
.design-input {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
  padding-bottom: 12px;
}

.tab {
  padding: 8px 16px;
  background: none;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  transition: all 0.2s;
}

.tab:hover {
  background: #f5f7fa;
}

.tab.active {
  background: #e6f7ff;
  color: #0066ff;
  font-weight: 500;
}

.tab-content {
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.input-header {
  margin-bottom: 20px;
}

.input-header h2 {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.input-header p {
  color: #666;
  font-size: 14px;
  margin-bottom: 12px;
}

.examples {
  list-style: none;
  padding: 0;
  margin: 0;
}

.examples li {
  color: #0066ff;
  font-size: 13px;
  padding: 6px 0;
  cursor: pointer;
  transition: color 0.2s;
}

.examples li:hover {
  color: #0052d9;
}

.input-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.request-textarea {
  width: 100%;
  min-height: 160px;
  padding: 16px;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  font-size: 14px;
  line-height: 1.6;
  resize: vertical;
  transition: border-color 0.2s;
  font-family: inherit;
}

.request-textarea:focus {
  outline: none;
  border-color: #0066ff;
}

.request-textarea:disabled {
  background: #f5f7fa;
  cursor: not-allowed;
}

.input-actions {
  display: flex;
  justify-content: flex-end;
}

.submit-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 24px;
  background: #0066ff;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s;
}

.submit-btn:hover:not(:disabled) {
  background: #0052d9;
}

.submit-btn:disabled {
  background: #b3b3b3;
  cursor: not-allowed;
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.error-message {
  margin-top: 16px;
  padding: 12px 16px;
  background: #fff2f0;
  border: 1px solid #ffccc7;
  border-radius: 6px;
  color: #ff4d4f;
  font-size: 14px;
}

/* 图片上传样式 */
.image-upload-area {
  border: 2px dashed #e5e5e5;
  border-radius: 8px;
  padding: 40px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  margin-bottom: 16px;
}

.image-upload-area:hover {
  border-color: #0066ff;
  background: #fafafa;
}

.image-preview {
  position: relative;
  display: inline-block;
}

.image-preview img {
  max-width: 100%;
  max-height: 300px;
  border-radius: 4px;
}

.clear-btn {
  position: absolute;
  top: -10px;
  right: -10px;
  width: 24px;
  height: 24px;
  background: #ff4d4f;
  color: #fff;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
}

.upload-placeholder {
  color: #999;
}

.upload-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.upload-hint {
  font-size: 12px;
  color: #bbb;
}

.coming-soon-badge {
  display: inline-block;
  margin-top: 12px;
  padding: 6px 12px;
  background: #fff7e6;
  border: 1px solid #ffd591;
  border-radius: 4px;
  font-size: 12px;
  color: #d46b08;
}
</style>
