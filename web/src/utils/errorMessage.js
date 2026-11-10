const HAS_THAI = /[฀-๿]/;

const NETWORK_PATTERN = /failed to fetch|networkerror|network request failed|load failed|err_name_not_resolved|err_internet_disconnected|err_connection|fetch failed/i;
const TIMEOUT_PATTERN = /timeout|timed out|aborted/i;
const PERMISSION_PATTERN = /permission denied|row-level security|not authorized|unauthorized|jwt|forbidden/i;

export const NETWORK_ERROR_MESSAGE = 'เชื่อมต่อระบบไม่ได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง';
export const TIMEOUT_ERROR_MESSAGE = 'ระบบตอบกลับช้าเกินไป กรุณาลองอีกครั้ง';
export const PERMISSION_ERROR_MESSAGE = 'บัญชีนี้ไม่มีสิทธิ์เข้าถึงข้อมูลส่วนนี้ กรุณาเข้าสู่ระบบใหม่หรือติดต่อผู้ดูแลระบบ';
export const GENERIC_ERROR_MESSAGE = 'เกิดข้อผิดพลาด กรุณาลองอีกครั้ง';

/**
 * Turn any thrown value into a message a user can act on, in Thai.
 * Messages already written in Thai pass through. Technical English text
 * (e.g. "TypeError: Failed to fetch") is never returned.
 */
export const toThaiError = (err, fallback = GENERIC_ERROR_MESSAGE) => {
  const raw = typeof err === 'string' ? err : err?.message || err?.error_description || '';
  const text = String(raw || '').trim();
  const code = String(err?.code || err?.status || '');

  if (text && HAS_THAI.test(text)) return text;
  if (NETWORK_PATTERN.test(text)) return NETWORK_ERROR_MESSAGE;
  if (TIMEOUT_PATTERN.test(text)) return TIMEOUT_ERROR_MESSAGE;
  if (code === '401' || code === '403' || code === '42501' || PERMISSION_PATTERN.test(text)) {
    return PERMISSION_ERROR_MESSAGE;
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return NETWORK_ERROR_MESSAGE;
  return fallback;
};

/** Throw the first error found in a list of Supabase responses. */
export const throwIfAnyError = (responses) => {
  const failed = responses.find((res) => res && res.error);
  if (failed) throw failed.error;
};
