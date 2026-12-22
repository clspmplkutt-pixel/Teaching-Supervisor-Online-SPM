/**
 * Shared permission & smart validation guardrails for Lesson Plans (tbl_sendplan).
 *
 * Implements the 3-layer self-service system:
 *  1. Teacher self-edit before any evaluator scores (status 1, 2, 3, 4, 5 with 0 scores).
 *  2. School-scoped management by School Director (directorschool) & School Admin (admin_school):
 *     edit plan details or return/unlock plan for teacher revision (when unscored).
 *  3. Smart pre-submit warnings for common teacher mistakes:
 *     - OBEC Thai subject code vs grade level mismatch (e.g. ค22102 is ม.2, not ม.1)
 *     - 12-hour AM/PM time picker mistakes (e.g. 22:20 instead of 10:20) & abnormal durations
 *     - Stale curriculum indicators whose grade token conflicts with the selected grade level
 */

const OBEC_GRADE_MAP = {
  '11': { gradeId: '211', shortLabel: 'ป.1', fullLabel: 'ประถมศึกษาปีที่ 1' },
  '12': { gradeId: '212', shortLabel: 'ป.2', fullLabel: 'ประถมศึกษาปีที่ 2' },
  '13': { gradeId: '213', shortLabel: 'ป.3', fullLabel: 'ประถมศึกษาปีที่ 3' },
  '14': { gradeId: '214', shortLabel: 'ป.4', fullLabel: 'ประถมศึกษาปีที่ 4' },
  '15': { gradeId: '215', shortLabel: 'ป.5', fullLabel: 'ประถมศึกษาปีที่ 5' },
  '16': { gradeId: '216', shortLabel: 'ป.6', fullLabel: 'ประถมศึกษาปีที่ 6' },
  '21': { gradeId: '311', shortLabel: 'ม.1', fullLabel: 'มัธยมศึกษาปีที่ 1' },
  '22': { gradeId: '312', shortLabel: 'ม.2', fullLabel: 'มัธยมศึกษาปีที่ 2' },
  '23': { gradeId: '313', shortLabel: 'ม.3', fullLabel: 'มัธยมศึกษาปีที่ 3' },
  '31': { gradeId: '411', shortLabel: 'ม.4', fullLabel: 'มัธยมศึกษาปีที่ 4' },
  '32': { gradeId: '412', shortLabel: 'ม.5', fullLabel: 'มัธยมศึกษาปีที่ 5' },
  '33': { gradeId: '413', shortLabel: 'ม.6', fullLabel: 'มัธยมศึกษาปีที่ 6' },
};

const GRADE_ID_TO_SHORT = Object.fromEntries(
  Object.values(OBEC_GRADE_MAP).map((g) => [g.gradeId, g.shortLabel])
);

/**
 * Check if any evaluator has already submitted a score on this plan.
 */
export const hasPlanBeenScored = (plan, evaluatorCount = 0) => {
  if (Number(evaluatorCount) > 0) return true;
  if (!plan) return false;
  const status = String(plan.plan_status || '');
  if (status === '6' || status === '7') return true;
  return Boolean(
    plan.date_scoring1 ||
      plan.date_scoring2 ||
      plan.date_scoring3 ||
      plan.date_scoring4 ||
      plan.date_scoring5
  );
};

/**
 * Determine whether the current user may edit a plan record.
 * - admin / root: always allowed
 * - Scored plans (status 6, 7 or any evaluator scored): locked for non-admins
 * - Unscored plans (status 1..5):
 *     • Owner teacher: allowed
 *     • School Director / School Admin of the same school: allowed
 */
