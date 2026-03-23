import axios from 'axios';
import dotenv from 'dotenv';
import type { DesignElement, DesignTokens } from '../types/index.js';

// 加载环境变量
const envPath = '/Users/shenhaitao/tool-design-to-code/server/.env';
dotenv.config({ path: envPath });

interface AnalyzeResult {
  elements: DesignElement[];
  description: string;
}

// 使用 MiniMax Vision API 分析图片
export async function analyzeDesignImage(
  imageUrl: string,
  tokens: DesignTokens
): Promise<AnalyzeResult> {
  const systemPrompt = buildVisionSystemPrompt(tokens);

  try {
    // 调用 MiniMax API - 使用正确的端点
    const response = await axios.post(
      'https://api.minimaxi.com/anthropic/v1/messages',
      {
        model: 'MiniMax-M2.5', // 使用支持视觉的模型
        max_tokens: 8192,
        temperature: 0.7,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: systemPrompt },
              { type: 'image', image: imageUrl }
            ]
          }
        ],
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.MINIMAX_API_KEY}`
        },
        timeout: 120000
      }
    );

    const data = response.data;

    // 检查业务错误
    if (data.base_resp?.status_code && data.base_resp.status_code !== 0) {
      const errorMsg = data.base_resp.status_msg || 'Unknown error';
      throw new Error(`API错误: ${errorMsg}`);
    }

    // 提取文本内容
    const contentBlocks = data.content || [];
    let content = '';
    for (const block of contentBlocks) {
      if (block.type === 'text') {
        content += block.text || '';
      }
    }

    if (!content) {
      throw new Error('No response from AI');
    }

    // 解析 JSON
    const elements = extractElementsFromResponse(content);

    return {
      elements,
      description: content.substring(0, 500)
    };
  } catch (error: any) {
    console.error('图片分析失败:', error.response?.data || error.message);
    throw new Error(`图片分析失败: ${error.message}`);
  }
}

// 构建视觉分析系统提示词
function buildVisionSystemPrompt(tokens: DesignTokens): string {
  return `你是 UI 设计分析专家，擅长从图片中识别和提取 UI 组件结构。

## 你的任务
分析提供的 UI 设计截图，识别其中的组件和布局结构。

## 设计规范
- 主色调: ${tokens.colors.primary.value}
- 文字颜色: ${tokens.colors.text.primary.value}
- 背景色: ${tokens.colors.background.page.value}
- 圆角: ${tokens.borderRadius.medium}

## 可识别的组件类型
- card: 卡片容器
- title: 标题
- text: 文本
- button: 按钮
- input: 输入框
- textarea: 文本域
- select: 下拉选择
- checkbox: 复选框
- switch: 开关
- table: 表格
- pagination: 分页
- flex: 弹性布局
- form: 表单
- formItem: 表单项
- divider: 分割线
- tag: 标签
- badge: 徽标
- avatar: 头像
- menu: 菜单
- tabs: 标签页

## 输出要求
请直接返回 JSON 格式的组件数组，不要添加任何 markdown 代码块标记：

[
  {
    "type": "card",
    "props": {},
    "children": [
      {
        "type": "title",
        "props": { "level": 1, "defaultText": "页面标题" }
      },
      {
        "type": "button",
        "props": { "type": "primary", "defaultText": "提交" }
      }
    ]
  }
]

请仔细分析图片中的：
1. 页面整体结构（卡片、布局）
2. 标题和文本内容
3. 表单元素（输入框、按钮、下拉框等）
4. 列表和表格
5. 分页组件
6. 颜色和样式特征

确保输出是合法的 JSON 数组。`;
}

// 从响应中提取 JSON 数组
function extractElementsFromResponse(content: string): DesignElement[] {
  try {
    // 尝试提取 JSON 数组
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      const elements = JSON.parse(jsonMatch[0]);
      if (Array.isArray(elements)) {
        return elements;
      }
    }

    // 尝试直接解析
    const elements = JSON.parse(content);
    if (Array.isArray(elements)) {
      return elements;
    }

    // 返回默认结构
    return [];
  } catch (error) {
    console.error('解析设计元素失败:', error);
    return [];
  }
}

// 从 base64 图片数据分析
export async function analyzeDesignImageFromBase64(
  base64Data: string,
  tokens: DesignTokens
): Promise<AnalyzeResult> {
  // 转换 base64 为 URL 格式
  const imageUrl = `data:image/jpeg;base64,${base64Data}`;
  return analyzeDesignImage(imageUrl, tokens);
}

export default {
  analyzeDesignImage,
  analyzeDesignImageFromBase64
};
