# Design to Code

> 将设计需求或设计图片转换为高质量 Vue 组件代码的工具

## 功能特性

### 1. 文字描述生成
通过自然语言描述需求，AI 自动解析并生成对应的 Vue 组件代码。

### 2. 图片上传生成（开发中）
上传设计稿图片，AI 识别设计元素并生成代码。

### 3. 设计规范沉淀
- **Design Tokens**: 颜色、字体、间距、圆角等设计变量
- **组件映射**: 设计元素 → 开发组件的映射配置
- **多套 Skill**: 支持切换不同设计规范

### 4. 实时预览
- 代码预览：查看生成的 Vue 组件代码
- 页面预览：实时查看渲染效果
- HTML 下载：导出可运行的 HTML 文件

---

## 技术栈

| 模块 | 技术 |
|------|------|
| 前端 | Vue 3 + TypeScript + Pinia + Vite |
| 后端 | Express + TypeScript |
| AI | MiniMax API (MiniMax-M2.5) |
| 存储 | JSON 文件 (可扩展) |

---

## 快速开始

### 安装依赖

```bash
cd tool-design-to-code
npm run install:all
```

### 配置 API Key

```bash
cp server/.env.example server/.env
# 编辑 server/.env，填入你的 MiniMax API Key
```

### 启动开发

```bash
npm run dev
```

- 前端: http://localhost:3000
- 后端: http://localhost:3001

---

## 使用指南

### 1. 输入需求

在输入框中描述你想要生成的页面，例如：

```
生成一个用户管理页面，包含搜索栏、用户表格、分页、新增用户按钮
```

### 2. 生成代码

点击"生成代码"按钮，等待 AI 处理。

### 3. 查看结果

- **代码**: 查看生成的 Vue 组件代码
- **预览**: 查看页面渲染效果

---

## 项目结构

```
tool-design-to-code/
├── server/                    # Express 后端
│   └── src/
│       ├── agents/            # AI Agent
│       │   ├── designer.ts   # 设计理解
│       │   └── orchestrator.ts
│       ├── services/
│       │   ├── claudeClient.ts
│       │   ├── componentMapper.ts
│       │   ├── codeGenerator.ts
│       │   └── skillLoader.ts
│       ├── routes/
│       │   └── generate.ts
│       └── skills/          # 设计规范
│           ├── tokens.json
│           ├── components.json
│           └── layout.json
│
└── client/                   # Vue 前端
    └── src/
        ├── components/
        │   ├── DesignInput.vue
        │   ├── CodePreview.vue
        │   └── LivePreview.vue
        ├── stores/
        │   └── designStore.ts
        └── views/
            └── Home.vue
```

---

## 设计规范 (Skill)

### Design Tokens

```json
{
  "colors": {
    "primary": "#0066FF",
    "text": { "primary": "#333333" }
  },
  "font": {
    "family": "system-ui, sans-serif"
  }
}
```

### 组件映射

```json
{
  "button": {
    "devComponent": "MyButton",
    "propsMap": {
      "buttonType": "type",
      "buttonSize": "size"
    }
  }
}
```

---

## 路线图

- [x] 文字描述生成代码
- [ ] 图片上传生成代码
- [ ] 多套 Design Skill
- [ ] 设计还原度检测
- [ ] 组件属性智能推断

---

## License

MIT