export const evaluatePlanEditAccess = ({
  plan,
  evaluatorCount = 0,
  activeRole = 'teacher',
  myPeopleId = '',
  mySchool = '',
}) => {
  const isCentralAdmin = activeRole === 'admin' || activeRole === 'root';
  if (isCentralAdmin) {
    return { canEdit: true, isSchoolManagerEdit: true, reason: '' };
  }

  if (!plan) {
    return { canEdit: true, isSchoolManagerEdit: false, reason: '' };
  }

  if (hasPlanBeenScored(plan, evaluatorCount)) {
    return {
      canEdit: false,
      isSchoolManagerEdit: false,
      reason:
        'แผนการสอนนี้มีคณะกรรมการเริ่มบันทึกผลประเมินแล้ว จึงล็อกการแก้ไขเพื่อรักษาความถูกต้องของผลการประเมินและเกียรติบัตร',
    };
  }

  const isOwner =
    Boolean(myPeopleId) &&
    Boolean(plan.people_id) &&
    String(plan.people_id).trim() === String(myPeopleId).trim();

  if (isOwner) {
    return { canEdit: true, isSchoolManagerEdit: false, reason: '' };
  }

  const isSchoolManager = activeRole === 'directorschool' || activeRole === 'admin_school';
  const sameSchool =
    Boolean(mySchool) &&
    Boolean(plan.school_code) &&
    String(plan.school_code).trim() === String(mySchool).trim();

  if (isSchoolManager && sameSchool) {
    return { canEdit: true, isSchoolManagerEdit: true, reason: '' };
  }

  return {
    canEdit: false,
    isSchoolManagerEdit: false,
    reason: 'คุณไม่มีสิทธิ์แก้ไขแผนการสอนของบุคลากรต่างสถานศึกษา',
  };
};

/**
 * Determine whether a School Director, School Admin, or Central Admin can return/unlock
 * an approved/clip-submitted plan back to revision (status '3') for the teacher.
 */
export const canReturnPlanForRevision = ({
  plan,
  evaluatorCount = 0,
  activeRole = 'teacher',
  mySchool = '',
}) => {
  if (!plan) return false;
  const status = String(plan.plan_status || '');
  if (!['2', '5'].includes(status)) return false;
  if (hasPlanBeenScored(plan, evaluatorCount)) return false;

  if (activeRole === 'admin' || activeRole === 'root') return true;

  const isSchoolManager = activeRole === 'directorschool' || activeRole === 'admin_school';
  const sameSchool =
    Boolean(mySchool) &&
    Boolean(plan.school_code) &&
    String(plan.school_code).trim() === String(mySchool).trim();

  return isSchoolManager && sameSchool;
};

/**
 * Infer expected grade level from a standard Thai OBEC subject code (e.g. ค22102 -> ม.2 / 312).
 * Returns null if the code doesn't follow a single-grade OBEC pattern (e.g. ว30201 where digit 2 is 0).
 */
export const inferObecGradeFromSubjectCode = (subjectCode) => {
  const cleaned = String(subjectCode || '').trim().replace(/\s+/g, '');
  // Pattern: 1-3 Thai/English letters followed by 5 digits: [level][year][type][seq2]
  const match = cleaned.match(/^[ก-ฮA-Za-z]{1,3}(\d)(\d)\d{3}$/);
  if (!match) return null;
  const key = `${match[1]}${match[2]}`;
  return OBEC_GRADE_MAP[key] || null;
};

/**
 * Parse HH:MM (or HH:MM:SS) to total minutes since midnight.
 */
