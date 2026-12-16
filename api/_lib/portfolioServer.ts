import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

export interface ContactPayload {
  name: string;
  email: string;
  business: string;
  service: string;
  message: string;
}

export interface InquiryRecord extends ContactPayload {
  id: string;
  submittedAt: string;
  status: 'new' | 'replied';
}

interface AdminAuthRecord {
  salt: string;
  hash: string;
  claimedAt: string;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 15;
const rateLimitStore = new Map<string, RateLimitEntry>();
const FALLBACK_SIGNING_SECRET = crypto.randomBytes(32).toString('hex');

export function isRateLimited(ipKey: string): boolean {
  const now = Date.now();
  if (rateLimitStore.size > 500) {
    for (const [key, entry] of rateLimitStore.entries()) {
      if (now > entry.resetAt) {
        rateLimitStore.delete(key);
      }
    }
  }
  const existing = rateLimitStore.get(ipKey);
  if (!existing || now > existing.resetAt) {
    rateLimitStore.set(ipKey, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) {
    return true;
  }
  existing.count += 1;
  return false;
}

export function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeSingleLine(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\r\n\u0000-\u001F\u007F]+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function applyApiSecurityHeaders(res: { setHeader: (name: string, value: string) => void }): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
}

function sanitizeSafeUrl(value: unknown, fallback = ''): string {
  const raw = sanitizeSingleLine(value, 2000);
  if (!raw) return fallback;
  if (raw.startsWith('#') || (raw.startsWith('/') && !raw.startsWith('//'))) {
    return raw;
  }
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return fallback;
  }
  return fallback;
}

function sanitizeSafeImageValue(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (
    /^data:image\/(jpeg|jpg|png|webp|gif);base64,[a-zA-Z0-9+/=]+$/i.test(trimmed) &&
    trimmed.length <= 2_500_000
  ) {
    return trimmed;
  }
  return sanitizeSafeUrl(trimmed, '');
}

