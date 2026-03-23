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

    // 处理子元素
    const slots = this.mapSlots(designElement, mapping);

    return {
      component: mapping.devComponent,
      props,
      slots,
      imports: [mapping.import]
    };
  }

  // 映射多个设计元素
  mapAll(elements: DesignElement[]): MappingResult[] {
    return elements.map(el => this.map(el));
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
