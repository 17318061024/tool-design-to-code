# 设计开发工具 (Design to Code) 产品方案

> 根据团队现状梳理的设计开发工具架构思路

---

## 一、核心目标

```
文字描述 / 设计图片 ──────► AI 分析 ──────► 代码生成 ──────► 符合规范的页面
    (输入)              (理解设计)        (匹配组件)         (高还原度)
```

---

## 二、系统架构

### 2.1 整体架构图

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              输入层                                         │
│  ┌──────────────────┐           ┌──────────────────────────────────────┐   │
│  │   文字需求描述     │           │            设计图片                   │   │
│  │   (PRD/描述)      │           │    (Figma 截图 / 设计稿图片)          │   │
│  └──────────────────┘           └──────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                            设计理解层                                        │
│  ┌────────────────────────────────────────────────────────────────────┐   │
│  │                      Design Analyzer (设计分析器)                     │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌─────────────────────────┐  │   │
│  │  │ 需求解析      │  │ 图像识别      │  │ 设计规范匹配             │  │   │
│  │  │ (NLP)        │  │ (CV)         │  │ (Design System Matching) │  │   │
│  │  └──────────────┘  └──────────────┘  └─────────────────────────┘  │   │
│  └────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                            组件映射层                                        │
│  ┌────────────────────────────────────────────────────────────────────┐   │
│  │                    Component Mapper (组件映射器)                    │   │
│  │                                                                     │   │
│  │   设计元素 ──────────►  Vue 组件 (MyButton)                       │   │
│  │   设计元素 ──────────►  Vue 组件 (MyCard)                        │   │
│  │   设计元素 ──────────►  Vue 组件 (MyForm)                        │   │
│  └────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                            代码生成层                                        │
│  ┌────────────────────────────────────────────────────────────────────┐   │
│  │                    Code Generator (代码生成器)                       │   │
│  │   输入: 设计结构 + 组件映射 + Vue 组件库                           │   │
│  │   输出: Vue SFC 单文件组件 (.vue)                                 │   │
│  └────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                            验证输出层                                        │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐          │
│  │   Live Preview  │  │   代码导出      │  │  Vue DevTools   │          │
│  │   (运行时预览)   │  │  (.vue 文件)   │  │   组件检查      │          │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘          │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 三、技术选型 (Vue 栈)

### 3.1 技术栈

| 模块 | 技术选型 | 说明 |
|------|----------|------|
| **前端框架** | Vue 3 + TypeScript | Composition API |
| **状态管理** | Pinia | 现代化状态管理 |
| **组件库** | 自研组件库 | 团队现有组件 |
| **构建工具** | Vite | 快速开发体验 |
| **AI 模型** | MiniMax API | 成本低、效果好 |
| **代码生成** | 字符串模板 | 简单可控 |

### 3.2 项目结构

```
tool-design-to-code/
├── server/                      # Express 后端
│   ├── src/
│   │   ├── agents/              # Agent 逻辑
│   │   │   ├── orchestrator.ts  # 编排器
│   │   │   ├── designer.ts      # 设计理解 Agent
│   │   │   ├── mapper.ts        # 组件映射 Agent
│   │   │   └── generator.ts     # 代码生成 Agent
│   │   ├── services/
│   │   │   ├── claudeClient.ts  # AI 调用
│   │   │   └── componentMapper.ts # 组件映射引擎
│   │   ├── skills/              # 设计规范
│   │   │   ├── tokens.json      # Design Tokens
│   │   │   ├── components.json  # 组件映射配置
│   │   │   └── layout.json      # 布局规则
│   │   └── routes/
│   │       └── generate.ts      # 生成接口
│   └── data/                    # 数据存储
│
├── client/                      # Vue 前端
│   ├── src/
│   │   ├── components/
│   │   │   ├── DesignInput.vue  # 设计输入
│   │   │   ├── CodePreview.vue  # 代码预览
│   │   │   └── LivePreview.vue  # 运行时预览
│   │   ├── stores/
│   │   │   └── designStore.ts  # 状态管理
│   │   └── views/
│   │       └── Generate.vue     # 生成页面
│   └── index.html
│
└── package.json
```

