import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  applyApiSecurityHeaders,
  EMAIL_REGEX,
  isRateLimited,
  sanitizeSingleLine,
  sanitizeText,
  saveNewInquiry,
  sendViaResend,
  type ContactPayload,
} from './_lib/portfolioServer.ts';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
}

async function readJsonBody(req: VercelRequest): Promise<Record<string, unknown> | null> {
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
    if (totalBytes > 16 * 1024) return null;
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

export default async function handler(req: VercelRequest, res: VercelResponse) {
  applyApiSecurityHeaders(res);

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  const forwarded = req.headers['x-forwarded-for'];
  const clientIp =
    (Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(',')[0]?.trim()) ||
    req.socket?.remoteAddress ||
    'unknown';

  if (isRateLimited(clientIp)) {
    res.status(429).json({
      ok: false,
      error: 'Too many inquiries sent from this connection. Please wait a few minutes and try again.',
    });
    return;
  }

  const body = await readJsonBody(req);
  if (!body) {
    res.status(400).json({ ok: false, error: 'Invalid request payload.' });
    return;
  }

  const payload: ContactPayload = {
    name: sanitizeSingleLine(body.name, 120),
    email: sanitizeSingleLine(body.email, 200).replace(/\s+/g, ''),
    business: sanitizeSingleLine(body.business, 160),
    service: sanitizeSingleLine(body.service, 120),
    message: sanitizeText(body.message, 4000),
  };

  if (!payload.name) {
    res.status(400).json({ ok: false, error: 'Please enter your name.' });
    return;
  }
  if (!payload.email || !EMAIL_REGEX.test(payload.email)) {
    res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
    return;
  }
  if (!payload.service) {
    res.status(400).json({ ok: false, error: 'Please select a service of interest.' });
    return;
  }
  if (!payload.message) {
    res.status(400).json({ ok: false, error: 'Please include a short message.' });
    return;
  }

  try {
    const { savedToSupabase } = await saveNewInquiry(payload);

    const resendApiKey = process.env.RESEND_API_KEY?.trim() || '';
    const contactToEmail = process.env.CONTACT_TO_EMAIL?.trim() || '';
    const isEmailConfigured =
      resendApiKey.length > 0 &&
      resendApiKey !== 'MY_RESEND_API_KEY' &&
      EMAIL_REGEX.test(contactToEmail) &&
      !contactToEmail.includes('yourdomain-placeholder.com');

    if (isEmailConfigured) {
      const sent = await sendViaResend(resendApiKey, contactToEmail, payload);
      if (sent) {
        res.status(200).json({
          ok: true,
          mode: 'email',
          message: 'Thank you—your message has been sent directly to Gift Kalu.',
        });
        return;
      }
    }

    if (savedToSupabase) {
      res.status(200).json({
        ok: true,
        mode: 'supabase',
        message:
          'Thank you—your inquiry has been saved directly to Gift Kalu’s portfolio database. You can also send a direct email copy below if you prefer.',
      });
      return;
    }

    res.status(200).json({
      ok: true,
      mode: 'saved_locally',
      message:
        'Your inquiry passed validation and is saved in the dashboard. You can also open your email app below to send a copy directly.',
    });
  } catch {
    res.status(500).json({
      ok: false,
      error: 'Unable to process your inquiry right now. Please use the direct email link instead.',
    });
  }
}
