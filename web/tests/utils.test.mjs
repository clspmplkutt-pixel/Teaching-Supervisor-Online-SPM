import { test } from 'node:test';
import assert from 'node:assert/strict';

import { cleanThaiId, formatThaiId, isValidThaiId, maskThaiId } from '../src/utils/thaiId.js';
import { thaiYear, thaiDateFull } from '../src/utils/thaiDate.js';
import { extractYouTubeId, getYouTubeWatchUrl, getYouTubeEmbedUrl } from '../src/utils/scoreCalculator.js';
import { birthdayPasswordForms, matchUserPassword, pickBestMatch } from '../src/utils/userLookup.js';
import { encryptLegacyPassword, encryptLegacyPasswordPHP } from '../src/utils/legacyCrypto.js';
import {
  toThaiError,
  throwIfAnyError,
  NETWORK_ERROR_MESSAGE,
  PERMISSION_ERROR_MESSAGE,
  TIMEOUT_ERROR_MESSAGE,
  GENERIC_ERROR_MESSAGE,
} from '../src/utils/errorMessage.js';

// Build a checksum-valid ID from 12 digits (made-up number, not a real person's)
const withChecksum = (first12) => {
  const sum = first12.split('').reduce((acc, d, i) => acc + Number(d) * (13 - i), 0);
  return first12 + String((11 - (sum % 11)) % 10);
};
const VALID_ID = withChecksum('110170020345');

test('thaiId: cleans, formats and validates the checksum', () => {
  assert.equal(cleanThaiId(' 1-1017 00203-45-x9 '), '1101700203459');
  assert.equal(formatThaiId(VALID_ID), `${VALID_ID[0]}-${VALID_ID.slice(1, 5)}-${VALID_ID.slice(5, 10)}-${VALID_ID.slice(10, 12)}-${VALID_ID[12]}`);
  assert.equal(formatThaiId('11017'), '1-1017');
  assert.equal(isValidThaiId(VALID_ID), true);
  const wrongLast = VALID_ID.slice(0, 12) + String((Number(VALID_ID[12]) + 1) % 10);
  assert.equal(isValidThaiId(wrongLast), false);
  assert.equal(isValidThaiId('123'), false);
  assert.equal(isValidThaiId(''), false);
});

test('thaiId: masks the middle digits', () => {
  assert.equal(maskThaiId(VALID_ID), `${VALID_ID[0]}-${VALID_ID.slice(1, 3)}xx-xxxxx-xx-${VALID_ID[12]}`);
  assert.equal(maskThaiId(''), '');
});

test('thaiDate: converts to Buddhist era and Thai month names', () => {
  assert.equal(thaiYear('2026'), '2569');
  assert.equal(thaiYear('abc'), 'abc');
  assert.equal(thaiDateFull('2026-11-09'), '9 พ.ย. 2569');
  assert.equal(thaiDateFull(''), '');
  assert.equal(thaiDateFull('2026'), '2026');
});

test('YouTube: extracts an id from every supported URL shape and rejects others', () => {
  const id = 'dQw4w9WgXcQ';
  for (const url of [
    id,
    `https://www.youtube.com/watch?v=${id}`,
    `https://www.youtube.com/watch?feature=share&v=${id}`,
    `https://youtu.be/${id}?t=10`,
    `https://www.youtube.com/embed/${id}`,
    `https://www.youtube.com/shorts/${id}`,
    `https://www.youtube.com/live/${id}`,
  ]) {
    assert.equal(extractYouTubeId(url), id, url);
  }
  assert.equal(extractYouTubeId('https://example.com/video'), '');
  assert.equal(extractYouTubeId(null), '');
  assert.equal(getYouTubeWatchUrl(id), `https://www.youtube.com/watch?v=${id}`);
  assert.equal(getYouTubeEmbedUrl('not a clip'), '');
});

test('login: birthday password forms cover CE and BE spellings', () => {
  const forms = birthdayPasswordForms('1976-02-01');
  for (const f of ['19760201', '25190201', '01022519', '01021976', '1022519', '122519']) {
    assert.ok(forms.has(f), f);
  }
  assert.equal(birthdayPasswordForms('bad').size, 0);
});

test('login: matches exact passwords in both stored formats, and the default birthday in other spellings', () => {
  assert.equal(matchUserPassword({ passwd: encryptLegacyPassword('s3cret-pw') }, 's3cret-pw'), 'exact');
  assert.equal(matchUserPassword({ passwd: encryptLegacyPasswordPHP('s3cret-pw') }, ' s3cret-pw '), 'exact');
  assert.equal(matchUserPassword({ passwd: encryptLegacyPassword('s3cret-pw') }, 'wrong'), null);

  const stillDefault = { passwd: encryptLegacyPassword('19760201'), birthday: '1976-02-01' };
  assert.equal(matchUserPassword(stillDefault, '01/02/2519'), 'birthday');

  // Once the password was changed, the birthday must no longer open the account
  const changed = { passwd: encryptLegacyPassword('s3cret-pw'), birthday: '1976-02-01' };
  assert.equal(matchUserPassword(changed, '19760201'), null);
  assert.equal(matchUserPassword(null, 'x'), null);
  assert.equal(matchUserPassword({ passwd: 'x' }, ''), null);
});

test('login: with duplicate ids, prefers the row whose birthday matches, then active, then lowest id', () => {
  const rows = [
    { id: 3, birthday: '1980-05-05', status: '1' },
    { id: 2, birthday: '1976-02-01', status: '0' },
    { id: 1, birthday: '1990-01-01', status: '1' },
  ];
  assert.equal(pickBestMatch(rows, '19760201').id, 2);
  assert.equal(pickBestMatch(rows, 'other').id, 1);
  assert.equal(pickBestMatch([], 'x'), null);
});

test('errors: users never see raw technical text', () => {
  assert.equal(toThaiError(new TypeError('Failed to fetch')), NETWORK_ERROR_MESSAGE);
  assert.equal(toThaiError({ message: 'TypeError: Failed to fetch' }), NETWORK_ERROR_MESSAGE);
  assert.equal(toThaiError({ message: 'permission denied for table x', code: '42501' }), PERMISSION_ERROR_MESSAGE);
  assert.equal(toThaiError({ message: 'JWT expired' }), PERMISSION_ERROR_MESSAGE);
  assert.equal(toThaiError('timeout of 3000ms'), TIMEOUT_ERROR_MESSAGE);
  assert.equal(toThaiError(new Error('ไม่พบข้อมูลผู้ใช้')), 'ไม่พบข้อมูลผู้ใช้');
  assert.equal(toThaiError({ message: 'duplicate key value' }, 'บันทึกไม่สำเร็จ'), 'บันทึกไม่สำเร็จ');
  assert.equal(toThaiError(null), GENERIC_ERROR_MESSAGE);
});

test('errors: one failed response fails the whole load', () => {
  assert.doesNotThrow(() => throwIfAnyError([{ data: [] }, { data: null, error: null }]));
  // The Supabase error object itself is thrown, so callers can read its message and code
  assert.throws(() => throwIfAnyError([{ data: [] }, { error: { message: 'boom' } }]), (e) => e.message === 'boom');
});
