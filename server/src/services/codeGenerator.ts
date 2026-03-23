import type { MappingResult, DesignTokens } from '../types/index.js';

interface GenerateOptions {
  componentName: string;
  elements: MappingResult[];
  tokens: DesignTokens;
  useTypeScript?: boolean;
}

interface VueComponent {
  template: string;
  script: string;
  styles: string;
  imports: Set<string>;
}

export class VueCodeGenerator {
  private tokens: DesignTokens;

  constructor(tokens: DesignTokens) {
    this.tokens = tokens;
  }

  // 生成完整的 Vue 组件
  generate(options: GenerateOptions): string {
    const { componentName, elements, useTypeScript = true } = options;

    const vueComponent = this.buildVueComponent({
      componentName,
      elements,
      useTypeScript
    });

    return this.serializeVueComponent(vueComponent);
  }

  // 构建 Vue 组件结构
  private buildVueComponent(options: {
    componentName: string;
    elements: MappingResult[];
    useTypeScript: boolean;
  }): VueComponent {
    const { componentName, elements, useTypeScript } = options;

    // 收集所有导入（包括嵌套元素）
    const imports = new Set<string>();
    const collectImports = (els: MappingResult[]) => {
      for (const el of els) {
        if (el.imports) {
          el.imports.forEach(i => imports.add(i));
        }
        // 递归收集子元素
        if (el.slots) {
          for (const slot of Object.values(el.slots) as any[]) {
            if (Array.isArray(slot)) {
              collectImports(slot);
            }
          }
        }
      }
    };
    collectImports(elements);

    return {
      template: this.generateTemplate(elements),
      script: this.generateScript(componentName, imports, useTypeScript),
      styles: this.generateStyles(),
      imports
    };
  }

  // 生成模板
  private generateTemplate(elements: MappingResult[]): string {
    if (elements.length === 0) {
      return '    <!-- 请添加页面内容 -->';
    }

    return elements.map(el => this.generateElement(el, 2)).join('\n');
  }

  // 生成单个元素
  private generateElement(el: MappingResult, indent: number): string {
    const spaces = ' '.repeat(indent);
    const propsStr = this.propsToString(el.props);

    // 如果有子元素
    if (el.slots.default && el.slots.default.length > 0) {
      const children = el.slots.default
        .map((child: MappingResult) => this.generateElement(child, indent + 2))
        .join('\n');

      return `${spaces}<${el.component} ${propsStr}>\n${children}\n${spaces}</${el.component}>`;
    }

    // 自闭合标签
    return `${spaces}<${el.component} ${propsStr} />`;
  }

  // props 转换为字符串
  private propsToString(props: Record<string, any>): string {
    const pairs: string[] = [];

    for (const [key, value] of Object.entries(props)) {
      if (value === undefined || value === null || value === false) continue;

      if (value === true) {
        pairs.push(key);
      } else if (typeof value === 'string') {
        pairs.push(`${key}="${this.escapeHtml(value)}"`);
      } else if (typeof value === 'number') {
        pairs.push(`:${key}="${value}"`);
      } else if (typeof value === 'object') {
        pairs.push(`:${key}="${JSON.stringify(value).replace(/"/g, "'")}"`);
      }
    }

    return pairs.join(' ');
  }

  // HTML 转义
  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // 生成 script 部分
  private generateScript(
    componentName: string,
    imports: Set<string>,
    useTypeScript: boolean
  ): string {
    const importStatements = Array.from(imports).join('\n');
    const lang = useTypeScript ? ' lang="ts"' : '';

    return `<script setup${lang}>
${importStatements}

// 定义 Props
interface Props {
  // TODO: 根据实际需求定义
}

const props = withDefaults(defineProps<Props>(), {
  // TODO: 设置默认值
})

// 定义 Emit
const emit = defineEmits<{
  (e: 'update'): void
  (e: 'change', value: any): void
}>()

// 响应式数据
// const state = ref(...)

// 计算属性
// const computedValue = computed(() => ...)

// 方法
// const handleClick = () => { ... }
</script>`;
  }

