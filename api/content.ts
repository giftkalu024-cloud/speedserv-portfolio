import type { IncomingMessage, ServerResponse } from 'node:http';
import { applyApiSecurityHeaders, loadSavedSiteContent } from './_lib/portfolioServer.ts';

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
}

export default async function handler(req: IncomingMessage, res: VercelResponse) {
  applyApiSecurityHeaders(res);

  if (req.method !== 'GET') {
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  try {
    const content = await loadSavedSiteContent();
    res.status(200).json({ ok: true, content });
  } catch {
    res.status(200).json({ ok: true, content: null });
  }
}
