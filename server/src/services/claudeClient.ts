import axios from 'axios';
import dotenv from 'dotenv';
import path from 'path';

// 确保加载环境变量 - 使用绝对路径
const envPath = '/Users/shenhaitao/tool-design-to-code/server/.env';
console.log('Loading env from:', envPath);
dotenv.config({ path: envPath });

console.log('API_KEY loaded:', process.env.MINIMAX_API_KEY ? 'YES' : 'NO');

interface ClaudeResponse {
  content: string;
  model: string;
  usage: {
    input_tokens: number;
    output_tokens: number;
  };
}

interface CallOptions {
  model?: string;
  maxTokens?: number;
  temperature?: number;
}

// MiniMax API 配置 - 使用正确的 API 端点
const BASE_URL = 'https://api.minimaxi.com/anthropic';

export async function callAI(
  systemPrompt: string,
  userMessage: string,
  options: CallOptions = {}
): Promise<ClaudeResponse> {
  const {
    model = 'MiniMax-M2.5',
    maxTokens = 8192,
    temperature = 0.7
  } = options;

  try {
    const response = await axios.post(
      `${BASE_URL}/v1/messages`,
      {
        model,
        max_tokens: maxTokens,
        temperature,
        messages: [
          { role: 'user', content: `System: ${systemPrompt}\n\n${userMessage}` }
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

    // 处理响应 - 支持 text 和 thinking 类型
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

    return {
      content,
      model: data.model || model,
      usage: {
        input_tokens: data.usage?.input_tokens || 0,
        output_tokens: data.usage?.output_tokens || 0
      }
    };
  } catch (error: any) {
    console.error('AI 调用失败:', error.response?.data || error.message);
    throw new Error(`AI 调用失败: ${error.message}`);
  }
}

// 解析 AI 返回的 JSON 结构化数据
export function parseJSONResponse<T>(content: string): T | null {
  try {
    // 尝试提取 JSON
    const jsonMatch = content.match(/```json\n([\s\S]*?)\n```/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[1]);
    }

    // 尝试直接解析
    return JSON.parse(content);
  } catch (error) {
    console.error('JSON 解析失败:', error);
    return null;
  }
}

export default { callAI, parseJSONResponse };
