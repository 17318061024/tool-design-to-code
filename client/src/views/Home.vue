<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useDesignStore } from '../stores/designStore';
import DesignInput from '../components/DesignInput.vue';
import CodePreview from '../components/CodePreview.vue';
import LivePreview from '../components/LivePreview.vue';

const store = useDesignStore();
const activeTab = ref<'code' | 'preview'>('code');

// 加载设计规范
onMounted(() => {
  store.loadSkill();
});

// 处理提交
async function handleSubmit(request: string) {
  try {
    await store.generate(request);
    activeTab.value = 'code';
  } catch (e) {
    // 错误已在 store 中处理
  }
}

// 新建
function handleNew() {
  store.clearResult();
}
</script>

<template>
  <div class="home">
    <header class="header">
      <div class="logo">
        <span class="logo-icon">🎨</span>
        <h1>Design to Code</h1>
      </div>
      <p class="subtitle">将设计需求快速转换为 Vue 组件代码</p>
    </header>

    <main class="main">
      <!-- 输入区域 -->
      <section class="input-section">
        <DesignInput @submit="handleSubmit" />
      </section>

      <!-- 结果区域 -->
      <section v-if="store.hasResult" class="result-section">
        <div class="result-tabs">
          <button
            class="tab-btn"
            :class="{ active: activeTab === 'code' }"
            @click="activeTab = 'code'"
          >
            代码
          </button>
          <button
            class="tab-btn"
            :class="{ active: activeTab === 'preview' }"
            @click="activeTab = 'preview'"
          >
            预览
          </button>
          <button class="new-btn" @click="handleNew">
            新建
          </button>
        </div>

        <div class="result-content">
          <CodePreview v-show="activeTab === 'code'" />
          <LivePreview v-show="activeTab === 'preview'" />
        </div>
      </section>
    </main>

    <!-- 底部信息 -->
    <footer class="footer">
      <p>Powered by MiniMax API</p>
    </footer>
  </div>
</template>

<style scoped>
.home {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f7fa;
}

.header {
  text-align: center;
  padding: 40px 20px 24px;
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 8px;
}

.logo-icon {
  font-size: 32px;
}

.logo h1 {
  font-size: 28px;
  font-weight: 700;
  color: #333;
  margin: 0;
}

.subtitle {
  color: #666;
  font-size: 14px;
}

.main {
  flex: 1;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
  padding: 24px;
}

.input-section {
  margin-bottom: 24px;
}

.result-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.result-tabs {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #fff;
  padding: 8px 16px;
  border-radius: 8px;
}

.tab-btn {
  padding: 8px 20px;
  background: transparent;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  transition: all 0.2s;
}

.tab-btn:hover {
  background: #f5f7fa;
  color: #333;
}

.tab-btn.active {
  background: #0066ff;
  color: #fff;
}

.new-btn {
  margin-left: auto;
  padding: 8px 16px;
  background: #f5f7fa;
  border: 1px solid #e5e5e5;
  border-radius: 6px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  transition: all 0.2s;
}

.new-btn:hover {
  background: #e5e5e5;
  color: #333;
}

.result-content {
  height: 600px;
}

.footer {
  text-align: center;
  padding: 16px;
  color: #999;
  font-size: 12px;
}
</style>
