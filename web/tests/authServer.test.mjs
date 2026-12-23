import test from 'node:test';
import assert from 'node:assert/strict';

import {
  encryptLegacyPassword,
  encryptLegacyPasswordPHP,
  decryptLegacyPassword,
} from '../src/utils/legacyCrypto.js';
import {
  encryptServerLegacyPassword,
  encryptServerLegacyPasswordPHP,
  decryptServerLegacyPassword,
  matchServerUserPassword,
  signSessionToken,
  verifySessionToken,
  extractBearerToken,
  isAllowedRequestOrigin,
} from '../api/_lib/authToken.js';
import { POST as authLoginPost, GET as authLoginGet } from '../api/auth-login.js';

test('server node:crypto AES-256-CBC matches legacyCrypto bit-for-bit (JS & PHP formats)', () => {
  const samples = ['19850714', 'P@ssw0rd!2026', 'ครูไทย1234', 'admin', '3650100187187'];
  for (const plain of samples) {
    const jsClient = encryptLegacyPassword(plain);
    const jsServer = encryptServerLegacyPassword(plain);
    assert.equal(jsServer, jsClient, `Single-base64 mismatch for "${plain}"`);

    const phpClient = encryptLegacyPasswordPHP(plain);
    const phpServer = encryptServerLegacyPasswordPHP(plain);
    assert.equal(phpServer, phpClient, `Double-base64 PHP mismatch for "${plain}"`);

    assert.equal(decryptServerLegacyPassword(jsClient), plain);
    assert.equal(decryptServerLegacyPassword(phpClient), plain);
    assert.equal(decryptLegacyPassword(jsServer), plain);
    assert.equal(decryptLegacyPassword(phpServer), plain);
  }
});

test('matchServerUserPassword supports exact JS/PHP ciphertexts and default Thai birthday variants only when unchanged', () => {
  const defaultRow = {
    id: 101,
    people_id: '1659900123456',
    birthday: '1985-07-14',
    passwd: encryptServerLegacyPasswordPHP('19850714'),
    status: '1',
  };

  assert.equal(matchServerUserPassword(defaultRow, '19850714'), 'exact');
  assert.equal(matchServerUserPassword(defaultRow, '14072528'), 'birthday'); // DDMM + พ.ศ.
  assert.equal(matchServerUserPassword(defaultRow, '25280714'), 'birthday'); // พ.ศ. + MMDD
  assert.equal(matchServerUserPassword(defaultRow, 'wrongpass'), null);

  // Once user changes password away from birthday, birthday formats must no longer unlock the account
  const customRow = {
    ...defaultRow,
    passwd: encryptServerLegacyPassword('MyNewSecret#99'),
  };
  assert.equal(matchServerUserPassword(customRow, 'MyNewSecret#99'), 'exact');
  assert.equal(matchServerUserPassword(customRow, '19850714'), null);
  assert.equal(matchServerUserPassword(customRow, '14072528'), null);
});

test('signSessionToken and verifySessionToken enforce HMAC integrity and expiration', () => {
  const secret = 'unit-test-hmac-secret-key-2026';
  const now = 1_700_000_000_000;

  const token = signSessionToken(
    { sub: '3650100187187', uid: 181, role: 'teacher', school: '1065220001', eval: false },
    { secret, ttlMs: 60_000, now }
  );
  assert.ok(token && token.startsWith('v1.'));

  const verified = verifySessionToken(token, { secret, now: now + 30_000 });
  assert.equal(verified?.sub, '3650100187187');
  assert.equal(verified?.uid, 181);
  assert.equal(verified?.role, 'teacher');
  assert.equal(verified?.school, '1065220001');
  assert.equal(verified?.eval, false);

  // Expired token rejected
  assert.equal(verifySessionToken(token, { secret, now: now + 60_001 }), null);

  // Wrong secret rejected
  assert.equal(verifySessionToken(token, { secret: 'wrong-secret', now: now + 1000 }), null);

  // Tampered payload rejected
  const [, , sig] = token.split('.');
  const forgedPayload = Buffer.from(
    JSON.stringify({ sub: 'admin', uid: 1, role: 'admin', exp: now + 60_000 }),
    'utf8'
  ).toString('base64url');
  assert.equal(verifySessionToken(`v1.${forgedPayload}.${sig}`, { secret, now: now + 1000 }), null);
});

test('extractBearerToken and isAllowedRequestOrigin validate request headers properly', () => {
  const reqOk = new Request('https://teaching-supervisor-online-spm.vercel.app/api/parse-lesson-plan', {
    method: 'POST',
    headers: {
      origin: 'https://teaching-supervisor-online-spm.vercel.app',
      host: 'teaching-supervisor-online-spm.vercel.app',
      authorization: 'Bearer v1.abc.def',
    },
  });
  assert.equal(extractBearerToken(reqOk), 'v1.abc.def');
  assert.equal(isAllowedRequestOrigin(reqOk), true);

  const reqCrossOrigin = new Request('https://teaching-supervisor-online-spm.vercel.app/api/auth-login', {
    method: 'POST',
    headers: {
      origin: 'https://attacker.example.com',
      host: 'teaching-supervisor-online-spm.vercel.app',
    },
  });
  assert.equal(isAllowedRequestOrigin(reqCrossOrigin), false);
});

