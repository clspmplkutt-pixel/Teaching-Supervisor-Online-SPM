import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hasPlanBeenScored,
  evaluatePlanEditAccess,
  canReturnPlanForRevision,
  inferObecGradeFromSubjectCode,
  detectPlanFormWarnings,
} from '../src/utils/planGuardrails.js';

test('planGuardrails: infers OBEC grade level from Thai subject codes accurately', () => {
  assert.equal(inferObecGradeFromSubjectCode('ค22102')?.gradeId, '312');
  assert.equal(inferObecGradeFromSubjectCode('ว23103')?.gradeId, '313');
  assert.equal(inferObecGradeFromSubjectCode('ท21101')?.gradeId, '311');
  assert.equal(inferObecGradeFromSubjectCode('ว31201')?.gradeId, '411');
  assert.equal(inferObecGradeFromSubjectCode('ว30201'), null); // multi-grade high school elective
});

test('planGuardrails: catches all 3 real-world mistakes (subject grade, 22:20 PM typo, stale indicator)', () => {
  const warnings = detectPlanFormWarnings(
    {
      grade_level_id: '311',
      subject_code: 'ค22102',
      teach_timestart: '09:30',
      teach_timeend: '22:20',
      teach_minute: '50',
      indicators_mid: [],
      indicators_final: ['ค 3.1 ม.2/1'],
    },
    [
      { grade_level_id: '311', grade_level_name: 'มัธยมศึกษาปีที่ 1' },
      { grade_level_id: '312', grade_level_name: 'มัธยมศึกษาปีที่ 2' },
    ]
  );

  const codes = warnings.map((w) => w.code);
  assert.ok(codes.includes('SUBJECT_GRADE_MISMATCH'));
  assert.ok(codes.includes('OUT_OF_HOURS_TIME'));
  assert.ok(codes.includes('INDICATOR_GRADE_MISMATCH'));
});

test('planGuardrails: allows teacher and same-school admin/director edit before scoring, locks once scored', () => {
  const unscoredStatus5 = {
    planid: 181,
    people_id: '3650100187187',
    school_code: '1065360485',
    plan_status: '5',
    date_scoring1: null,
  };

  // Owner teacher can edit status 5 if unscored
  assert.equal(
    evaluatePlanEditAccess({
      plan: unscoredStatus5,
      evaluatorCount: 0,
      activeRole: 'teacher',
      myPeopleId: '3650100187187',
      mySchool: '1065360485',
    }).canEdit,
    true
  );

  // Same-school admin_school can edit & return
  assert.equal(
    evaluatePlanEditAccess({
      plan: unscoredStatus5,
      evaluatorCount: 0,
      activeRole: 'admin_school',
      myPeopleId: '1111111111111',
      mySchool: '1065360485',
    }).canEdit,
    true
  );
  assert.equal(
    canReturnPlanForRevision({
      plan: unscoredStatus5,
      evaluatorCount: 0,
      activeRole: 'admin_school',
      mySchool: '1065360485',
    }),
    true
  );

  // Different-school admin_school cannot edit or return
  assert.equal(
    evaluatePlanEditAccess({
      plan: unscoredStatus5,
      evaluatorCount: 0,
      activeRole: 'admin_school',
      myPeopleId: '1111111111111',
      mySchool: '9999999999',
    }).canEdit,
    false
  );

  // Once scored (evaluatorCount > 0 or status 6/7), locked for teacher and school admin, open for central admin
  assert.equal(hasPlanBeenScored(unscoredStatus5, 1), true);
  assert.equal(
    evaluatePlanEditAccess({
      plan: unscoredStatus5,
      evaluatorCount: 1,
      activeRole: 'teacher',
      myPeopleId: '3650100187187',
      mySchool: '1065360485',
    }).canEdit,
    false
  );
  assert.equal(
    evaluatePlanEditAccess({
      plan: unscoredStatus5,
      evaluatorCount: 1,
      activeRole: 'admin',
      myPeopleId: 'admin',
      mySchool: '',
    }).canEdit,
    true
  );
});
