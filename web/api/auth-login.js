/**
 * Vercel Serverless Function: /api/auth-login
 *
 * Performs server-side password verification against `tbl_Users` / `tbl_user` so
 * password ciphertexts (`passwd`) never need to be sent to or decrypted in the browser,
 * applies per-IP failed-login brute-force rate limiting, and issues a signed
 * HMAC-SHA256 session token (`v1.<payload>.<sig>`).
 */
import {
  encryptServerLegacyPassword,
  encryptServerLegacyPasswordPHP,
  matchServerUserPassword,
  pickBestServerMatch,
  resolveAuthSecret,
  signSessionToken,
  isAllowedRequestOrigin,
} from './_lib/authToken.js';

const FAILED_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_FAILED_ATTEMPTS_PER_IP = 15;
const failedLoginsByIp = new Map();

const checkFailedLoginLimit = (ip, now = Date.now()) => {
  if (!ip || ip === 'unknown') return { allowed: true, retryAfterSeconds: 0 };
  const recent = (failedLoginsByIp.get(ip) || []).filter((ts) => now - ts < FAILED_WINDOW_MS);
  failedLoginsByIp.set(ip, recent);
  if (recent.length >= MAX_FAILED_ATTEMPTS_PER_IP) {
    const retryAfterSeconds = Math.max(15, Math.ceil((recent[0] + FAILED_WINDOW_MS - now) / 1000));
    return { allowed: false, retryAfterSeconds };
  }
  return { allowed: true, retryAfterSeconds: 0 };
};

const recordFailedLogin = (ip, now = Date.now()) => {
  if (!ip || ip === 'unknown') return;
  const recent = (failedLoginsByIp.get(ip) || []).filter((ts) => now - ts < FAILED_WINDOW_MS);
  recent.push(now);
  failedLoginsByIp.set(ip, recent);
};

const jsonResponse = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });

const getSupabaseConfig = () => {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
  return { url, key };
};

