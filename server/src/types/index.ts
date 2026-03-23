// 类型定义
export interface DesignToken {
  value: string;
  description?: string;
}

export interface DesignTokens {
  colors: {
    primary: DesignToken;
    secondary: DesignToken;
    text: {
      primary: DesignToken;
      secondary: DesignToken;
      placeholder: DesignToken;
    };
    border: {
      default: DesignToken;
      focus: DesignToken;
    };
    status: {
      success: DesignToken;
      warning: DesignToken;
      error: DesignToken;
      info: DesignToken;
    };
  };
  font: {
    family: string;
    size: {
      h1: string;
      h2: string;
      h3: string;
      body: string;
      small: string;
    };
    weight: {
      bold: number;
      regular: number;
    };
  };
  spacing: {
    unit: number;
    scale: number[];
  };
  borderRadius: {
    none: string;
    small: string;
    medium: string;
    large: string;
    full: string;
  };
}

export interface ComponentVariant {
  type?: string[];
  size?: string[];
}

export interface ComponentMapping {
  devComponent: string;
  import: string;
  variants?: ComponentVariant;
  propsMap: Record<string, string>;
  slots?: Record<string, string>;
}

export interface ComponentMappings {
  mappings: Record<string, ComponentMapping>;
}

export interface GridConfig {
  columns: number;
  breakpoints: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
}

export interface LayoutRules {
  grid: GridConfig;
  container: {
    maxWidth: number;
    padding: string;
  };
  spacing: {
    pageGap: number;
    sectionGap: number;
    componentGap: number;
  };
}

// 设计元素（AI 解析后的结构）
export interface DesignElement {
  type: string;
  props: Record<string, any>;
  children?: DesignElement[];
  slot?: string;
  text?: string;
}

// 代码生成结果
export interface GenerateRequest {
  userRequest: string;
  designImage?: string; // base64 or URL
  pageType?: string;
  elements?: DesignElement[];
}

export interface GenerateResponse {
  code: string;
  preview: string;
  components: string[];
  tokens: DesignTokens;
}

// 组件映射结果
export interface MappingResult {
  component: string;
  props: Record<string, any>;
  slots: Record<string, any>;
  imports: string[];
}

// Skill 配置
export interface DesignSkill {
  id: string;
  name: string;
  version: string;
  tokens: DesignTokens;
  components: ComponentMappings;
  layout: LayoutRules;
  createdAt: number;
  updatedAt: number;
}
