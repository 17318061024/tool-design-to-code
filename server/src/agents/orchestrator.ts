import { callAI } from '../services/claudeClient.js';
import skillLoader from '../services/skillLoader.js';
import { ComponentMapper } from '../services/componentMapper.js';
import { VueCodeGenerator, generateHtmlPreview } from '../services/codeGenerator.js';
import { DesignAnalyzer } from './designer.js';
import type { DesignElement, GenerateResponse } from '../types/index.js';

// 编排器 - 协调整个设计到代码的流程
export class Orchestrator {
  private tokens: any;
  private mapper: ComponentMapper;
  private generator: VueCodeGenerator;

  constructor() {
    // 初始化时加载设计规范
    this.tokens = null;
    this.mapper = null!;
    this.generator = null!;
  }

  // 初始化
  async init() {
    const skill = await skillLoader.loadAll();
    this.tokens = skill.tokens;
    this.mapper = new ComponentMapper(skill.components.mappings);
    this.generator = new VueCodeGenerator(skill.tokens);
  }

  // 运行完整的生成流程
  async run(userRequest: string): Promise<GenerateResponse> {
    // 1. 设计理解 - 将文字需求解析为结构化元素
    const analyzer = new DesignAnalyzer(this.tokens);
    const elements = await analyzer.analyze(userRequest);

    return this.generateFromElements(userRequest, elements);
  }

  // 从已有元素生成代码（用于图片分析后）
  async runFromElements(userRequest: string, elements: DesignElement[]): Promise<GenerateResponse> {
    return this.generateFromElements(userRequest, elements);
  }

  // 内部方法：生成代码
  private async generateFromElements(userRequest: string, elements: DesignElement[]): Promise<GenerateResponse> {
    // 2. 组件映射 - 将设计元素映射为开发组件
    const mappedElements = this.mapper.mapAll(elements);

    // 3. 代码生成 - 生成 Vue 组件代码
    const pageName = this.inferPageName(userRequest);
    const vueCode = this.generator.generate({
      componentName: pageName,
      elements: mappedElements,
      tokens: this.tokens
    });

    // 4. 生成 HTML 预览
    const htmlPreview = generateHtmlPreview(mappedElements, this.tokens);

    // 5. 收集使用的组件
    const components = this.collectComponents(mappedElements);

    return {
      code: vueCode,
      preview: htmlPreview,
      components,
      tokens: this.tokens
    };
  }

  // 推断页面名称
  private inferPageName(request: string): string {
    // 简单提取关键词作为页面名
    const keywords = request
      .replace(/[^a-zA-Z\u4e00-\u9fa5]/g, ' ')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2);

    if (keywords.length === 0) {
      return 'GeneratedPage';
    }

    // 转换为 PascalCase
    return keywords
      .map(k => k.charAt(0).toUpperCase() + k.slice(1))
      .join('');
  }

  // 收集使用的组件
  private collectComponents(elements: any[]): string[] {
    const components = new Set<string>();

    const traverse = (els: any[]) => {
      for (const el of els) {
        if (el.component && el.component !== 'div') {
          components.add(el.component);
        }
        if (el.slots) {
          for (const slot of Object.values(el.slots) as any[]) {
            if (Array.isArray(slot)) {
              traverse(slot);
            }
          }
        }
      }
    };

    traverse(elements);
    return Array.from(components);
  }

  // 获取可用组件列表
  getAvailableComponents(): string[] {
    return skillLoader.getAvailableComponents();
  }

  // 获取设计规范
  getDesignTokens() {
    return this.tokens;
  }
}

// 单例
let orchestrator: Orchestrator | null = null;

export async function getOrchestrator(): Promise<Orchestrator> {
  if (!orchestrator) {
    orchestrator = new Orchestrator();
    await orchestrator.init();
  }
  return orchestrator;
}

export default { Orchestrator, getOrchestrator };
