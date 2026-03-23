import axios from 'axios';
import type { GenerateRequest, GenerateResponse, Skill, ComponentMapping } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 120000
});

// 获取设计规范
export async function getSkills(): Promise<Skill> {
  const { data } = await api.get<Skill>('/skills');
  return data;
}

// 获取可用组件列表
export async function getComponents(): Promise<{ components: string[] }> {
  const { data } = await api.get<{ components: string[] }>('/components');
  return data;
}

// 生成页面代码
export async function generateCode(request: GenerateRequest): Promise<GenerateResponse> {
  const { data } = await api.post<GenerateResponse>('/generate', request);
  return data;
}

// 验证组件映射
export async function validateMapping(componentType: string): Promise<ComponentMapping | null> {
  try {
    const { data } = await api.post<ComponentMapping>('/validate-mapping', {
      componentType
    });
    return data;
  } catch {
    return null;
  }
}

export default api;
