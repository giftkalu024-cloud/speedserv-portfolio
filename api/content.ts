import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  applyApiSecurityHeaders,
  externalizePublicMedia,
  loadSavedSiteContent,
} from './_lib/portfolioServer.ts';

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
}

export default async function handler(req: IncomingMessage, res: VercelResponse) {
  applyApiSecurityHeaders(res);
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=10, stale-while-revalidate=120');

  if (req.method !== 'GET') {
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  try {
    const rawContent = await loadSavedSiteContent();
    const content = externalizePublicMedia(rawContent);
    res.status(200).json({ ok: true, content });
  } catch {
    res.status(200).json({ ok: true, content: null });
  }
}