test('/api/auth-login authenticates valid user, strips passwd, issues signed token, and blocks unconfirmed/wrong credentials', async () => {
  const prevSupaUrl = process.env.VITE_SUPABASE_URL;
  const prevSupaKey = process.env.VITE_SUPABASE_ANON_KEY;
  const prevSecret = process.env.AUTH_SESSION_SECRET;
  const prevFetch = globalThis.fetch;

  process.env.VITE_SUPABASE_URL = 'https://mock-project.supabase.co';
  process.env.VITE_SUPABASE_ANON_KEY = 'mock-anon-key';
  process.env.AUTH_SESSION_SECRET = 'test-auth-session-secret-999';

  const storedEncryptedPw = encryptServerLegacyPassword('TeacherPass#1');

  globalThis.fetch = async (url, init = {}) => {
    const u = String(url);
    if (init.method === 'PATCH') {
      return new Response(null, { status: 204 });
    }
    if (u.includes('tbl_Users') && u.includes('people_id=eq.3650100187187')) {
      return new Response(
        JSON.stringify([
          {
            id: 210,
            people_id: '3650100187187',
            passwd: storedEncryptedPw,
            birthday: '1990-05-12',
            name: 'ปภานันท์',
            lastname: 'พัสกุล',
            school: '06510203',
            level: 'teacher',
            headDepartment: '0',
            status: '1',
            register_isConfirm: '1',
          },
        ]),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    if (u.includes('tbl_Users') && u.includes('people_id=eq.1111111111111')) {
      return new Response(
        JSON.stringify([
          {
            id: 211,
            people_id: '1111111111111',
            passwd: storedEncryptedPw,
            birthday: '1992-01-01',
            name: 'รอยืนยัน',
            lastname: 'ทดสอบ',
            school: '06510203',
            level: 'teacher',
            headDepartment: '0',
            status: '1',
            register_isConfirm: '0',
          },
        ]),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    return new Response(JSON.stringify([]), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  };

  try {
    const healthRes = authLoginGet();
    const healthBody = await healthRes.json();
    assert.equal(healthBody.ok, true);
    assert.equal(healthBody.tokenSigningConfigured, true);

    // 1. Valid credentials -> 200, token signed, NO passwd leaked
    const okReq = new Request('https://teaching-supervisor-online-spm.vercel.app/api/auth-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: '3-6501-00187-18-7',
        password: 'TeacherPass#1',
        level: 'teacher',
      }),
    });
    const okRes = await authLoginPost(okReq);
    assert.equal(okRes.status, 200);
    const okJson = await okRes.json();
    assert.equal(okJson.ok, true);
    assert.equal(okJson.user.user_metadata.people_id, '3650100187187');
    assert.equal(okJson.user.passwd, undefined);
    assert.equal(okJson.profile.passwd, undefined);
    assert.equal(okJson.profile.birthday, '1990-05-12');
    const claims = verifySessionToken(okJson.token);
    assert.equal(claims?.sub, '3650100187187');
    assert.equal(claims?.role, 'teacher');

    // 2. Wrong password -> 401 INVALID_CREDENTIALS
    const badReq = new Request('https://teaching-supervisor-online-spm.vercel.app/api/auth-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: '3650100187187',
        password: 'WrongPassword',
        level: 'teacher',
      }),
    });
    const badRes = await authLoginPost(badReq);
    assert.equal(badRes.status, 401);
    const badJson = await badRes.json();
    assert.equal(badJson.errorCode, 'INVALID_CREDENTIALS');

    // 3. Unconfirmed account -> 403 ACCOUNT_NOT_CONFIRMED
    const unconfReq = new Request('https://teaching-supervisor-online-spm.vercel.app/api/auth-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: '1111111111111',
        password: 'TeacherPass#1',
        level: 'teacher',
      }),
    });
    const unconfRes = await authLoginPost(unconfReq);
    assert.equal(unconfRes.status, 403);
    const unconfJson = await unconfRes.json();
    assert.equal(unconfJson.errorCode, 'ACCOUNT_NOT_CONFIRMED');
  } finally {
    globalThis.fetch = prevFetch;
    if (prevSupaUrl === undefined) delete process.env.VITE_SUPABASE_URL;
    else process.env.VITE_SUPABASE_URL = prevSupaUrl;
    if (prevSupaKey === undefined) delete process.env.VITE_SUPABASE_ANON_KEY;
    else process.env.VITE_SUPABASE_ANON_KEY = prevSupaKey;
    if (prevSecret === undefined) delete process.env.AUTH_SESSION_SECRET;
    else process.env.AUTH_SESSION_SECRET = prevSecret;
  }
});