---

## 四、核心模块设计

### 4.1 设计规范沉淀 (Skill System)

#### 4.1.1 Design Tokens

```json
// skills/tokens.json
{
  "colors": {
    "primary": {
      "value": "#0066FF",
      "description": "主色调 - 用于主要按钮、链接、强调"
    },
    "secondary": {
      "value": "#F5F7FA",
      "description": "次要背景色"
    },
    "text": {
      "primary": "#333333",
      "secondary": "#666666",
      "placeholder": "#999999"
    },
    "border": {
      "default": "#E5E5E5",
      "focus": "#0066FF"
    },
    "status": {
      "success": "#52C41A",
      "warning": "#FAAD14",
      "error": "#FF4D4F",
      "info": "#1890FF"
    }
  },
  "font": {
    "family": "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    "size": {
      "h1": "24px",
      "h2": "20px",
      "h3": "16px",
      "body": "14px",
      "small": "12px"
    },
    "weight": {
      "bold": 600,
      "regular": 400
    }
  },
  "spacing": {
    "unit": 4,
    "scale": [0, 4, 8, 12, 16, 24, 32, 48, 64]
  },
  "borderRadius": {
    "none": "0",
    "small": "4px",
    "medium": "8px",
    "large": "12px",
    "full": "9999px"
  }
}
```

#### 4.1.2 组件映射配置

```json
// skills/components.json
{
  "mappings": {
    "button": {
      "devComponent": "MyButton",
      "import": "import { MyButton } from '@/components'",
      "variants": {
        "type": ["primary", "secondary", "outline", "ghost", "danger"],
        "size": ["small", "medium", "large"]
      },
      "propsMap": {
        "buttonType": "type",
        "buttonSize": "size",
        "isDisabled": "disabled",
        "isLoading": "loading",
        "block": "block"
      },
      "slots": {
        "text": "default",
        "icon": "icon",
        "iconRight": "suffixIcon"
      }
    },
    "input": {
      "devComponent": "MyInput",
      "import": "import { MyInput } from '@/components'",
      "propsMap": {
        "placeholder": "placeholder",
        "inputType": "type",
        "isDisabled": "disabled",
        "isReadOnly": "readonly",
        "maxLength": "maxlength",
        "isClearable": "clearable"
      },
      "slots": {
        "prefix": "prefix",
        "suffix": "suffix"
      }
    },
    "textarea": {
      "devComponent": "MyTextarea",
      "import": "import { MyTextarea } from '@/components'",
      "propsMap": {
        "rows": "rows",
        "autoSize": "autosize"
      }
    },
    "card": {
      "devComponent": "MyCard",
      "import": "import { MyCard } from '@/components'",
      "propsMap": {
        "title": "title",
        "bordered": "bordered",
        "hoverable": "hoverable",
        "shadow": "shadow"
      },
      "slots": {
        "default": "default",
        "extra": "extra"
      }
    },
    "flex": {
      "devComponent": "MyFlex",
      "import": "import { MyFlex } from '@/components'",
      "propsMap": {
        "direction": "direction",
        "justify": "justify",
        "align": "align",
        "gap": "gap",
        "wrap": "wrap"
      }
    },
    "grid": {
      "devComponent": "MyGrid",
      "import": "import { MyGrid } from '@/components'",
      "propsMap": {
        "columns": "cols",
        "columnGap": "gutterX",
        "rowGap": "gutterY",
        "responsive": "responsive"
      }
    },
    "form": {
      "devComponent": "MyForm",
      "import": "import { MyForm } from '@/components'",
      "propsMap": {
        "layout": "layout",
        "labelWidth": "labelWidth",
        "labelAlign": "labelAlign"
      }
    },
    "formItem": {
      "devComponent": "MyFormItem",
      "import": "import { MyFormItem } from '@/components'",
      "propsMap": {
        "fieldLabel": "label",
        "fieldName": "name",
        "required": "required",
        "rules": "rules"
      }
    },
    "table": {
      "devComponent": "MyTable",
      "import": "import { MyTable } from '@/components'",
      "propsMap": {
        "columns": "columns",
        "dataSource": "data",
        "pagination": "pagination",
        "rowKey": "rowKey",
        "loading": "loading"
      }
    },
    "modal": {
      "devComponent": "MyModal",
      "import": "import { MyModal } from '@/components'",
      "propsMap": {
        "title": "title",
        "width": "width",
        "maskClosable": "maskClosable",
        "closable": "closable",
        "footer": "footer"
      }
    }
  }
}
```

