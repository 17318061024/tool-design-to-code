// 类型定义 - 与后端保持一致

export interface DesignTokens {
  colors: {
    primary: { value: string; description?: string };
    secondary: { value: string; description?: string };
    text: {
      primary: { value: string };
      secondary: { value: string };
      placeholder: { value: string };
    };
    border: {
      default: { value: string };
      focus: { value: string };
    };
    background: {
      page: { value: string };
      card: { value: string };
    };
    status: {
      success: { value: string };
      warning: { value: string };
      error: { value: string };
      info: { value: string };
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

export interface ComponentMapping {
  devComponent: string;
  import: string;
  variants?: {
    type?: string[];
    size?: string[];
  };
  propsMap: Record<string, string>;
  slots?: Record<string, string>;
}

export interface GenerateRequest {
  userRequest: string;
  designImage?: string;
}

export interface GenerateResponse {
  code: string;
  preview: string;
  components: string[];
  tokens: DesignTokens;
}

export interface Skill {
  id: string;
  name: string;
  version: string;
  tokens: DesignTokens;
  components: {
    mappings: Record<string, ComponentMapping>;
  };
  layout: any;
  createdAt: number;
  updatedAt: number;
}
