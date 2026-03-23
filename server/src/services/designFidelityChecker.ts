import { callAI } from './claudeClient.js';
import type { DesignElement, DesignTokens } from '../types/index.js';

// 检测结果
export interface FidelityResult {
  score: number; // 0-100 还原度评分
  issues: FidelityIssue[];
  suggestions: string[];
}

// 问题项
export interface FidelityIssue {
  type: 'missing' | 'incorrect' | 'incomplete';
  severity: 'high' | 'medium' | 'low';
  description: string;
  element?: string;
  suggestion: string;
}

// 检测设计还原度
export async function checkDesignFidelity(
  originalElements: DesignElement[],
  generatedElements: DesignElement[],
  tokens: DesignTokens
): Promise<FidelityResult> {
  const systemPrompt = buildFidelityCheckPrompt(tokens);

  const userMessage = buildFidelityCheckMessage(originalElements, generatedElements);

  try {
    const response = await callAI(systemPrompt, userMessage, {
      maxTokens: 4096,
      temperature: 0.3
    });

    // 解析 AI 返回的检测结果
    const result = parseFidelityResponse(response.content);

    return result;
  } catch (error) {
    console.error('设计还原度检测失败:', error);
    return {
      score: 0,
      issues: [{
        type: 'incomplete',
        severity: 'high',
        description: '检测失败',
        suggestion: '请重试或手动检查'
      }],
      suggestions: ['请重试检测']
    };
  }
}

// 构建检测提示词
function buildFidelityCheckPrompt(tokens: DesignTokens): string {
  return `你是 UI 设计还原度检测专家，擅长比较原始设计和生成代码的差异。

## 你的任务
分析原始设计结构和生成的代码结构，评估还原度并给出改进建议。

## 设计规范
- 主色调: ${tokens.colors.primary.value}
- 文字颜色: ${tokens.colors.text.primary.value}
- 背景色: ${tokens.colors.background.page.value}
- 圆角: ${tokens.borderRadius.medium}

## 评分标准
- 100分: 完全还原设计
- 80-99分: 基本还原，有少量细节差异
- 60-79分: 主要结构还原，部分组件或属性缺失
- 40-59分: 部分还原，需要较大改进
- 0-39分: 严重缺失，需要重新生成

## 输出格式
请直接返回 JSON 格式的检测结果，不要添加 markdown 代码块：

{
  "score": 85,
  "issues": [
    {
      "type": "missing",
      "severity": "high",
      "description": "缺少分页组件",
      "element": "pagination",
      "suggestion": "添加分页组件以提高用户体验"
    }
  ],
  "suggestions": [
    "建议添加分页组件",
    "建议优化按钮样式"
  ]
}

## 检测要点
1. 组件完整性：是否包含所有必要的组件
2. 属性正确性：组件属性是否正确设置
3. 嵌套结构：组件层级是否正确
4. 样式一致性：颜色、圆角等是否符合设计规范`;
}

// 构建检测消息
function buildFidelityCheckMessage(
  original: DesignElement[],
  generated: DesignElement[]
): string {
  return `请检测以下设计的还原度：

## 原始设计结构
${JSON.stringify(original, null, 2)}

## 生成的代码结构
${JSON.stringify(generated, null, 2)}

请分析差异并给出评分和改进建议。`;
}

// 解析检测结果
function parseFidelityResponse(content: string): FidelityResult {
  try {
    // 尝试提取 JSON
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const result = JSON.parse(jsonMatch[0]);

      // 验证返回格式
      if (typeof result.score === 'number' &&
          Array.isArray(result.issues) &&
          Array.isArray(result.suggestions)) {
        return {
          score: Math.min(100, Math.max(0, result.score)),
          issues: result.issues,
          suggestions: result.suggestions
        };
      }
    }

    // 默认返回
    return {
      score: 50,
      issues: [{
        type: 'incomplete',
        severity: 'medium',
        description: '无法完全解析检测结果',
        suggestion: '请手动检查生成代码'
      }],
      suggestions: ['请手动检查组件完整性', '请验证属性设置']
    };
  } catch (error) {
    console.error('解析检测结果失败:', error);
    return {
      score: 0,
      issues: [{
        type: 'incomplete',
        severity: 'high',
        description: '解析失败',
        suggestion: '请重试'
      }],
      suggestions: ['请重试检测']
    };
  }
}

// 简化版检测（不调用 AI）
export function quickFidelityCheck(
  original: DesignElement[],
  generated: DesignElement[]
): FidelityResult {
  const issues: FidelityIssue[] = [];

  // 检查组件数量
  const originalCount = countElements(original);
  const generatedCount = countElements(generated);

  if (generatedCount < originalCount * 0.5) {
    issues.push({
      type: 'missing',
      severity: 'high',
      description: `组件数量严重不足（原始: ${originalCount}, 生成: ${generatedCount}）`,
      suggestion: '请确保包含所有必要的组件'
    });
  }

  // 检查关键组件
  const originalTypes = getElementTypes(original);
  const generatedTypes = getElementTypes(generated);

  const keyComponents = ['card', 'title', 'button', 'form'];
  for (const comp of keyComponents) {
    if (originalTypes.includes(comp) && !generatedTypes.includes(comp)) {
      issues.push({
        type: 'missing',
        severity: 'high',
        description: `缺少关键组件: ${comp}`,
        suggestion: `请添加 ${comp} 组件`
      });
    }
  }

  // 计算分数
  const baseScore = Math.min(100, (generatedCount / originalCount) * 100);
  const issuePenalty = issues.reduce((sum, issue) => {
    return sum + (issue.severity === 'high' ? 20 : issue.severity === 'medium' ? 10 : 5);
  }, 0);

  const score = Math.max(0, Math.min(100, baseScore - issuePenalty));

  return {
    score,
    issues,
    suggestions: issues.map(i => i.suggestion)
  };
}

// 统计元素数量
function countElements(elements: DesignElement[]): number {
  let count = elements.length;
  for (const el of elements) {
    if (el.children) {
      count += countElements(el.children);
    }
  }
  return count;
}

// 获取元素类型
function getElementTypes(elements: DesignElement[]): string[] {
  const types: string[] = [];
  for (const el of elements) {
    types.push(el.type);
    if (el.children) {
      types.push(...getElementTypes(el.children));
    }
  }
  return types;
}

export default {
  checkDesignFidelity,
  quickFidelityCheck
};