  // 生成样式部分
  private generateStyles(): string {
    const primaryColor = this.tokens.colors.primary.value;
    const textColor = this.tokens.colors.text.primary.value;
    const bgColor = this.tokens.colors.background.page.value;
    const fontFamily = this.tokens.font.family;

    return `<style scoped>
.${this.toKebabCase('page')} {
  min-height: 100vh;
  padding: 24px;
  background: ${bgColor};
  font-family: ${fontFamily};
  color: ${textColor};
}

/* 响应式容器 */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 16px;
}

/* 间距工具类 */
.mt-8 { margin-top: 8px; }
.mt-16 { margin-top: 16px; }
.mt-24 { margin-top: 24px; }
.mb-8 { margin-bottom: 8px; }
.mb-16 { margin-bottom: 16px; }
.mb-24 { margin-bottom: 24px; }

/* 卡片样式 */
.card {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}
</style>`;
  }

  // 序列化 Vue 组件
  private serializeVueComponent(comp: VueComponent): string {
    return `<template>
  <div class="${this.toKebabCase('page')}">
${comp.template}
  </div>
</template>

${comp.script}

${comp.styles}
`;
  }

  // 驼峰转短横线
  private toKebabCase(str: string): string {
    return str.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
  }
}

// 生成可运行的 HTML 预览
export function generateHtmlPreview(elements: MappingResult[], tokens?: DesignTokens): string {
  const t = tokens || getDefaultTokens();
  const html = elements.map(el => renderElementToHtml(el, t)).join('\n');

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>页面预览</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: ${t.font.family};
      padding: ${t.spacing.scale[5]}px;
      background: ${t.colors.background.page.value};
      color: ${t.colors.text.primary.value};
      min-height: 100vh;
    }
    .preview-container {
      max-width: ${t.layout?.container?.maxWidth || 1200}px;
      margin: 0 auto;
    }

    /* 基础组件样式 */
    .my-button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 8px 16px;
      border-radius: ${t.borderRadius.small};
      font-size: ${t.font.size.body};
      font-weight: 500;
      cursor: pointer;
      border: none;
      transition: all 0.2s;
    }
    .my-button-primary { background: ${t.colors.primary.value}; color: #fff; }
    .my-button-primary:hover { background: #0052d9; }
    .my-button-default { background: #fff; border: 1px solid ${t.colors.border.default.value}; }
    .my-button-default:hover { background: #f5f5f5; }

    .my-input {
      width: 100%;
      padding: 8px 12px;
      border: 1px solid ${t.colors.border.default.value};
      border-radius: ${t.borderRadius.small};
      font-size: ${t.font.size.body};
      outline: none;
    }
    .my-input:focus { border-color: ${t.colors.primary.value}; }

    .my-card {
      background: #fff;
      border-radius: 12px;
      padding: 24px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    }

    .my-title {
      font-weight: 600;
      margin-bottom: 20px;
      color: #333;
    }
    .my-title-h1 { font-size: ${t.font.size.h1}; }
    .my-title-h2 { font-size: ${t.font.size.h2}; }
    .my-title-h3 { font-size: ${t.font.size.h3}; }
    .my-title-h4 { font-size: 16px; }
    .my-title-h5 { font-size: 14px; }
    .my-title-h6 { font-size: 12px; }
    .my-title.is-bold { font-weight: ${t.font.weight.bold}; }

    .my-form-item { margin-bottom: 20px; }
    .my-form-item label { display: block; margin-bottom: 8px; font-size: 14px; color: #333; font-weight: 500; }
    .my-form-item .my-input { display: block; width: 100%; height: 40px; border-radius: 6px; }
    .my-form-item button { display: inline-block; height: 40px; padding: 0 24px; border-radius: 6px; margin-top: 8px; }

    .my-flex { display: flex; }
    .my-flex-center { align-items: center; justify-content: center; }
    .my-flex-between { justify-content: space-between; }
    .my-flex-column { flex-direction: column; }
    .my-gap-8 { gap: 8px; }
    .my-gap-16 { gap: 16px; }

    .my-text { font-size: ${t.font.size.body}; }
    .my-text-small { font-size: ${t.font.size.small}; }
    .my-text-secondary { color: ${t.colors.text.secondary.value}; }

    .my-checkbox { margin-right: 6px; }
    .my-divider { border: none; border-top: 1px solid ${t.colors.border.default.value}; margin: 16px 0; }
    .my-space { display: inline-flex; }
    .my-tag { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 12px; background: ${t.colors.primary.value}; color: #fff; }
    .my-badge { display: inline-block; padding: 2px 6px; border-radius: 10px; font-size: 12px; background: ${t.colors.status.error.value}; color: #fff; }

    /* 表格样式 */
    .my-table { width: 100%; border-collapse: collapse; background: #fff; border-radius: 8px; overflow: hidden; }
    .my-table th, .my-table td { padding: 14px 16px; border-bottom: 1px solid #f0f0f0; text-align: left; }
    .my-table th { background: #fafafa; font-weight: 600; color: #333; font-size: 14px; }
    .my-table td { color: #666; font-size: 14px; }
    .my-table tr:hover td { background: #fafafa; }
    .my-table tbody tr:last-child td { border-bottom: none; }

    /* 分页样式 */
    .my-pagination { display: flex; justify-content: space-between; align-items: center; padding: 20px 0; border-top: 1px solid #f0f0f0; margin-top: 16px; }
    .pagination-info { color: #666; font-size: 14px; }
    .pagination-buttons { display: flex; gap: 4px; }
    .my-pagination button { padding: 6px 14px; border: 1px solid #e5e5e5; background: #fff; cursor: pointer; border-radius: 6px; font-size: 14px; color: #666; }
    .my-pagination button:hover { border-color: #0066FF; color: #0066FF; }
    .my-pagination button.active { background: #0066FF; color: #fff; border-color: #0066FF; }
    .my-pagination button:disabled { opacity: 0.4; cursor: not-allowed; }

    /* 选择器样式 */
    .my-select { padding: 8px 12px; border: 1px solid #e5e5e5; border-radius: 4px; width: 100%; }

    /* 容器样式 */
    .page { min-height: 100vh; }
  </style>
</head>
<body>
  <div class="preview-container">
${html}
  </div>
</body>
</html>`;
}

// 组件到 HTML 标签的映射
const COMPONENT_TO_HTML: Record<string, { tag: string; class?: string; selfClosing?: boolean }> = {
  MyButton: { tag: 'button', class: 'my-button my-button-primary' },
  MyInput: { tag: 'input', class: 'my-input', selfClosing: true },
  MyTextarea: { tag: 'textarea', class: 'my-input' },
  MyCard: { tag: 'div', class: 'my-card' },
  MyTitle: { tag: 'h1', class: 'my-title my-title-h1' },
  MyText: { tag: 'span', class: 'my-text' },
  MyFlex: { tag: 'div', class: 'my-flex' },
  MyForm: { tag: 'form', class: '' },
  MyFormItem: { tag: 'div', class: 'my-form-item' },
  MyCheckbox: { tag: 'input', class: 'my-checkbox', selfClosing: true },
  MyDivider: { tag: 'hr', class: 'my-divider', selfClosing: true },
  MySpace: { tag: 'div', class: 'my-space' },
  MyTag: { tag: 'span', class: 'my-tag' },
  MyBadge: { tag: 'span', class: 'my-badge' },
  MyTable: { tag: 'table', class: 'my-table' },
  MyPagination: { tag: 'div', class: 'my-pagination' },
  MySelect: { tag: 'select', class: 'my-select' },
};

// 渲染表格 HTML
function renderTableHtml(el: MappingResult, classStr: string): string {
  const columns = el.props.columns || [];
  let data = el.props.data || [];

  // 如果没有数据，生成模拟数据
  if (data.length === 0 && columns.length > 0) {
    const sampleData: Record<string, string>[] = [];
    for (let i = 1; i <= 5; i++) {
      const row: Record<string, string> = {};
      for (const col of columns) {
        const key = col.dataIndex || col.key || '';
        // 根据列名生成合适的模拟数据
        if (key.includes('name') || key.includes('姓名')) {
          row[key] = `用户${i}`;
        } else if (key.includes('email') || key.includes('邮箱')) {
          row[key] = `user${i}@example.com`;
        } else if (key.includes('phone') || key.includes('手机') || key.includes('电话')) {
          row[key] = `138****${String(i).padStart(4, '0')}`;
        } else if (key.includes('age') || key.includes('年龄')) {
          row[key] = String(20 + i);
        } else if (key.includes('address') || key.includes('地址')) {
          row[key] = `北京市朝阳区某某街道${i}号`;
        } else if (key.includes('status') || key.includes('状态')) {
          row[key] = i % 2 === 0 ? '启用' : '禁用';
        } else {
          row[key] = `数据${i}`;
        }
      }
      sampleData.push(row);
    }
    data = sampleData;
  }

  let html = `    <table class="${classStr}">\n`;

  // 表头
  if (columns.length > 0) {
    html += '      <thead>\n        <tr>\n';
    for (const col of columns) {
      html += `          <th>${col.title || ''}</th>\n`;
    }
    html += '        </tr>\n      </thead>\n';
  }

  // 表体
  html += '      <tbody>\n';
  if (data.length > 0) {
    for (const row of data) {
      html += '        <tr>\n';
      for (const col of columns) {
        const value = row[col.dataIndex] || row[col.key] || '';
        html += `          <td>${value}</td>\n`;
      }
      html += '        </tr>\n';
    }
  } else {
    // 空数据
    html += `        <tr><td colspan="${columns.length}" style="text-align:center;color:#999;padding:48px;">暂无数据</td></tr>\n`;
  }
  html += '      </tbody>\n    </table>';

  return html;
}

// 渲染分页 HTML
function renderPaginationHtml(el: MappingResult, classStr: string): string {
  let total = el.props.total || 0;
  // 如果 total 为 0但有数据，给一个默认值
  if (total === 0) {
    total = 50; // 默认50条
  }
  const pageSize = el.props.pageSize || 10;
  const current = el.props.current || 1;
  const totalPages = Math.ceil(total / pageSize);

  let html = `    <div class="${classStr}">\n`;
  html += `      <span class="pagination-info">共 ${total} 条</span>\n`;
  html += '      <div class="pagination-buttons">\n';

  // 上一页
  html += `        <button ${current <= 1 ? 'disabled' : ''}>上一页</button>\n`;

  // 页码
  for (let i = 1; i <= Math.min(totalPages, 5); i++) {
    html += `        <button ${i === current ? 'class="active"' : ''}>${i}</button>\n`;
  }

  // 下一页
  html += `        <button ${current >= totalPages ? 'disabled' : ''}>下一页</button>\n`;
  html += '      </div>\n    </div>';

  return html;
}

function renderElementToHtml(el: MappingResult, tokens: any): string {
  const mapping = COMPONENT_TO_HTML[el.component] || { tag: 'div', class: '' };

  // 构建 class，处理 flex 属性和 MyTitle 的 level
  let classStr = mapping.class || '';
  if (el.component === 'MyFlex') {
    if (el.props.justify === 'center') classStr += ' my-flex-center';
    if (el.props.justify === 'space-between') classStr += ' my-flex-between';
    if (el.props.direction === 'column') classStr += ' my-flex-column';
    if (el.props.gap === '8' || el.props.gap === 8) classStr += ' my-gap-8';
    if (el.props.gap === '16' || el.props.gap === 16) classStr += ' my-gap-16';
    if (el.props.align === 'center') classStr += ' my-flex-center';
  }

  // 处理 MyTitle 的 level 属性，动态生成标签和 class
  let tag = mapping.tag;
  if (el.component === 'MyTitle') {
    const level = el.props.level || 1;
    tag = `h${level}`;
    classStr = `my-title my-title-h${level}`;
    if (el.props.bold !== false) {
      classStr += ' is-bold';
    }
  }

  // 构建 props
  const props: string[] = [];
  if (classStr) props.push(`class="${classStr}"`);

  // 处理 placeholder
  if (el.props.placeholder && tag === 'input') {
    props.push(`placeholder="${el.props.placeholder}"`);
  }

  // 处理 type
  if (el.props.type && tag === 'input') {
    props.push(`type="${el.props.type}"`);
  }

  // 处理 type for checkbox
  if (el.component === 'MyCheckbox') {
    props.push('type="checkbox"');
  }

  // 处理 label
  if (el.props.label) {
    props.push(`label="${el.props.label}"`);
  }

  const propStr = props.length > 0 ? ' ' + props.join(' ') : '';

  // 特殊处理 MyTable - 生成表格内容
  if (el.component === 'MyTable') {
    return renderTableHtml(el, classStr);
  }

  // 特殊处理 MyPagination - 生成分页内容
  if (el.component === 'MyPagination') {
    return renderPaginationHtml(el, classStr);
  }

  // 特殊处理 MyFormItem - 不包裹额外的 div，直接渲染子元素并添加 label
  if (el.component === 'MyFormItem') {
    let label = el.props.label || '';
    // 如果没有 label，尝试从子元素的 placeholder 推断
    if (!label && el.slots.default && el.slots.default.length > 0) {
      const firstChild = el.slots.default[0];
      const placeholder = firstChild.props?.placeholder || '';
      if (placeholder.includes('用户名') || placeholder.includes('账号')) {
        label = '用户名';
      } else if (placeholder.includes('密码')) {
        label = '密码';
      } else if (placeholder.includes('邮箱')) {
        label = '邮箱';
      } else if (placeholder.includes('手机')) {
        label = '手机号';
      }
    }
    const labelHtml = label ? `<label>${label}</label>` : '';
    // 获取第一个子元素直接渲染
    if (el.slots.default && el.slots.default.length > 0) {
      const firstChild = el.slots.default[0];
      const childHtml = renderElementToHtml(firstChild, tokens);
      // 提取子元素内容并添加 label
      return labelHtml + childHtml;
    }
    return labelHtml;
  }

  // 特殊处理 MyButton - 根据上下文确定按钮文字
  if (el.component === 'MyButton') {
    let btnText = '提交';
    // 检查是否有父组件包含密码输入框
    // 这里简单处理：默认 primary 按钮为"登录"
    if (el.props.type === 'primary' || !el.props.type) {
      btnText = '登录';
    }
    return `    <button${propStr}>${btnText}</button>`;
  }

  // 处理子元素 - 过滤掉空元素
  if (el.slots.default && el.slots.default.length > 0) {
    // 过滤掉空的 div 元素和没有实际内容的元素
    const validChildren = el.slots.default.filter((child: MappingResult) => {
      // 保留非空组件
      if (child.component && child.component !== 'div') return true;
      // 对于 div，检查是否有子内容
      if (child.component === 'div') {
        // 如果 div 有子元素，保留
        if (child.slots?.default?.length > 0) return true;
        // 如果 div 有文本内容，保留
        // 空的 div 会被过滤掉
        return false;
      }
      return true;
    });

    if (validChildren.length > 0) {
      const children = validChildren
        .map((child: MappingResult) => renderElementToHtml(child, tokens))
        .join('\n    ');

      return `    <${tag}${propStr}>\n    ${children}\n    </${tag}>`;
    }
  }

  // 自闭合标签
  if (mapping.selfClosing) {
    return `    <${mapping.tag}${propStr} />`;
  }

  // 为空元素添加默认文本
  const defaultTexts: Record<string, string> = {
    MyTitle: '请输入标题',
    MyButton: '按钮',
    MyText: '文本内容',
    MyTag: '标签',
    MyCard: '卡片内容',
    MyPagination: '',
    MySelect: '',
    MyTable: '',
  };
  const defaultText = defaultTexts[el.component] || '';

  return `    <${tag}${propStr}>${defaultText}</${tag}>`;
}

function getDefaultTokens(): any {
  return {
    colors: {
      primary: { value: '#0066FF' },
      text: { primary: { value: '#333333' }, secondary: { value: '#666666' } },
      border: { default: { value: '#E5E5E5' } },
      background: { page: { value: '#F5F7FA' } }
    },
    font: {
      family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      size: { h1: '24px', h2: '20px', h3: '16px', body: '14px', small: '12px' },
      weight: { bold: 600 }
    },
    spacing: { scale: [0, 4, 8, 12, 16, 24, 32] },
    borderRadius: { small: '4px', medium: '8px' },
    shadow: { small: '0 1px 2px rgba(0,0,0,0.05)' },
    layout: { container: { maxWidth: 1200 } }
  };
}

export default VueCodeGenerator;