export function sanitizePortfolioContent(input: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};

  if (input.founder && typeof input.founder === 'object' && !Array.isArray(input.founder)) {
    const f = input.founder as Record<string, unknown>;
    out.founder = {
      name: sanitizeSingleLine(f.name, 120),
      role: sanitizeSingleLine(f.role, 120),
      company: sanitizeSingleLine(f.company, 160),
      headshotUrl: sanitizeSafeImageValue(f.headshotUrl),
      aboutImageUrl: sanitizeSafeImageValue(f.aboutImageUrl),
      introVideoUrl: sanitizeSafeUrl(f.introVideoUrl, ''),
      introVideoPlaceholderLabel: sanitizeSingleLine(f.introVideoPlaceholderLabel, 180),
      bookingUrl: sanitizeSafeUrl(f.bookingUrl, ''),
      bookingButtonLabel: sanitizeSingleLine(f.bookingButtonLabel, 120),
      bookingPlaceholderLabel: sanitizeSingleLine(f.bookingPlaceholderLabel, 180),
      linkedinPlaceholderLabel: sanitizeSingleLine(f.linkedinPlaceholderLabel, 180),
      linkedinUrl: sanitizeSafeUrl(f.linkedinUrl, '#contact'),
    };
  }

  if (input.contact && typeof input.contact === 'object' && !Array.isArray(input.contact)) {
    const c = input.contact as Record<string, unknown>;
    const rawEmail = sanitizeSingleLine(c.emailAddress, 200).replace(/\s+/g, '');
    out.contact = {
      emailAddress: EMAIL_REGEX.test(rawEmail) ? rawEmail : 'hello@yourdomain-placeholder.com',
      emailPlaceholderNotice: sanitizeSingleLine(c.emailPlaceholderNotice, 200),
      locationLabel: sanitizeSingleLine(c.locationLabel, 200),
      responseExpectation: sanitizeSingleLine(c.responseExpectation, 240),
    };
  }

  if (Array.isArray(input.socialLinks)) {
    out.socialLinks = input.socialLinks
      .slice(0, 12)
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item) => ({
        platform: sanitizeSingleLine(item.platform, 80),
        placeholderLabel: sanitizeSingleLine(item.placeholderLabel, 120),
        href: sanitizeSafeUrl(item.href, '#contact'),
      }));
  }

  if (Array.isArray(input.services)) {
    out.services = input.services
      .slice(0, 12)
      .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
      .map((s) => ({
        id: sanitizeSingleLine(s.id, 80),
        number: sanitizeSingleLine(s.number, 16),
        shortTabLabel: sanitizeSingleLine(s.shortTabLabel, 60),
        title: sanitizeSingleLine(s.title, 160),
        selectValue: sanitizeSingleLine(s.selectValue, 160),
        plainSummary: sanitizeText(s.plainSummary, 1000),
        howItHelps: sanitizeText(s.howItHelps, 1000),
        workSlots: Array.isArray(s.workSlots)
          ? s.workSlots
              .slice(0, 20)
              .filter((w): w is Record<string, unknown> => Boolean(w && typeof w === 'object'))
              .map((w) => ({
                id: sanitizeSingleLine(w.id, 100),
                slotTitle: sanitizeSingleLine(w.slotTitle, 160),
                clientPlaceholder: sanitizeSingleLine(w.clientPlaceholder, 160),
                imageUrl: sanitizeSafeImageValue(w.imageUrl),
                imagePlaceholderLabel: sanitizeSingleLine(w.imagePlaceholderLabel, 160),
                imageInstructions: sanitizeSingleLine(w.imageInstructions, 240),
                projectUrl: sanitizeSafeUrl(w.projectUrl, ''),
                projectLinkLabel: sanitizeSingleLine(w.projectLinkLabel, 120),
                projectLinkPlaceholder: sanitizeSingleLine(w.projectLinkPlaceholder, 200),
                videoUrl: sanitizeSafeUrl(w.videoUrl, ''),
                descriptionPlaceholder: sanitizeText(w.descriptionPlaceholder, 1500),
                outcomePlaceholder: sanitizeText(w.outcomePlaceholder, 1500),
              }))
          : [],
      }));
  }

  if (Array.isArray(input.testimonials)) {
    out.testimonials = input.testimonials
      .slice(0, 30)
      .filter((t): t is Record<string, unknown> => Boolean(t && typeof t === 'object'))
      .map((t) => ({
        id: sanitizeSingleLine(t.id, 100),
        slotLabel: sanitizeSingleLine(t.slotLabel, 160),
        quotePlaceholder: sanitizeText(t.quotePlaceholder, 1500),
        clientNamePlaceholder: sanitizeSingleLine(t.clientNamePlaceholder, 140),
        businessRolePlaceholder: sanitizeSingleLine(t.businessRolePlaceholder, 180),
        serviceTagPlaceholder: sanitizeSingleLine(t.serviceTagPlaceholder, 140),
      }));
  }

  return out;
}

function cleanEnvValue(raw: string | undefined): string {
  const trimmed = raw?.trim() || '';
  return trimmed.replace(/^(['"])(.*)\1$/, '$2').trim();
}

export function getSupabaseConfig(): { baseUrl: string; secretKey: string } | null {
  const rawUrl = cleanEnvValue(process.env.SUPABASE_URL);
  const secretKey =
    cleanEnvValue(process.env.SUPABASE_SECRET_KEY) ||
    cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY);

  if (
    !rawUrl ||
    rawUrl === 'MY_SUPABASE_URL' ||
    !secretKey ||
    secretKey === 'MY_SUPABASE_SECRET_KEY'
  ) {
    return null;
  }

  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    const cleanPath = parsed.pathname.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
    return { baseUrl: `${parsed.origin}${cleanPath}`, secretKey };
  } catch {
    return null;
  }
}

function getSupabaseHeaders(
  secretKey: string,
  extra?: Record<string, string>
): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: secretKey,
    'User-Agent': 'SpeedServ-Server/1.0',
    ...extra,
  };
  // New sb_secret_... keys are opaque (not JWTs) and fail with 401 if sent as Bearer;
  // legacy JWT service_role keys (eyJ...) expect both apikey and Authorization: Bearer.
  if (!secretKey.startsWith('sb_')) {
    headers.Authorization = `Bearer ${secretKey}`;
  }
  return headers;
}

function getEnvAdminPasscode(): string {
  const raw = cleanEnvValue(process.env.ADMIN_PASSCODE);
  if (!raw || raw === 'MY_ADMIN_PASSCODE') return '';
  return raw;
}

