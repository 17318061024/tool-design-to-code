import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import type { DesignTokens, ComponentMappings, LayoutRules, DesignSkill } from '../types/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILLS_DIR = path.join(__dirname, '../skills');

// tokens 文件映射
const TOKENS_MAP: Record<string, string> = {
  default: 'tokens.json',
  dark: 'tokens-dark.json',
  ecommerce: 'tokens-ecommerce.json',
  admin: 'tokens-admin.json'
};

class SkillLoader {
  private tokens: DesignTokens | null = null;
  private components: ComponentMappings | null = null;
  private layout: LayoutRules | null = null;
  private styleTokens: Map<string, DesignTokens> = new Map();

  async loadTokens(): Promise<DesignTokens> {
    if (this.tokens) return this.tokens;

    const tokensPath = path.join(SKILLS_DIR, 'tokens.json');
    const content = await fs.readFile(tokensPath, 'utf-8');
    this.tokens = JSON.parse(content);
    return this.tokens;
  }

  // 根据风格加载 tokens
  async loadTokensByStyle(style: string = 'default'): Promise<DesignTokens> {
    // 检查缓存
    if (this.styleTokens.has(style)) {
      return this.styleTokens.get(style)!;
    }

    const tokensFile = TOKENS_MAP[style] || 'tokens.json';
    const tokensPath = path.join(SKILLS_DIR, tokensFile);

    try {
      const content = await fs.readFile(tokensPath, 'utf-8');
      const tokens = JSON.parse(content);
      this.styleTokens.set(style, tokens);
      return tokens;
    } catch (error) {
      // 如果文件不存在，返回默认 tokens
      console.warn(`Tokens 文件 ${tokensFile} 不存在，使用默认`);
      return this.loadTokens();
    }
  }

  async loadComponents(): Promise<ComponentMappings> {
    if (this.components) return this.components;

    const componentsPath = path.join(SKILLS_DIR, 'components.json');
    const content = await fs.readFile(componentsPath, 'utf-8');
    this.components = JSON.parse(content);
    return this.components;
  }

  async loadLayout(): Promise<LayoutRules> {
    if (this.layout) return this.layout;

    const layoutPath = path.join(SKILLS_DIR, 'layout.json');
    const content = await fs.readFile(layoutPath, 'utf-8');
    this.layout = JSON.parse(content);
    return this.layout;
  }

  async loadAll(): Promise<DesignSkill> {
    const [tokens, components, layout] = await Promise.all([
      this.loadTokens(),
      this.loadComponents(),
      this.loadLayout()
    ]);

    return {
      id: 'default',
      name: 'Default Design System',
      version: '1.0.0',
      tokens,
      components,
      layout,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
  }

  // 获取组件映射
  getComponentMapping(componentType: string) {
    if (!this.components) return null;
    return this.components.mappings[componentType] || null;
  }

  // 获取所有可用的组件类型
  getAvailableComponents(): string[] {
    if (!this.components) return [];
    return Object.keys(this.components.mappings);
  }
}

export const skillLoader = new SkillLoader();
export default skillLoader;
