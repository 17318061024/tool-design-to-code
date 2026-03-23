import { callAI, parseJSONResponse } from '../services/claudeClient.js';
import { analyzeDesignImage } from '../services/imageAnalyzer.js';
import type { DesignElement, DesignTokens } from '../types/index.js';
import skillLoader from '../services/skillLoader.js';

// 设计理解 Agent - 将用户需求解析为结构化设计元素
export class DesignAnalyzer {
  private tokens: DesignTokens;

  constructor(tokens: DesignTokens) {
    this.tokens = tokens;
  }

  // 分析用户需求，生成设计结构
  async analyze(userRequest: string): Promise<DesignElement[]> {
    const systemPrompt = this.buildSystemPrompt();
    const userMessage = this.buildUserMessage(userRequest);

    const response = await callAI(systemPrompt, userMessage);
    const elements = parseJSONResponse<DesignElement[]>(response.content);

    if (!elements || !Array.isArray(elements)) {
      throw new Error('无法解析设计需求，请重试');
    }

    return elements;
  }

  // 从图片分析设计结构
  async analyzeFromImage(imageUrl: string): Promise<DesignElement[]> {
    const result = await analyzeDesignImage(imageUrl, this.tokens);
    return result.elements;
  }

  // 构建系统提示词
  private buildSystemPrompt(): string {
    const tokens = this.tokens;

    return `你是设计理解专家，擅长将用户的文字需求解析为结构化的设计元素。

## 你的任务
分析用户的需求描述，生成对应的 UI 组件结构。

## 设计规范
你必须遵循以下设计规范：
- 主色调: ${tokens.colors.primary.value}
- 文字颜色: ${tokens.colors.text.primary.value}
- 背景色: ${tokens.colors.background.page.value}
- 圆角: ${tokens.borderRadius.medium}
- 间距单位: ${tokens.spacing.unit}px

## 可用的组件类型
${this.getAvailableComponents()}

## 输出格式
请生成 JSON 格式的设计元素数组，格式如下：
[
  {
    "type": "组件类型",
    "props": { "属性名": "属性值" },
    "children": [
      // 子元素
    ]
  }
]

## 规则
1. 根据需求选择合适的组件类型
2. 合理设置组件属性（如类型、尺寸、禁用状态等）
3. 使用 children 实现嵌套结构
4. 确保输出是合法的 JSON`;
  }

  // 构建用户消息
  private buildUserMessage(userRequest: string): string {
    return `请分析以下需求，生成对应的 UI 结构：

需求: ${userRequest}

请生成 JSON 格式的组件结构。`;
  }

  // 获取可用组件列表
  private getAvailableComponents(): string {
    const components = skillLoader.getAvailableComponents();
    return components.map(c => `- ${c}`).join('\n');
  }
}

export default DesignAnalyzer;
