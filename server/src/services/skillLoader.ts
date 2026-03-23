import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import type { DesignTokens, ComponentMappings, LayoutRules, DesignSkill } from '../types/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILLS_DIR = path.join(__dirname, '../skills');

class SkillLoader {
  private tokens: DesignTokens | null = null;
  private components: ComponentMappings | null = null;
  private layout: LayoutRules | null = null;

  async loadTokens(): Promise<DesignTokens> {
    if (this.tokens) return this.tokens;

    const tokensPath = path.join(SKILLS_DIR, 'tokens.json');
    const content = await fs.readFile(tokensPath, 'utf-8');
    this.tokens = JSON.parse(content);
    return this.tokens;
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