const supaFetchJson = async (url, key, pathWithQuery, init = {}) => {
  const res = await fetch(`${url}/rest/v1/${pathWithQuery}`, {
    ...init,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Supabase REST ${res.status}: ${errText.slice(0, 200)}`);
  }
  if (res.status === 204) return null;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
};

const USER_SELECT_COLS =
  'id,people_id,passwd,birthday,name,lastname,school,level,headDepartment,status,register_isConfirm';

const findServerUsersByPeopleId = async (supaUrl, supaKey, rawId) => {
  const cleanId = String(rawId || '').replace(/\D/g, '');
  if (!cleanId) return [];

  const exactRows = await supaFetchJson(
    supaUrl,
    supaKey,
    `tbl_Users?select=${USER_SELECT_COLS}&people_id=eq.${encodeURIComponent(cleanId)}`
  );
  if (Array.isArray(exactRows) && exactRows.length > 0) return exactRows;

  if (cleanId.length === 13) {
    const prefix = cleanId.slice(0, 12);
    const fuzzyRows = await supaFetchJson(
      supaUrl,
      supaKey,
      `tbl_Users?select=${USER_SELECT_COLS}&people_id=like.${encodeURIComponent(`${prefix}*`)}`
    );
    return (Array.isArray(fuzzyRows) ? fuzzyRows : []).filter(
      (r) => String(r.people_id || '').replace(/\D/g, '') === prefix
    );
  }

  return [];
};

export async function POST(request) {
  if (!isAllowedRequestOrigin(request)) {
    return jsonResponse(
      { ok: false, errorCode: 'FORBIDDEN_ORIGIN', message: 'ไม่อนุญาตให้เรียกใช้งานจากภายนอกระบบ' },
      403
    );
  }

  const { url: supaUrl, key: supaKey } = getSupabaseConfig();
  if (!supaUrl || !supaKey) {
    return jsonResponse(
      { ok: false, errorCode: 'SERVER_UNCONFIGURED', message: 'ยังไม่ได้ตั้งค่าฐานข้อมูลบนเซิร์ฟเวอร์' },
      503
    );
  }

  const clientIp = String(request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  const rateLimit = checkFailedLoginLimit(clientIp);
  if (!rateLimit.allowed) {
    const waitMin = Math.max(1, Math.ceil(rateLimit.retryAfterSeconds / 60));
    return jsonResponse(
      {
        ok: false,
        errorCode: 'RATE_LIMITED',
        retryAfterSeconds: rateLimit.retryAfterSeconds,
        message: `มีการทดลองรหัสผ่านผิดเกินจำนวนครั้งที่กำหนด กรุณารอประมาณ ${waitMin} นาทีแล้วลองใหม่อีกครั้ง`,
      },
      429
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, errorCode: 'BAD_REQUEST', message: 'รูปแบบข้อมูลไม่ถูกต้อง' }, 400);
  }

  const rawEmail = String(body?.email || '').trim();
  const cleanEmail = rawEmail.replace(/[-\s]/g, '');
  const cleanPassword = String(body?.password || '').trim();
  const level = String(body?.level || '').trim();

  if (!cleanEmail || !cleanPassword || cleanEmail.length > 64 || cleanPassword.length > 128) {
    return jsonResponse({ ok: false, errorCode: 'INVALID_CREDENTIALS', message: 'Invalid credentials' }, 401);
  }

  const isAdminTable = level === 'admin' || level === 'root' || cleanEmail === 'admin' || cleanEmail === 'root';
  const table = isAdminTable ? 'tbl_user' : 'tbl_Users';

  try {
    let matchedRow = null;

    if (isAdminTable) {
      const adminRows = await supaFetchJson(
        supaUrl,
        supaKey,
        `tbl_user?select=id,user,passwd,name,lastname,level_id&user=eq.${encodeURIComponent(cleanEmail)}`
      );
      const encryptedJS = encryptServerLegacyPassword(cleanPassword);
      const encryptedPHP = encryptServerLegacyPasswordPHP(cleanPassword);
      matchedRow = (Array.isArray(adminRows) ? adminRows : []).find(
        (r) => r.passwd === encryptedJS || r.passwd === encryptedPHP
      );
    } else {
      const candidateRows = await findServerUsersByPeopleId(supaUrl, supaKey, cleanEmail);
      const matched = candidateRows
        .map((r) => ({ row: r, how: matchServerUserPassword(r, cleanPassword) }))
        .filter((m) => m.how);
      const best = pickBestServerMatch(
        matched.map((m) => m.row),
        cleanPassword
      );
      if (best) {
        matchedRow = best;
        const how = matched.find((m) => m.row.id === best.id)?.how;
        if (how === 'birthday' && best.birthday) {
          const normalizedPw = encryptServerLegacyPassword(String(best.birthday).replace(/-/g, ''));
          const pidFilter = best.people_id ? `&people_id=eq.${encodeURIComponent(best.people_id)}` : '';
          await supaFetchJson(supaUrl, supaKey, `tbl_Users?id=eq.${encodeURIComponent(best.id)}${pidFilter}`, {
            method: 'PATCH',
            headers: { Prefer: 'return=minimal' },
            body: JSON.stringify({ passwd: normalizedPw }),
          }).catch(() => {});
        }
      }
    }

    if (!matchedRow) {
      recordFailedLogin(clientIp);
      return jsonResponse({ ok: false, errorCode: 'INVALID_CREDENTIALS', message: 'Invalid credentials' }, 401);
    }

    if (!isAdminTable && String(matchedRow.register_isConfirm) === '0') {
      return jsonResponse({ ok: false, errorCode: 'ACCOUNT_NOT_CONFIRMED', message: 'Account not confirmed' }, 403);
    }

    // Determine evaluator status
    let isEvaluator = false;
    const dbRole = isAdminTable ? matchedRow.level_id || level || 'admin' : matchedRow.level || level || 'teacher';
    if (['districdirector', 'supervisor', 'admin', 'root'].includes(dbRole)) {
      isEvaluator = true;
    } else if (!isAdminTable && matchedRow.people_id) {
      const nomRows = await supaFetchJson(
        supaUrl,
        supaKey,
        `tbl_EvaluatorNominations?select=id&nominee_people_id=eq.${encodeURIComponent(matchedRow.people_id)}&status=eq.approved&limit=1`
      ).catch(() => []);
      if (Array.isArray(nomRows) && nomRows.length > 0) {
        isEvaluator = true;
      }
    }

    // Enforce authorized role mapping
    let effectiveRole = dbRole;
    if (!isAdminTable && level) {
      const isAllowedEvaluatorLogin = level === 'supervision' && isEvaluator;
      const isAllowedAdminSchoolTeacherLogin = matchedRow.level === 'admin_school' && level === 'teacher';
      const isAllowedHeadDeptLogin =
        matchedRow.level === 'teacher' && level === 'headdepartment' && String(matchedRow.headDepartment) === '1';

      if (level === matchedRow.level) {
        effectiveRole = matchedRow.level;
      } else if (isAllowedEvaluatorLogin) {
        effectiveRole = 'supervision';
      } else if (isAllowedAdminSchoolTeacherLogin) {
        effectiveRole = 'teacher';
      } else if (isAllowedHeadDeptLogin) {
        effectiveRole = 'headdepartment';
      } else {
        effectiveRole = matchedRow.level || 'teacher';
      }
    }

    // Update lastlogin timestamp (non-blocking if fails)
    const pidQuery = !isAdminTable && matchedRow.people_id ? `&people_id=eq.${encodeURIComponent(matchedRow.people_id)}` : '';
    await supaFetchJson(supaUrl, supaKey, `${table}?id=eq.${encodeURIComponent(matchedRow.id)}${pidQuery}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ lastlogin: new Date().toISOString() }),
    }).catch(() => {});

    const effectivePeopleId = isAdminTable ? matchedRow.user || cleanEmail : matchedRow.people_id || cleanEmail;

    const userData = {
      id: matchedRow.id,
      email: isAdminTable ? rawEmail : effectivePeopleId,
      user_metadata: {
        name: `${matchedRow.name || ''} ${matchedRow.lastname || ''}`.trim(),
        role: effectiveRole,
        people_id: effectivePeopleId,
        school: matchedRow.school || null,
        is_evaluator: isEvaluator,
      },
      level_id: effectiveRole,
      is_evaluator: isEvaluator,
    };

    // Safe profile returned to Login.jsx for default-birthday prompt (NEVER includes `passwd`!)
    const safeProfile = {
      id: matchedRow.id,
      people_id: effectivePeopleId,
      birthday: matchedRow.birthday || null,
      name: matchedRow.name || '',
      lastname: matchedRow.lastname || '',
      school: matchedRow.school || null,
      level: effectiveRole,
      status: matchedRow.status ?? '1',
    };

    const token = signSessionToken({
      sub: effectivePeopleId,
      uid: matchedRow.id,
      role: effectiveRole,
      school: matchedRow.school || null,
      eval: isEvaluator,
    });

    return jsonResponse({
      ok: true,
      user: userData,
      profile: safeProfile,
      token,
    });
  } catch (err) {
    console.error('[auth-login] unexpected error:', err);
    return jsonResponse(
      { ok: false, errorCode: 'INTERNAL_ERROR', message: 'เกิดข้อผิดพลาดในการเชื่อมต่อระบบยืนยันตัวตน' },
      500
    );
  }
}

export function GET() {
  return jsonResponse({
    ok: true,
    service: 'auth-login',
    tokenSigningConfigured: Boolean(resolveAuthSecret()),
  });
}
