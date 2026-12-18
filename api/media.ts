import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  applyApiSecurityHeaders,
  extractMediaImageByTarget,
} from './_lib/portfolioServer.ts';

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

  let target = '';
  let version = '';
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    target = url.searchParams.get('target') || '';
    version = url.searchParams.get('v') || '';
  } catch {
    res.status(400).json({ ok: false, error: 'Invalid media request.' });
    return;
  }

  if (!target) {
    res.status(400).json({ ok: false, error: 'Missing media target.' });
    return;
  }

  const media = await extractMediaImageByTarget(target);
  if (!media) {
    res.status(404).json({ ok: false, error: 'Media not found.' });
    return;
  }

  const isVersionMatch = Boolean(version && version === media.hash);
  res.setHeader('Content-Type', media.mimeType);
  res.setHeader('Content-Length', String(media.buffer.length));
  res.setHeader(
    'Cache-Control',
    isVersionMatch
      ? 'public, max-age=31536000, s-maxage=31536000, immutable'
      : 'public, max-age=60, s-maxage=60'
  );
  res.statusCode = 200;
  res.end(media.buffer);
}
