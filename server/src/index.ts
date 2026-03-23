import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// 加载环境变量 - 使用绝对路径
const envPath = '/Users/shenhaitao/tool-design-to-code/server/.env';
console.log('Loading env from:', envPath);
dotenv.config({ path: envPath });
console.log('Loaded MINIMAX_API_KEY:', process.env.MINIMAX_API_KEY ? 'YES' : 'NO');

import { generateRouter } from './routes/generate.js';

const app = express();
const PORT = process.env.PORT || 3001;

// 中间件
app.use(cors());
app.use(express.json());

// 路由
app.use('/api', generateRouter);

// 健康检查
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

// 错误处理
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Server error:', err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

export default app;
