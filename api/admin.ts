import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  applyApiSecurityHeaders,
  claimInitialAdminPassword,
  createSessionToken,
  deleteInquiryById,
  externalizePublicMedia,
  getAdminAuthStatus,
  isRateLimited,
  listAllInquiries,
  markInquiryStatus,
  sanitizePortfolioContent,
  sanitizeSingleLine,
  saveSiteContent,
  verifyAdminPassword,
  verifySessionToken,
} from './_lib/portfolioServer.ts';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
}

async function readJsonBody(
  req: VercelRequest,
  maxBytes = 3 * 1024 * 1024
): Promise<Record<string, unknown> | null> {
  if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : null;
    } catch {
      return null;
    }
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > maxBytes) return null;
    chunks.push(buf);
  }
  if (chunks.length === 0) return null;
  try {
    const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

function getActionFromQuery(req: VercelRequest): string {
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    return url.searchParams.get('action') || 'status';
  } catch {
    return 'status';
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  applyApiSecurityHeaders(res);

  if (req.method === 'GET') {
    const action = getActionFromQuery(req);
    if (action === 'status') {
      const status = await getAdminAuthStatus();
      res.status(200).json({ ok: true, ...status });
      return;
    }

    if (action === 'inquiries') {
      if (!verifySessionToken(req.headers.authorization)) {
        res.status(401).json({ ok: false, error: 'Please sign in as the owner first.' });
        return;
      }
      const result = await listAllInquiries();
      res.status(200).json({ ok: true, ...result });
      return;
    }

    res.status(400).json({ ok: false, error: 'Unsupported action.' });
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  const body = await readJsonBody(req);
  if (!body || typeof body.action !== 'string') {
    res.status(400).json({ ok: false, error: 'Missing request action.' });
    return;
  }

  const forwarded = req.headers['x-forwarded-for'];
  const clientIp =
    (Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(',')[0]?.trim()) ||
    req.socket?.remoteAddress ||
    'unknown';

  if (body.action === 'setup') {
    if (isRateLimited(`setup:${clientIp}`)) {
      res.status(429).json({ ok: false, error: 'Too many attempts. Please wait a few minutes.' });
      return;
    }
    const password = typeof body.password === 'string' ? body.password.trim() : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({
        ok: false,
        error: 'Please choose a password between 8 and 128 characters.',
      });
      return;
    }
    const claimed = await claimInitialAdminPassword(password);
    if (!claimed) {
      res.status(409).json({
        ok: false,
        error: 'An owner password is already configured. Please sign in instead.',
      });
      return;
    }
    const token = createSessionToken();
    res.status(200).json({ ok: true, token });
    return;
  }

  if (body.action === 'login') {
    if (isRateLimited(`login:${clientIp}`)) {
      res.status(429).json({ ok: false, error: 'Too many sign-in attempts. Please wait a few minutes.' });
      return;
    }
    const password = typeof body.password === 'string' ? body.password.trim() : '';
    if (!password || password.length > 128) {
      res.status(400).json({ ok: false, error: 'Please enter a valid owner password.' });
      return;
    }
    const valid = await verifyAdminPassword(password);
    if (!valid) {
      res.status(401).json({ ok: false, error: 'Incorrect password.' });
      return;
    }
    const token = createSessionToken();
    res.status(200).json({ ok: true, token });
    return;
  }

  // All remaining actions require a valid verified owner session token
  if (!verifySessionToken(req.headers.authorization)) {
    res.status(401).json({ ok: false, error: 'Your session expired. Please sign in again.' });
    return;
  }

  if (body.action === 'saveContent') {
    if (!body.content || typeof body.content !== 'object' || Array.isArray(body.content)) {
      res.status(400).json({ ok: false, error: 'Invalid content payload.' });
      return;
    }
    try {
      const sanitized = sanitizePortfolioContent(body.content as Record<string, unknown>);
      const { savedToSupabase, mergedContent } = await saveSiteContent(sanitized);
      res.status(200).json({
        ok: true,
        savedToSupabase,
        content: externalizePublicMedia(mergedContent),
        message: savedToSupabase
          ? 'Changes saved to Supabase and published live.'
          : 'Changes saved on the server and published live.',
      });
    } catch (err) {
      res.status(500).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to save portfolio updates.',
      });
    }
    return;
  }

  if (body.action === 'updateInquiryStatus') {
    const id = sanitizeSingleLine(body.id, 120);
    if (!id) {
      res.status(400).json({ ok: false, error: 'Missing inquiry ID.' });
      return;
    }
    if (body.status !== 'replied' && body.status !== 'new') {
      res.status(400).json({ ok: false, error: 'Invalid inquiry status.' });
      return;
    }
    await markInquiryStatus(id, body.status);
    res.status(200).json({ ok: true });
    return;
  }

  if (body.action === 'deleteInquiry') {
    const id = sanitizeSingleLine(body.id, 120);
    if (!id) {
      res.status(400).json({ ok: false, error: 'Missing inquiry ID.' });
      return;
    }
    await deleteInquiryById(id);
    res.status(200).json({ ok: true });
    return;
  }

  res.status(400).json({ ok: false, error: 'Unknown admin action.' });
}
