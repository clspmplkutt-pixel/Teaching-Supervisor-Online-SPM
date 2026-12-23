/**
 * HTML-escaping helpers for safely rendering user/DB values inside
 * SweetAlert2 `html:` templates without Stored/Reflected XSS risks.
 */

const HTML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export const escapeHtml = (value) => {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch]);
};

/**
 * Tagged template literal that escapes every interpolated `${...}` expression
 * while keeping the static template markup intact.
 *
 * Example:
 *   Swal.fire({ html: safeHtml`ต้องการลบแผน <strong>${planName}</strong> หรือไม่?` })
 */
export const safeHtml = (strings, ...values) =>
  strings.reduce((acc, str, idx) => {
    const val = idx < values.length ? escapeHtml(values[idx]) : '';
    return acc + str + val;
  }, '');
