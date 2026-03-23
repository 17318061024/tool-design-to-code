import { Router, Request, Response } from 'express';
import { getOrchestrator } from '../agents/orchestrator.js';
import skillLoader from '../services/skillLoader.js';

const router = Router();

// 获取设计规范
router.get('/skills', async (_req: Request, res: Response) => {
  try {
    const skill = await skillLoader.loadAll();
    res.json(skill);
  } catch (error: any) {
    console.error('Error loading skills:', error);
    res.status(500).json({ error: error.message });
  }
});

// 获取可用组件列表
router.get('/components', async (_req: Request, res: Response) => {
  try {
    const orchestrator = await getOrchestrator();
    const components = orchestrator.getAvailableComponents();
    res.json({ components });
  } catch (error: any) {
    console.error('Error getting components:', error);
    res.status(500).json({ error: error.message });
  }
});

// 生成页面代码
router.post('/generate', async (req: Request, res: Response) => {
  try {
    const { userRequest, designImage } = req.body;

    if (!userRequest) {
      res.status(400).json({ error: '请提供需求描述' });
      return;
    }

    console.log('收到生成请求:', userRequest);

    const orchestrator = await getOrchestrator();
    const result = await orchestrator.run(userRequest);

    res.json(result);
  } catch (error: any) {
    console.error('Error generating:', error);
    const message = error?.message || error?.toString() || 'Unknown error';
    res.status(500).json({ error: message });
  }
});

// 验证组件映射
router.post('/validate-mapping', async (req: Request, res: Response) => {
  try {
    const { componentType } = req.body;

    if (!componentType) {
      res.status(400).json({ error: '请提供组件类型' });
      return;
    }

    const skill = await skillLoader.loadAll();
    const mapping = skill.components.mappings[componentType];

    if (!mapping) {
      res.status(404).json({ error: '组件映射不存在', available: Object.keys(skill.components.mappings) });
      return;
    }

    res.json(mapping);
  } catch (error: any) {
    console.error('Error validating mapping:', error);
    res.status(500).json({ error: error.message });
  }
});

export { router as generateRouter };