const parseTimeToMinutes = (timeStr) => {
  const match = String(timeStr || '').trim().match(/^(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
};

/**
 * Detect likely data-entry mistakes (soft warnings that ask teacher to confirm before saving).
 */
export const detectPlanFormWarnings = (form = {}, gradeLevelOptions = []) => {
  const warnings = [];

  // 1. Subject code vs selected grade level
  const inferred = inferObecGradeFromSubjectCode(form.subject_code);
  const selectedGradeId = String(form.grade_level_id || '').trim();
  if (inferred && selectedGradeId && selectedGradeId !== '499' && inferred.gradeId !== selectedGradeId) {
    const selectedLabel =
      (gradeLevelOptions || []).find((g) => String(g.grade_level_id) === selectedGradeId)?.grade_level_name ||
      GRADE_ID_TO_SHORT[selectedGradeId] ||
      selectedGradeId;
    warnings.push({
      code: 'SUBJECT_GRADE_MISMATCH',
      step: 1,
      fieldId: 'grade_level_id',
      suggestedGradeId: inferred.gradeId,
      suggestedGradeLabel: inferred.fullLabel,
      message: `รหัสวิชา "${String(form.subject_code).trim()}" ตามมาตรฐาน สพฐ. คือระดับชั้น "${inferred.fullLabel} (${inferred.shortLabel})" แต่เลือกเป็น "${selectedLabel}"`,
    });
  }

  // 2. Teaching time sanity check (catches 12-hour AM/PM mistakes like 09:30 - 22:20)
  const startMin = parseTimeToMinutes(form.teach_timestart);
  const endMin = parseTimeToMinutes(form.teach_timeend);
  if (startMin !== null && endMin !== null) {
    const span = endMin - startMin;
    const typedMin = parseInt(form.teach_minute, 10) || 0;

    if (startMin < 6 * 60 || endMin > 18 * 60 + 30) {
      let hint = '';
      if (endMin >= 19 * 60) {
        const amHour = Math.floor(endMin / 60) - 12;
        const amMin = String(endMin % 60).padStart(2, '0');
        hint = ` (หากตั้งใจเป็นช่วงเช้า/บ่าย ให้ระบุเป็น ${String(amHour).padStart(2, '0')}:${amMin} น.)`;
      }
      warnings.push({
        code: 'OUT_OF_HOURS_TIME',
        step: 1,
        fieldId: 'teach_timeend',
        message: `เวลาที่สอน (${String(form.teach_timestart).slice(0, 5)} - ${String(form.teach_timeend).slice(0, 5)} น.) อยู่นอกเวลาเรียนปกติ${hint}`,
      });
    } else if (span > 240) {
      warnings.push({
        code: 'LONG_DURATION_SPAN',
        step: 1,
        fieldId: 'teach_timeend',
        message: `ช่วงเวลาที่สอนห่างกันถึง ${span} นาที (${(span / 60).toFixed(1)} ชั่วโมง) กรุณาตรวจสอบเวลาเริ่ม-สิ้นสุดอีกครั้ง`,
      });
    } else if (span > 0 && typedMin > 0 && Math.abs(span - typedMin) > 30) {
      warnings.push({
        code: 'DURATION_MISMATCH',
        step: 1,
        fieldId: 'teach_minute',
        message: `ช่วงเวลา ${String(form.teach_timestart).slice(0, 5)} - ${String(form.teach_timeend).slice(0, 5)} น. คิดเป็น ${span} นาที แต่ระบุจำนวนนาทีเป็น ${typedMin} นาที`,
      });
    }
  }

  // 3. Stale indicator grade check (e.g. "ค 3.1 ม.1/1" on a ม.2 plan)
  const expectedShort = GRADE_ID_TO_SHORT[selectedGradeId];
  if (expectedShort) {
    const allInds = [
      ...(Array.isArray(form.indicators_mid) ? form.indicators_mid : []),
      ...(Array.isArray(form.indicators_final) ? form.indicators_final : []),
    ];
    const mismatched = allInds.filter((ind) => {
      const m = String(ind || '').match(/(ป\.[1-6]|ม\.[1-6])(?=\/)/);
      if (!m) return false;
      // Note: high school indicators are sometimes grouped as ม.4-6, which won't match single ม.X/
      return m[1] !== expectedShort;
    });
    if (mismatched.length > 0) {
      warnings.push({
        code: 'INDICATOR_GRADE_MISMATCH',
        step: 4,
        fieldId: 'indicators_final',
        message: `ตัวชี้วัดที่เลือก (${mismatched.slice(0, 3).join(', ')}) ไม่ตรงกับระดับชั้น ${expectedShort} ที่เลือกไว้`,
      });
    }
  }

  return warnings;
};
