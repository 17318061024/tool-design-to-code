import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { GenerateResponse, Skill } from '../types';
import { getSkills, generateCode } from '../api';

export const useDesignStore = defineStore('design', () => {
  // 状态
  const loading = ref(false);
  const error = ref<string | null>(null);
  const skill = ref<Skill | null>(null);
  const generatedCode = ref<GenerateResponse | null>(null);
  const userRequest = ref('');

  // 计算属性
  const hasResult = computed(() => !!generatedCode.value);
  const code = computed(() => generatedCode.value?.code || '');
  const preview = computed(() => generatedCode.value?.preview || '');
  const components = computed(() => generatedCode.value?.components || []);
  const tokens = computed(() => generatedCode.value?.tokens);

  // 加载设计规范
  async function loadSkill() {
    try {
      skill.value = await getSkills();
    } catch (e: any) {
      console.error('加载设计规范失败:', e);
    }
  }

  // 生成代码
  async function generate(req: string) {
    loading.value = true;
    error.value = null;
    userRequest.value = req;

    try {
      const result = await generateCode({ userRequest: req });
      generatedCode.value = result;
    } catch (e: any) {
      error.value = e.message || '生成失败，请重试';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  // 清空结果
  function clearResult() {
    generatedCode.value = null;
    error.value = null;
    userRequest.value = '';
  }

  return {
    // 状态
    loading,
    error,
    skill,
    generatedCode,
    userRequest,
    // 计算属性
    hasResult,
    code,
    preview,
    components,
    tokens,
    // 方法
    loadSkill,
    generate,
    clearResult
  };
});