function getSigningSecret(): string {
  const configured = process.env.ADMIN_SESSION_SECRET?.trim() || '';
  if (configured) return configured;

  const envPass = getEnvAdminPasscode();
  const sbSecret = getSupabaseConfig()?.secretKey || '';
  if (envPass || sbSecret) {
    return crypto
      .createHmac('sha256', 'speedserv-admin-session-v1')
      .update(`${envPass}\0${sbSecret}`)
      .digest('hex');
  }

  return FALLBACK_SIGNING_SECRET;
}

function hashPassword(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPasswordHash(password: string, record: AdminAuthRecord): boolean {
  const derived = crypto.scryptSync(password, record.salt, 64);
  const stored = Buffer.from(record.hash, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function createSessionToken(): string {
  const payload = {
    role: 'owner',
    exp: Date.now() + 12 * 60 * 60 * 1000,
    nonce: crypto.randomBytes(8).toString('hex'),
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(authHeader: string | undefined): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice('Bearer '.length).trim();
  const dotIndex = token.indexOf('.');
  if (dotIndex <= 0) return false;

  const encoded = token.slice(0, dotIndex);
  const sig = token.slice(dotIndex + 1);
  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');

  if (!safeEqualStrings(sig, expectedSig)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'owner' && typeof parsed.exp === 'number' && Date.now() < parsed.exp;
  } catch {
    return false;
  }
}

async function readLocalJson<T>(filename: string): Promise<T | null> {
  const baseDir = path.resolve(process.cwd(), 'data');
  const targetFile = path.resolve(baseDir, filename);
  if (!targetFile.startsWith(baseDir + path.sep)) return null;
  try {
    const raw = await fs.readFile(targetFile, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

async function writeLocalJson(filename: string, data: unknown): Promise<void> {
  const baseDir = path.resolve(process.cwd(), 'data');
  await fs.mkdir(baseDir, { recursive: true });
  const targetFile = path.resolve(baseDir, filename);
  if (!targetFile.startsWith(baseDir + path.sep)) {
    throw new Error('Invalid local storage path');
  }
  await fs.writeFile(targetFile, JSON.stringify(data, null, 2), 'utf8');
}

async function readSupabaseState<T>(stateId: string): Promise<T | null> {
  const cfg = getSupabaseConfig();
  if (!cfg) return null;
  try {
    const url = `${cfg.baseUrl}/rest/v1/portfolio_state?id=eq.${encodeURIComponent(stateId)}&select=data&limit=1`;
    const res = await fetch(url, {
      headers: getSupabaseHeaders(cfg.secretKey),
    });
    if (!res.ok) return null;
    const rows = (await res.json()) as Array<{ data?: T }>;
    return rows[0]?.data ?? null;
  } catch {
    return null;
  }
}

async function writeSupabaseStateDetailed(
  stateId: string,
  data: unknown
): Promise<{ ok: boolean; reason?: string }> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return {
      ok: false,
      reason:
        'Supabase keys (SUPABASE_URL and SUPABASE_SECRET_KEY) are missing or inactive on this server.',
    };
  }
  try {
    const url = `${cfg.baseUrl}/rest/v1/portfolio_state`;
    const res = await fetch(url, {
      method: 'POST',
      headers: getSupabaseHeaders(cfg.secretKey, {
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      }),
      body: JSON.stringify({
        id: stateId,
        data,
        updated_at: new Date().toISOString(),
      }),
    });
    if (res.ok) return { ok: true };
    let pgMessage = '';
    try {
      const errBody = (await res.json()) as { message?: string; code?: string; hint?: string };
      const parts = [errBody.code, errBody.message, errBody.hint].filter(Boolean);
      pgMessage = sanitizeSingleLine(parts.join(' — '), 220);
    } catch {
      pgMessage = '';
    }
    if (res.status === 401 || res.status === 403) {
      return {
        ok: false,
        reason: `Supabase rejected the key (${res.status})${pgMessage ? `: ${pgMessage}` : ''}. Make sure SUPABASE_SECRET_KEY uses your Secret / service_role key (not the public key).`,
      };
    }
    if (res.status === 404) {
      return {
        ok: false,
        reason: `The portfolio_state table was not found in Supabase (404)${pgMessage ? `: ${pgMessage}` : ''}. Run the setup SQL in your Supabase SQL Editor.`,
      };
    }
    return {
      ok: false,
      reason: `Supabase returned status ${res.status}${pgMessage ? `: ${pgMessage}` : ''}`,
    };
  } catch {
    return { ok: false, reason: 'Could not reach Supabase from this server.' };
  }
}

async function writeSupabaseState(stateId: string, data: unknown): Promise<boolean> {
  const res = await writeSupabaseStateDetailed(stateId, data);
  return res.ok;
}

export async function getAdminAuthStatus(): Promise<{
  envConfigured: boolean;
  claimed: boolean;
  supabaseConfigured: boolean;
}> {
  const envConfigured = Boolean(getEnvAdminPasscode());
  const sbRecord = await readSupabaseState<AdminAuthRecord>('admin_auth');
  const localRecord = sbRecord ? null : await readLocalJson<AdminAuthRecord>('admin-auth.json');
  const claimed = Boolean(sbRecord?.hash || localRecord?.hash);
  return {
    envConfigured,
    claimed,
    supabaseConfigured: Boolean(getSupabaseConfig()),
  };
}

export async function claimInitialAdminPassword(password: string): Promise<boolean> {
  if (getEnvAdminPasscode()) return false;
  const status = await getAdminAuthStatus();
  if (status.claimed) return false;

  const { salt, hash } = hashPassword(password);
  const record: AdminAuthRecord = {
    salt,
    hash,
    claimedAt: new Date().toISOString(),
  };

  const savedSb = await writeSupabaseState('admin_auth', record);
  try {
    await writeLocalJson('admin-auth.json', record);
  } catch {
    // Vercel read-only filesystem is expected when Supabase handles persistence
    if (!savedSb) return false;
  }
  return true;
}

export async function verifyAdminPassword(password: string): Promise<boolean> {
  const envPass = getEnvAdminPasscode();
  if (envPass) {
    return safeEqualStrings(password, envPass);
  }

  const sbRecord = await readSupabaseState<AdminAuthRecord>('admin_auth');
  if (sbRecord?.hash && sbRecord?.salt) {
    return verifyPasswordHash(password, sbRecord);
  }

  const localRecord = await readLocalJson<AdminAuthRecord>('admin-auth.json');
  if (localRecord?.hash && localRecord?.salt) {
    return verifyPasswordHash(password, localRecord);
  }

  return false;
}

export async function loadSavedSiteContent(): Promise<Record<string, unknown> | null> {
  const sbContent = await readSupabaseState<Record<string, unknown>>('site_content');
  if (sbContent) return sbContent;
  return await readLocalJson<Record<string, unknown>>('portfolio-content.json');
}

export async function saveSiteContent(
  contentPatch: Record<string, unknown>
): Promise<{ savedToSupabase: boolean; mergedContent: Record<string, unknown> }> {
  const existing = (await loadSavedSiteContent()) || {};
  const mergedContent = {
    ...existing,
    ...contentPatch,
  };

  const sbResult = await writeSupabaseStateDetailed('site_content', mergedContent);
  try {
    await writeLocalJson('portfolio-content.json', mergedContent);
  } catch {
    if (!sbResult.ok) {
      throw new Error(sbResult.reason || 'Unable to persist site content.');
    }
  }
  return { savedToSupabase: sbResult.ok, mergedContent };
}

export async function saveNewInquiry(
  payload: ContactPayload
): Promise<{ savedToSupabase: boolean; savedLocally: boolean }> {
  const record: InquiryRecord = {
    id: crypto.randomUUID(),
    ...payload,
    submittedAt: new Date().toISOString(),
    status: 'new',
  };

  let savedLocally = false;
  try {
    const existing = (await readLocalJson<InquiryRecord[]>('inquiries.json')) || [];
    existing.push(record);
    await writeLocalJson('inquiries.json', existing.slice(-250));
    savedLocally = true;
  } catch {
    savedLocally = false;
  }

  let savedToSupabase = false;
  const cfg = getSupabaseConfig();
  if (cfg) {
    try {
      const res = await fetch(`${cfg.baseUrl}/rest/v1/contact_inquiries`, {
        method: 'POST',
        headers: getSupabaseHeaders(cfg.secretKey, {
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        }),
        body: JSON.stringify({
          name: payload.name,
          email: payload.email,
          business: payload.business || null,
          service: payload.service,
          message: payload.message,
        }),
      });
      savedToSupabase = res.ok;
    } catch {
      savedToSupabase = false;
    }
  }

  return { savedToSupabase, savedLocally };
}

export async function listAllInquiries(): Promise<{
  inquiries: InquiryRecord[];
  source: 'supabase' | 'local';
}> {
  const cfg = getSupabaseConfig();
  if (cfg) {
    try {
      const url = `${cfg.baseUrl}/rest/v1/contact_inquiries?select=*&order=created_at.desc&limit=100`;
      const res = await fetch(url, {
        headers: getSupabaseHeaders(cfg.secretKey),
      });
      if (res.ok) {
        const rows = (await res.json()) as Array<{
          id: string | number;
          created_at?: string;
          name?: string;
          email?: string;
          business?: string | null;
          service?: string;
          message?: string;
          status?: string;
        }>;
        const mapped: InquiryRecord[] = rows.map((row) => ({
          id: String(row.id),
          name: row.name || '',
          email: row.email || '',
          business: row.business || '',
          service: row.service || '',
          message: row.message || '',
          submittedAt: row.created_at || new Date().toISOString(),
          status: row.status === 'replied' ? 'replied' : 'new',
        }));
        return { inquiries: mapped, source: 'supabase' };
      }
    } catch {
      // Fall back to local inquiries file
    }
  }

  const local = (await readLocalJson<InquiryRecord[]>('inquiries.json')) || [];
  return {
    inquiries: [...local].reverse(),
    source: 'local',
  };
}

export async function deleteInquiryById(id: string): Promise<boolean> {
  let deleted = false;
  const cfg = getSupabaseConfig();
  if (cfg && /^\d+$/.test(id)) {
    try {
      const res = await fetch(
        `${cfg.baseUrl}/rest/v1/contact_inquiries?id=eq.${encodeURIComponent(id)}`,
        {
          method: 'DELETE',
          headers: getSupabaseHeaders(cfg.secretKey),
        }
      );
      if (res.ok) deleted = true;
    } catch {
      // Ignore and try local
    }
  }

  try {
    const existing = (await readLocalJson<InquiryRecord[]>('inquiries.json')) || [];
    const filtered = existing.filter((item) => String(item.id) !== id);
    if (filtered.length !== existing.length) {
      await writeLocalJson('inquiries.json', filtered);
      deleted = true;
    }
  } catch {
    // Ignore on read-only filesystem
  }

  return deleted;
}

export async function markInquiryStatus(id: string, status: 'new' | 'replied'): Promise<boolean> {
  let updated = false;
  try {
    const existing = (await readLocalJson<InquiryRecord[]>('inquiries.json')) || [];
    const next = existing.map((item) =>
      String(item.id) === id ? { ...item, status } : item
    );
    await writeLocalJson('inquiries.json', next);
    updated = true;
  } catch {
    // Ignore on read-only filesystem
  }

  const cfg = getSupabaseConfig();
  if (cfg && /^\d+$/.test(id)) {
    try {
      const res = await fetch(
        `${cfg.baseUrl}/rest/v1/contact_inquiries?id=eq.${encodeURIComponent(id)}`,
        {
          method: 'PATCH',
          headers: getSupabaseHeaders(cfg.secretKey, {
            'Content-Type': 'application/json',
            Prefer: 'return=minimal',
          }),
          body: JSON.stringify({ status }),
        }
      );
      if (res.ok) updated = true;
    } catch {
      // Ignore if status column not yet added on Supabase
    }
  }

  return updated;
}

export async function sendViaResend(
  apiKey: string,
  toEmail: string,
  payload: ContactPayload
): Promise<boolean> {
  const fromEmail =
    sanitizeSingleLine(process.env.RESEND_FROM_EMAIL, 200) ||
    'SpeedServ Portfolio <onboarding@resend.dev>';
  const safeTo = sanitizeSingleLine(toEmail, 200);
  const safeReplyTo = sanitizeSingleLine(payload.email, 200);
  const safeService = sanitizeSingleLine(payload.service, 120);
  const safeBusiness = sanitizeSingleLine(payload.business, 160);
  const subject = `New SpeedServ Inquiry: ${safeService}${safeBusiness ? ` (${safeBusiness})` : ''}`;
  const textBody = [
    'New portfolio inquiry received:',
    '',
    `Name: ${payload.name}`,
    `Email: ${safeReplyTo}`,
    `Business: ${safeBusiness || 'Not provided'}`,
    `Service of interest: ${safeService}`,
    '',
    'Message:',
    payload.message,
  ].join('\n');

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [safeTo],
      reply_to: safeReplyTo,
      subject,
      text: textBody,
    }),
  });

  return response.ok;
}