#### 4.1.3 布局规则

```json
// skills/layout.json
{
  "grid": {
    "columns": 24,
    "breakpoints": {
      "xs": 480,
      "sm": 576,
      "md": 768,
      "lg": 992,
      "xl": 1200,
      "xxl": 1600
    }
  },
  "container": {
    "maxWidth": 1200,
    "padding": "0 16px"
  },
  "spacing": {
    "pageGap": 24,
    "sectionGap": 16,
    "componentGap": 12
  }
}
```

---

## 五、组件映射引擎

### 5.1 核心实现

```typescript
// server/src/services/componentMapper.ts

interface ComponentMapping {
  devComponent: string;
  import: string;
  variants?: {
    type?: string[];
    size?: string[];
  };
  propsMap: Record<string, string>;
  slots?: Record<string, string>;
}

interface DesignElement {
  type: string;
  props: Record<string, any>;
  children?: DesignElement[];
  slot?: string;
}

interface MappingResult {
  component: string;
  props: Record<string, any>;
  slots: Record<string, any>;
  imports: string[];
}

export class ComponentMapper {
  private mappings: Record<string, ComponentMapping>;

  constructor(mappings: Record<string, ComponentMapping>) {
    this.mappings = mappings;
  }

  map(designElement: DesignElement): MappingResult {
    const mapping = this.mappings[designElement.type];

    if (!mapping) {
      // 兜底到基础 div
      return {
        component: 'div',
        props: designElement.props,
        slots: {},
        imports: []
      };
    }

    // 转换 props
    const props: Record<string, any> = {};
    for (const [designProp, value] of Object.entries(designElement.props)) {
      const mappedProp = mapping.propsMap[designProp];
      if (mappedProp && value !== undefined) {
        props[mappedProp] = value;
      }
    }

    // 处理 slots
    const slots: Record<string, any> = {};
    if (designElement.children) {
      for (const child of designElement.children) {
        const slotName = child.slot || 'default';
        if (!slots[slotName]) {
          slots[slotName] = [];
        }
        slots[slotName].push(this.map(child));
      }
    }

    return {
      component: mapping.devComponent,
      props,
      slots,
      imports: [mapping.import]
    };
  }
}
```

---

## 六、代码生成器

### 6.1 Vue SFC 生成

```typescript
// server/src/services/codeGenerator.ts

import { MappingResult } from './componentMapper';

interface GenerateOptions {
  componentName: string;
  elements: MappingResult[];
  tokens: any;
  useTypeScript: boolean;
}

export class VueCodeGenerator {
  generate(options: GenerateOptions): string {
    const { componentName, elements, tokens } = options;

    return `<template>
  <div class="${this.toKebabCase(componentName)}">
${this.generateTemplate(elements, 2)}
  </div>
</template>

<script setup lang="ts">
${this.generateScriptSetup(elements)}
</script>

