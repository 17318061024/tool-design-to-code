import type { ComponentMapping, DesignElement, MappingResult } from '../types/index.js';

export class ComponentMapper {
  private mappings: Record<string, ComponentMapping>;

  constructor(mappings: Record<string, ComponentMapping>) {
    this.mappings = mappings;
  }

  // 映射单个设计元素
  map(designElement: DesignElement): MappingResult {
    const mapping = this.mappings[designElement.type];

    if (!mapping) {
      // 兜底到基础 div
      return this.mapToDiv(designElement);
    }

    // 转换 props
    const props = this.mapProps(designElement.props, mapping.propsMap);

    // 智能推断缺失的 props
    const inferredProps = this.inferProps(designElement, props);

    // 处理子元素
    const slots = this.mapSlots(designElement, mapping);

    return {
      component: mapping.devComponent,
      props: inferredProps,
      slots,
      imports: [mapping.import]
    };
  }

  // 映射多个设计元素
  mapAll(elements: DesignElement[]): MappingResult[] {
    return elements.map(el => this.map(el));
  }

  // 智能推断 props
  private inferProps(element: DesignElement, currentProps: Record<string, any>): Record<string, any> {
    const props = { ...currentProps };
    const type = element.type;

    // 根据组件类型推断 props
    switch (type) {
      case 'button':
        // 推断按钮类型
        if (!props.type) {
          const text = this.getElementText(element);
          if (text?.includes('登录') || text?.includes('提交') || text?.includes('确定')) {
            props.type = 'primary';
          } else if (text?.includes('取消') || text?.includes('返回')) {
            props.type = 'default';
          } else if (text?.includes('删除') || text?.includes('移除')) {
            props.type = 'danger';
          }
        }
        // 推断按钮文字
        if (!props.defaultText) {
          const text = this.getElementText(element);
          if (text) props.defaultText = text;
        }
        break;

      case 'title':
        // 推断标题级别
        if (!props.level) {
          const text = this.getElementText(element);
          if (text && text.length > 20) {
            props.level = 1;
          } else if (text && text.length > 10) {
            props.level = 2;
          } else {
            props.level = 3;
          }
        }
        // 推断标题文字
        if (!props.defaultText) {
          const text = this.getElementText(element);
          if (text) props.defaultText = text;
        }
        break;

      case 'text':
        // 推断文本类型
        if (!props.type) {
          const text = this.getElementText(element);
          if (text?.includes('成功')) {
            props.type = 'success';
          } else if (text?.includes('警告') || text?.includes('注意')) {
            props.type = 'warning';
          } else if (text?.includes('错误') || text?.includes('失败')) {
            props.type = 'danger';
          }
        }
        break;

      case 'input':
        // 推断输入框类型
        if (!props.placeholder) {
          const label = this.getParentLabel(element);
          if (label) {
            if (label.includes('密码')) {
              props.type = 'password';
            } else if (label.includes('邮箱')) {
              props.placeholder = `请输入${label}`;
            } else if (label.includes('手机')) {
              props.placeholder = `请输入${label}`;
              props.type = 'tel';
            } else {
              props.placeholder = `请输入${label}`;
            }
          } else {
            props.placeholder = '请输入内容';
          }
        }
        break;

      case 'table':
        // 推断表格数据
        if (!props.data || props.data.length === 0) {
          // 生成示例数据
          const columns = props.columns || [];
          if (columns.length > 0) {
            props.data = this.generateSampleData(columns);
          }
        }
        break;

      case 'pagination':
        // 推断分页参数
        if (!props.total) {
          props.total = 50;
        }
        if (!props.pageSize) {
          props.pageSize = 10;
        }
        if (!props.current) {
          props.current = 1;
        }
        break;

      case 'card':
        // 推断卡片标题
        const cardTitle = element.children?.find(c => c.type === 'title');
        if (cardTitle && !props.title) {
          props.title = this.getElementText(cardTitle);
        }
        break;
    }

    return props;
  }

