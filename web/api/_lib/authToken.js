/**
 * Server-side Legacy AES-256-CBC Password Crypto & HMAC-SHA256 Session Tokens.
 *
 * Uses Node's built-in `node:crypto` with zero external runtime dependencies and
 * maintains 100% bit-for-bit parity with `src/utils/legacyCrypto.js` and
 * `src/utils/userLookup.js`.
 */
import { createCipheriv, createDecipheriv, createHash, createHmac, timingSafeEqual } from 'node:crypto';

const LEGACY_SECRET_KEY = 'PNS2AREA';
const LEGACY_SECRET_IV = 'SyS4School';
const DEFAULT_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const KEY_HEX_32 = createHash('sha256').update(LEGACY_SECRET_KEY, 'utf8').digest('hex').slice(0, 32);
const IV_HEX_16 = createHash('sha256').update(LEGACY_SECRET_IV, 'utf8').digest('hex').slice(0, 16);
const KEY_BUF = Buffer.from(KEY_HEX_32, 'utf8');
const IV_BUF = Buffer.from(IV_HEX_16, 'utf8');

/**
 * Single-base64 AES-256-CBC encryption (matches `encryptLegacyPassword` in JS).
 */
export const encryptServerLegacyPassword = (plainText) => {
  const cipher = createCipheriv('aes-256-cbc', KEY_BUF, IV_BUF);
  const encrypted = Buffer.concat([cipher.update(String(plainText), 'utf8'), cipher.final()]);
  return encrypted.toString('base64');
};

/**
 * Double-base64 AES-256-CBC encryption (matches `encryptLegacyPasswordPHP` from legacy PHP).
 */
export const encryptServerLegacyPasswordPHP = (plainText) => {
  const singleB64 = encryptServerLegacyPassword(plainText);
  return Buffer.from(singleB64, 'utf8').toString('base64');
};

const decipherSingleBase64 = (b64Text) => {
  const raw = Buffer.from(String(b64Text), 'base64');
  if (raw.length === 0 || raw.length % 16 !== 0) return null;
  const decipher = createDecipheriv('aes-256-cbc', KEY_BUF, IV_BUF);
  const out = Buffer.concat([decipher.update(raw), decipher.final()]).toString('utf8');
  return out || null;
};

/**
 * Decrypt legacy password stored in DB (supports both PHP double-base64 and JS single-base64).
 */
export const decryptServerLegacyPassword = (encryptedText) => {
  if (!encryptedText || typeof encryptedText !== 'string') return null;
  try {
    const inner = Buffer.from(encryptedText, 'base64').toString('utf8');
    if (inner && /^[A-Za-z0-9+/=]+$/.test(inner)) {
      const phpResult = decipherSingleBase64(inner);
      if (phpResult) return phpResult;
    }
  } catch {
    // fall through to single-base64 attempt
  }
  try {
    return decipherSingleBase64(encryptedText);
  } catch {
    return null;
  }
};

/** All accepted ways of typing a birthday (YYYY-MM-DD in DB) as a password, digits only. */
export const birthdayPasswordForms = (birthday) => {
  const forms = new Set();
  const parts = String(birthday || '').split('-');
  if (parts.length !== 3) return forms;
  const [yyyy, mm, dd] = parts;
  const m = String(parseInt(mm, 10));
  const d = String(parseInt(dd, 10));
  const be = String(parseInt(yyyy, 10) + 543);
  [
    `${yyyy}${mm}${dd}`,
    `${be}${mm}${dd}`,
    `${dd}${mm}${be}`,
    `${dd}${mm}${yyyy}`,
    `${d}${mm}${be}`,
    `${d}${m}${be}`,
    `${dd}${m}${be}`,
    `${d}${mm}${yyyy}`,
    `${d}${m}${yyyy}`,
    `${dd}${m}${yyyy}`,
  ].forEach((f) => forms.add(f));
  return forms;
};

const safeStringEqual = (a, b) => {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
};

/**
 * Verify a candidate password against a `tbl_Users` row.
 * Returns `'exact' | 'birthday' | null`.
 */
