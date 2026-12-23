import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeHtml, safeHtml } from '../src/utils/safeHtml.js';
import { fetchAllRows } from '../src/utils/supabasePagination.js';
import { POST } from '../api/parse-lesson-plan.js';

test('safeHtml: escapes XSS payloads in interpolations while preserving static HTML tags', () => {
  const maliciousName = '<img src=x onerror="alert(1)"> & "Admin"';
  const rendered = safeHtml`ต้องการลบ <strong>${maliciousName}</strong> ใช่หรือไม่?`;
  assert.equal(
    rendered,
    'ต้องการลบ <strong>&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp; &quot;Admin&quot;</strong> ใช่หรือไม่?'
  );
  assert.equal(escapeHtml(null), '');
});

test('fetchAllRows: paginates past 1,000 rows until final partial chunk', async () => {
  const fakeDataset = Array.from({ length: 2450 }, (_, i) => ({ id: i + 1 }));
  const { data, error } = await fetchAllRows(
    () => ({
      range: async (from, to) => ({
        data: fakeDataset.slice(from, to + 1),
        error: null,
      }),
    }),
    1000
  );
  assert.equal(error, null);
  assert.equal(data.length, 2450);
  assert.equal(data[0].id, 1);
  assert.equal(data[2449].id, 2450);
});

test('parse-lesson-plan POST: blocks cross-origin and unauthenticated requests', async () => {
  const crossOriginReq = new Request('https://teaching-supervisor-online-spm.vercel.app/api/parse-lesson-plan', {
    method: 'POST',
    headers: {
      host: 'teaching-supervisor-online-spm.vercel.app',
      origin: 'https://evil-bot.example.com',
      'content-type': 'application/json',
    },
    body: JSON.stringify({ extractedText: 'hello' }),
  });
  const res403 = await POST(crossOriginReq);
  assert.equal(res403.status, 403);

  // With a mock GEMINI_API_KEY, unauthenticated request (no peopleId) returns 401
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = 'test-dummy-key';
  try {
    const noAuthReq = new Request('https://teaching-supervisor-online-spm.vercel.app/api/parse-lesson-plan', {
      method: 'POST',
      headers: {
        host: 'teaching-supervisor-online-spm.vercel.app',
        origin: 'https://teaching-supervisor-online-spm.vercel.app',
        'content-type': 'application/json',
      },
      body: JSON.stringify({ extractedText: 'hello' }),
    });
    const res401 = await POST(noAuthReq);
    assert.equal(res401.status, 401);
  } finally {
    if (prevKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = prevKey;
  }
});