  // 获取元素的文本内容
  private getElementText(element: DesignElement): string | null {
    // 从 props 中获取 text 或 defaultText
    if (element.props?.text) return element.props.text;
    if (element.props?.defaultText) return element.props.defaultText;

    // 从 children 中获取
    if (element.children) {
      for (const child of element.children) {
        if (child.text) return child.text;
        if (child.type === 'text' && child.props?.defaultText) {
          return child.props.defaultText;
        }
      }
    }

    return null;
  }

  // 获取父元素的 label
  private getParentLabel(element: DesignElement): string | null {
    // 尝试从相邻元素获取 label
    if (element.props?.label) return element.props.label;
    return null;
  }

  // 生成示例数据
  private generateSampleData(columns: any[]): Record<string, any>[] {
    const data: Record<string, any>[] = [];
    for (let i = 1; i <= 5; i++) {
      const row: Record<string, any> = { id: i };
      for (const col of columns) {
        const key = col.dataIndex || col.key || '';
        if (key.includes('name') || key.includes('姓名')) {
          row[key] = `用户${i}`;
        } else if (key.includes('email') || key.includes('邮箱')) {
          row[key] = `user${i}@example.com`;
        } else if (key.includes('phone') || key.includes('手机')) {
          row[key] = `138****${String(i).padStart(4, '0')}`;
        } else if (key.includes('age') || key.includes('年龄')) {
          row[key] = 20 + i;
        } else if (key.includes('status') || key.includes('状态')) {
          row[key] = i % 2 === 0 ? '启用' : '禁用';
        } else if (key.includes('date') || key.includes('日期')) {
          row[key] = `2024-01-${String(i).padStart(2, '0')}`;
        } else {
          row[key] = `数据${i}`;
        }
      }
      data.push(row);
    }
    return data;
  }

  // 将 props 按照映射规则转换
  private mapProps(
    designProps: Record<string, any>,
    propsMap: Record<string, string>
  ): Record<string, any> {
    const props: Record<string, any> = {};

    if (!designProps) return props;

    for (const [designProp, value] of Object.entries(designProps)) {
      if (value === undefined || value === null) continue;

      const mappedProp = propsMap[designProp];
      if (mappedProp) {
        props[mappedProp] = value;
      }
    }

    return props;
  }

  // 映射 slots/children
  private mapSlots(
    designElement: DesignElement,
    mapping: ComponentMapping
  ): Record<string, any[]> {
    const slots: Record<string, any[]> = {};

    if (!designElement.children || designElement.children.length === 0) {
      return slots;
    }

    // 如果有指定 slot，按照 slot 分类
    const slottedChildren = designElement.children.filter(child => child.slot);
    const defaultChildren = designElement.children.filter(child => !child.slot);

    // 处理有 slot 的子元素
    for (const child of slottedChildren) {
      const slotName = child.slot!;
      if (!slots[slotName]) {
        slots[slotName] = [];
      }
      slots[slotName].push(this.map(child));
    }

    // 处理默认 slot 的子元素
    if (defaultChildren.length > 0) {
      slots.default = defaultChildren.map(child => this.map(child));
    }

    // 如果组件没有定义 slots，则所有子元素作为默认 slot
    if (!mapping.slots && defaultChildren.length > 0) {
      slots.default = defaultChildren.map(child => this.map(child));
    }

    return slots;
  }

  // 兜底到 div
  private mapToDiv(designElement: DesignElement): MappingResult {
    const props: Record<string, any> = { ...designElement.props };

    // 处理样式
    if (props.style) {
      props.class = props.class ? `${props.class} ${props.style}` : props.style;
      delete props.style;
    }

    // 处理子元素
    const slots: Record<string, any[]> = {};
    if (designElement.children && designElement.children.length > 0) {
      slots.default = designElement.children.map(child => this.map(child));
    }

    return {
      component: 'div',
      props,
      slots,
      imports: []
    };
  }

  // 检查组件是否存在
  hasMapping(componentType: string): boolean {
    return !!this.mappings[componentType];
  }

  // 获取组件的变体选项
  getVariants(componentType: string): Record<string, string[]> | null {
    const mapping = this.mappings[componentType];
    return (mapping?.variants as Record<string, string[]> || null);
  }
}

export default ComponentMapper;