<style scoped>
${this.generateStyles(tokens)}
</style>
`;
  }

  private generateTemplate(elements: MappingResult[], indent: number): string {
    const spaces = ' '.repeat(indent);
    return elements.map(el => {
      if (el.slots.default) {
        const children = el.slots.default.map((c: any) =>
          `      <${c.component} ${this.propsToString(c.props)}>${c.slots?.default?.[0]?.props?.text || ''}</${c.component}>`
        ).join('\n');
        return `${spaces}<${el.component} ${this.propsToString(el.props)}>\n${children}\n${spaces}</${el.component}>`;
      }
      return `${spaces}<${el.component} ${this.propsToString(el.props)} />`;
    }).join('\n');
  }

  private propsToString(props: Record<string, any>): string {
    return Object.entries(props)
      .map(([k, v]) => {
        if (typeof v === 'string') return `${k}="${v}"`;
        if (typeof v === 'boolean') return v ? k : '';
        return `:${k}="${JSON.stringify(v)}"`;
      })
      .filter(Boolean)
      .join(' ');
  }

  private generateScriptSetup(elements: MappingResult[]): string {
    const imports = new Set<string>();
    elements.forEach(el => {
      if (el.imports) el.imports.forEach((i: string) => imports.add(i));
    });

    return Array.from(imports).join('\n');
  }

  private generateStyles(tokens: any): string {
    return `
.${this.toKebabCase('componentName')} {
  color: ${tokens.colors.text.primary};
  font-family: ${tokens.font.family};
}
`;
  }

  private toKebabCase(str: string): string {
    return str.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
  }
}
```

---

## 七、工作流程

### 7.1 完整生成流程

```
1️⃣ 需求输入
   ├── 文字描述: "生成一个登录页面，包含用户名密码输入框和登录按钮"
   └── 设计图片: [可选] 设计稿截图

2️⃣ AI 理解 (Design Analyzer)
   └── 输出结构化 JSON:
       {
         "pageType": "login",
         "elements": [
           { "type": "title", "props": { "text": "登录" }},
           { "type": "input", "props": { "label": "用户名", "placeholder": "请输入用户名" }},
           { "type": "input", "props": { "label": "密码", "type": "password" }},
           { "type": "button", "props": { "text": "登录", "type": "primary" }}
         ]
       }

3️⃣ 组件映射 (Component Mapper)
   └── 映射为 Vue 组件:
       {
         "elements": [
           { "component": "MyTitle", "props": { "level": 1 }, "text": "登录" },
           { "component": "MyFormItem", "props": { "label": "用户名" },
             "slots": { "default": [{ "component": "MyInput", "props": { "placeholder": "请输入用户名" }}] }}
         ]
       }

4️⃣ 代码生成 (Code Generator)
   └── 输出 .vue 文件

5️⃣ 预览验证
   ├── Live Preview: 浏览器实时预览
   ├── Code View: 查看生成代码
   └── Download: 导出 .vue 文件
```

---

## 八、实施路线图

### 阶段一: MVP (1-2 周)

- [x] 定义 MVP 设计规范
  - [x] 5-10 个核心组件映射
  - [x] 基础 Design Tokens
- [ ] 构建组件映射引擎
- [ ] 实现文字 → 代码生成
- [ ] 基础预览功能

### 阶段二: 完善 (2-3 周)

- [ ] 扩展组件映射 (20+ 组件)
- [ ] 完善布局规范
- [ ] 添加 Skill 管理系统
- [ ] 优化代码生成质量

### 阶段三: 增强 (持续)

- [ ] 图像识别输入
- [ ] AI 智能组件推荐
- [ ] 设计还原度检测

---

## 九、下一步

1. **提供组件库清单** - 团队有哪些自研组件？
2. **确认 MVP 组件** - 先实现哪 5-10 个组件的映射？
3. **开始开发** - 可以复用 minimax 项目架构

---

*文档版本: v1.1 (Vue 版)*
*最后更新: 2026-03-19*
