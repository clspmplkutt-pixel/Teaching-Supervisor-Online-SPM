import React from 'react';

const STANDARD_HOURS = Array.from({ length: 13 }, (_, idx) => String(idx + 6).padStart(2, '0')); // 06..18
const EXTRA_HOURS = ['00', '01', '02', '03', '04', '05', '19', '20', '21', '22', '23'];
const STANDARD_MINUTES = ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'];

/**
 * 24-Hour Thai Time Selector (HH:MM น.)
 * Eliminates 12-hour AM/PM browser locale mistakes (e.g. selecting 10:20 PM -> 22:20)
 * while remaining compatible with `handleChange({ target: { name, value: 'HH:MM' } })`.
 */
const Time24Input = ({ id, name, value = '', onChange, invalid = false, ariaLabelPrefix = 'เวลา' }) => {
  const clean = String(value || '').trim();
  const match = clean.match(/^(\d{1,2}):(\d{2})/);
  const hour = match ? String(parseInt(match[1], 10)).padStart(2, '0') : '';
  const minute = match ? match[2] : '';

  const hourOptions =
    hour && !STANDARD_HOURS.includes(hour) && EXTRA_HOURS.includes(hour)
      ? [...STANDARD_HOURS, hour].sort()
      : STANDARD_HOURS;

  const minuteOptions =
    minute && !STANDARD_MINUTES.includes(minute)
      ? [...STANDARD_MINUTES, minute].sort()
      : STANDARD_MINUTES;

  const emit = (nextHour, nextMin) => {
    if (!nextHour && !nextMin) {
      onChange?.({ target: { name, value: '' } });
      return;
    }
    const resolvedH = nextHour || '08';
    const resolvedM = nextMin || '30';
    onChange?.({ target: { name, value: `${resolvedH}:${resolvedM}` } });
  };

  return (
    <div id={id} className="d-flex align-items-center" style={{ gap: '4px' }}>
      <select
        aria-label={`${ariaLabelPrefix} (ชั่วโมง 24 ชม.)`}
        className={`custom-select px-2 ${invalid ? 'sendplan-invalid-field' : ''}`}
        value={hour}
        onChange={(e) => emit(e.target.value, minute)}
      >
        <option value="">ชม.</option>
        {hourOptions.map((h) => (
          <option key={h} value={h}>
            {h}
          </option>
        ))}
      </select>
      <span className="font-weight-bold text-muted">:</span>
      <select
        aria-label={`${ariaLabelPrefix} (นาที)`}
        className={`custom-select px-2 ${invalid ? 'sendplan-invalid-field' : ''}`}
        value={minute}
        onChange={(e) => emit(hour, e.target.value)}
      >
        <option value="">นาที</option>
        {minuteOptions.map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </select>
    </div>
  );
};

export default Time24Input;
