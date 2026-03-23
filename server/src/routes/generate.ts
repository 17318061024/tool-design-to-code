import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { getOrchestrator } from '../agents/orchestrator.js';
import skillLoader from '../services/skillLoader.js';
import { analyzeDesignImageFromBase64 } from '../services/imageAnalyzer.js';
import { DesignAnalyzer } from '../agents/designer.js';
import { checkDesignFidelity, quickFidelityCheck } from '../services/designFidelityChecker.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const router = Router();

// 配置 multer 用于文件上传
const upload = multer({
  dest: path.join(__dirname, '../../uploads/'),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req: any, file: any, cb: any) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('只支持图片文件'));
    }
  }
});

// 确保上传目录存在
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// 获取所有可用的 Design Skill
router.get('/skills', async (_req: Request, res: Response) => {
  try {
    const skill = await skillLoader.loadAll();
    res.json(skill);
  } catch (error: any) {
    console.error('Error loading skills:', error);
    res.status(500).json({ error: error.message });
  }
});

// 获取多套 Design Skill 列表
router.get('/skills/list', async (_req: Request, res: Response) => {
  try {
    const skillsDir = path.join(__dirname, '../skills');
    const files = fs.readdirSync(skillsDir);

    // 提取 tokens 文件
    const tokenFiles = files.filter(f => f.startsWith('tokens') && f.endsWith('.json'));

    const skills = tokenFiles.map(file => {
      const name = file.replace('tokens-', '').replace('.json', '');
      const displayName = name === 'tokens' ? '默认风格' :
        name === 'dark' ? '深色模式' :
        name === 'ecommerce' ? '电商风格' :
        name === 'admin' ? '后台管理' :
        name === 'mobile' ? '移动端' : name;

      return {
        id: name === 'tokens' ? 'default' : name,
        file,
        name: displayName
      };
    });

    res.json({ skills });
  } catch (error: any) {
    console.error('Error listing skills:', error);
    res.status(500).json({ error: error.message });
  }
});

// 加载指定风格的设计规范
router.get('/skills/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const tokens = await skillLoader.loadTokensByStyle(id);
    res.json(tokens);
  } catch (error: any) {
    console.error('Error loading skill:', error);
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

// 生成页面代码 - 从文字需求
router.post('/generate', async (req: Request, res: Response) => {
  try {
    const { userRequest, designImage, skillId } = req.body;

    if (!userRequest && !designImage) {
      res.status(400).json({ error: '请提供需求描述或设计图片' });
      return;
    }

    console.log('收到生成请求:', userRequest || '图片分析');

    const orchestrator = await getOrchestrator();

    // 如果有设计图片，先分析图片
    if (designImage) {
      const tokens = await skillLoader.loadTokensByStyle(skillId || 'default');
      const analyzer = new DesignAnalyzer(tokens);
      const elements = await analyzer.analyzeFromImage(designImage);

      // 使用分析出的元素生成代码
      const result = await orchestrator.runFromElements(userRequest || '图片分析生成', elements);
      res.json(result);
    } else {
      // 纯文字需求
      const result = await orchestrator.run(userRequest);
      res.json(result);
    }
  } catch (error: any) {
    console.error('Error generating:', error);
    const message = error?.message || error?.toString() || 'Unknown error';
    res.status(500).json({ error: message });
  }
});

// 上传图片并分析
router.post('/analyze-image', upload.single('image'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: '请上传图片文件' });
      return;
    }

    console.log('收到图片分析请求:', req.file.originalname);

    // 读取图片文件并转为 base64
    const imageBuffer = fs.readFileSync(req.file.path);
    const base64Data = imageBuffer.toString('base64');

    // 分析图片
    const tokens = await skillLoader.loadTokensByStyle('default');
    const result = await analyzeDesignImageFromBase64(base64Data, tokens);

    // 清理上传的文件
    fs.unlinkSync(req.file.path);

    res.json({
      elements: result.elements,
      description: result.description
    });
  } catch (error: any) {
    console.error('Error analyzing image:', error);
    // 清理上传的文件
    if (req.file && req.file.path) {
      try {
        fs.unlinkSync(req.file.path);
      } catch {}
    }
    res.status(500).json({ error: error.message });
  }
});

// base64 图片分析
router.post('/analyze-image-base64', async (req: Request, res: Response) => {
  try {
    const { image, skillId } = req.body;

    if (!image) {
      res.status(400).json({ error: '请提供图片数据' });
      return;
    }

    console.log('收到 base64 图片分析请求');

    // 分析图片
    const tokens = await skillLoader.loadTokensByStyle(skillId || 'default');
    const result = await analyzeDesignImageFromBase64(image, tokens);

    res.json({
      elements: result.elements,
      description: result.description
    });
  } catch (error: any) {
    console.error('Error analyzing image:', error);
    res.status(500).json({ error: error.message });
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

// 设计还原度检测
router.post('/fidelity-check', async (req: Request, res: Response) => {
  try {
    const { originalElements, generatedElements, useAI } = req.body;

    if (!originalElements || !Array.isArray(originalElements)) {
      res.status(400).json({ error: '请提供原始设计元素' });
      return;
    }

    if (!generatedElements || !Array.isArray(generatedElements)) {
      res.status(400).json({ error: '请提供生成的代码元素' });
      return;
    }

    const tokens = await skillLoader.loadTokensByStyle('default');

    let result;
    if (useAI) {
      // 使用 AI 进行深度检测
      result = await checkDesignFidelity(originalElements, generatedElements, tokens);
    } else {
      // 使用快速检测
      result = quickFidelityCheck(originalElements, generatedElements);
    }

    res.json(result);
  } catch (error: any) {
    console.error('Error checking fidelity:', error);
    res.status(500).json({ error: error.message });
  }
});

export { router as generateRouter };
