import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'node:path';
import adminHandler from './api/admin.ts';
import contactHandler from './api/contact.ts';
import contentHandler from './api/content.ts';
import mediaHandler from './api/media.ts';
import { getSupabaseConfig } from './api/_lib/portfolioServer.ts';

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, supabaseConfigured: Boolean(getSupabaseConfig()) });
  });

  app.use('/api/content', express.json({ limit: '16kb' }), (req: Request, res: Response) => {
    void contentHandler(req, res as never);
  });

  app.get('/api/media', (req: Request, res: Response) => {
    void mediaHandler(req, res as never);
  });

  app.use('/api/contact', express.json({ limit: '16kb' }), (req: Request, res: Response) => {
    void contactHandler(req as never, res as never);
  });

  app.use('/api/admin', express.json({ limit: '3mb' }), (req: Request, res: Response) => {
    void adminHandler(req as never, res as never);
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SpeedServ portfolio server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
