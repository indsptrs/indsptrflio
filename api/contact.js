// Vercel serverless function: POST /api/contact (ARCHITECTURE.md Section 06).
import { CONTACT_INTERESTS } from '../src/data/site.js';

const MAX_BODY_BYTES = 10 * 1024;
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// shortcut: in-memory rate limit resets across serverless instances; move to a shared store if spam appears.
const hitsByIp = new Map();

export function resetRateLimit() {
  hitsByIp.clear();
}

function sendJson(res, status, payload) {
  if (!payload.ok) console.error('[contact]', status, payload.error);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

function isOriginAllowed(origin) {
  if (!origin) return false;
  const allowed = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
  if (process.env.VERCEL_URL) allowed.push(`https://${process.env.VERCEL_URL}`);
  return allowed.includes(origin);
}

async function readJsonBody(req) {
  const declared = Number(req.headers?.['content-length'] || 0);
  if (declared > MAX_BODY_BYTES) return { tooLarge: true };

  if (req.body !== undefined) {
    const raw = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    if (Buffer.byteLength(raw, 'utf8') > MAX_BODY_BYTES) return { tooLarge: true };
    try {
      const data = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      return data && typeof data === 'object' ? { data } : { invalid: true };
    } catch {
      return { invalid: true };
    }
  }

  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;
    if (size > MAX_BODY_BYTES) return { tooLarge: true };
    chunks.push(buffer);
  }
  try {
    const data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    return data && typeof data === 'object' ? { data } : { invalid: true };
  } catch {
    return { invalid: true };
  }
}

function isRateLimited(ip) {
  const now = Date.now();
  const recent = (hitsByIp.get(ip) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    hitsByIp.set(ip, recent);
    return true;
  }
  recent.push(now);
  hitsByIp.set(ip, recent);
  return false;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'method_not_allowed' });
  }

  const origin = req.headers?.origin || req.headers?.Origin || '';
  if (!isOriginAllowed(origin)) {
    return sendJson(res, 403, { ok: false, error: 'forbidden_origin' });
  }

  const parsed = await readJsonBody(req);
  if (parsed.tooLarge) return sendJson(res, 413, { ok: false, error: 'invalid_input' });
  if (parsed.invalid) return sendJson(res, 400, { ok: false, error: 'invalid_input' });

  const { name = '', email = '', interest = '', message = '', website = '' } = parsed.data;
  if (String(website).trim() !== '') {
    return sendJson(res, 200, { ok: true });
  }

  const cleanName = typeof name === 'string' ? name.trim() : '';
  const cleanEmail = typeof email === 'string' ? email.trim() : '';
  const cleanInterest = typeof interest === 'string' ? interest.trim() : '';
  const cleanMessage = typeof message === 'string' ? message.trim() : '';

  const valid =
    cleanName.length >= 1 &&
    cleanName.length <= 100 &&
    cleanEmail.length <= 200 &&
    EMAIL_PATTERN.test(cleanEmail) &&
    CONTACT_INTERESTS.includes(cleanInterest) &&
    cleanMessage.length >= 10 &&
    cleanMessage.length <= 2000;

  if (!valid) {
    return sendJson(res, 400, { ok: false, error: 'invalid_input' });
  }

  const forwarded = req.headers?.['x-forwarded-for'];
  const ip = (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '') || req.socket?.remoteAddress || 'unknown';
  if (isRateLimited(ip)) {
    return sendJson(res, 429, { ok: false, error: 'rate_limited' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL || 'onboarding@resend.dev';
  if (!apiKey || !to) {
    return sendJson(res, 500, { ok: false, error: 'send_failed' });
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to,
        reply_to: cleanEmail,
        subject: `New portfolio inquiry from ${cleanName.replace(/[\r\n]+/g, ' ')}`,
        text: `Name: ${cleanName}\nEmail: ${cleanEmail}\nInterest: ${cleanInterest}\n\n${cleanMessage}`,
      }),
    });

    if (!response.ok) {
      return sendJson(res, 502, { ok: false, error: 'send_failed' });
    }
    return sendJson(res, 200, { ok: true });
  } catch {
    return sendJson(res, 502, { ok: false, error: 'send_failed' });
  }
}