export const matchServerUserPassword = (row, password) => {
  const pw = String(password || '').trim();
  if (!row || !row.passwd || !pw) return null;

  if (
    safeStringEqual(row.passwd, encryptServerLegacyPassword(pw)) ||
    safeStringEqual(row.passwd, encryptServerLegacyPasswordPHP(pw))
  ) {
    return 'exact';
  }

  if (!row.birthday) return null;
  const forms = birthdayPasswordForms(row.birthday);
  const stored = decryptServerLegacyPassword(row.passwd);
  const storedIsDefault = stored && forms.has(String(stored).replace(/\D/g, ''));
  if (storedIsDefault && forms.has(pw.replace(/\D/g, ''))) return 'birthday';

  return null;
};

export const pickBestServerMatch = (rows, password) => {
  if (!rows || rows.length === 0) return null;
  if (rows.length === 1) return rows[0];
  const digits = String(password || '').replace(/\D/g, '');
  const score = (r) =>
    (birthdayPasswordForms(r.birthday).has(digits) ? 2 : 0) + (String(r.status) === '1' ? 1 : 0);
  return [...rows].sort((a, b) => score(b) - score(a) || a.id - b.id)[0];
};

/**
 * Resolve server-only HMAC signing secret from environment variables.
 */
export const resolveAuthSecret = (explicitSecret) =>
  String(
    explicitSecret ||
      process.env.AUTH_SESSION_SECRET ||
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.GEMINI_API_KEY ||
      ''
  ).trim();

/**
 * Sign a compact HMAC-SHA256 session token (`v1.<payloadB64Url>.<sigB64Url>`).
 * Returns `null` if no server signing secret is available.
 */
export const signSessionToken = (claims, { secret, ttlMs = DEFAULT_TOKEN_TTL_MS, now = Date.now() } = {}) => {
  const signingSecret = resolveAuthSecret(secret);
  if (!signingSecret || !claims?.sub) return null;

  const payload = {
    sub: String(claims.sub),
    uid: claims.uid ?? null,
    role: String(claims.role || 'teacher'),
    school: claims.school || null,
    eval: Boolean(claims.eval),
    iat: now,
    exp: now + ttlMs,
  };

  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sigB64 = createHmac('sha256', signingSecret).update(`v1.${payloadB64}`).digest('base64url');
  return `v1.${payloadB64}.${sigB64}`;
};

/**
 * Verify an HMAC-SHA256 session token and check expiration.
 * Returns verified payload object or `null` if invalid/expired.
 */
export const verifySessionToken = (token, { secret, now = Date.now() } = {}) => {
  const signingSecret = resolveAuthSecret(secret);
  if (!signingSecret || !token || typeof token !== 'string') return null;

  const parts = token.trim().split('.');
  if (parts.length !== 3 || parts[0] !== 'v1') return null;

  const [, payloadB64, providedSig] = parts;
  if (!payloadB64 || !providedSig) return null;

  const expectedSig = createHmac('sha256', signingSecret).update(`v1.${payloadB64}`).digest('base64url');
  if (!safeStringEqual(providedSig, expectedSig)) return null;

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!payload || typeof payload !== 'object' || !payload.sub) return null;
    if (typeof payload.exp !== 'number' || payload.exp <= now) return null;
    return payload;
  } catch {
    return null;
  }
};

export const extractBearerToken = (request) => {
  const header = request?.headers?.get?.('authorization') || '';
  const match = String(header).match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : '';
};

export const isAllowedRequestOrigin = (request) => {
  const origin = request.headers.get('origin') || '';
  const referer = request.headers.get('referer') || '';
  const host = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '').toLowerCase();
  if (!origin && !referer) return true;

  const checkUrl = (raw) => {
    try {
      const u = new URL(raw);
      const h = u.host.toLowerCase();
      if (host && h === host) return true;
      if (u.hostname === 'localhost' || u.hostname === '127.0.0.1') return true;
      if (u.hostname.endsWith('.vercel.app')) return true;
      return false;
    } catch {
      return false;
    }
  };

  if (origin && !checkUrl(origin)) return false;
  if (!origin && referer && !checkUrl(referer)) return false;
  return true;
};
