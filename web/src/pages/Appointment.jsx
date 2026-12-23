import React, { useEffect, useRef, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { supabase } from '../supabaseClient';
import { useUserProfile } from '../hooks/useUserProfile';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { generateDirectorToCommitteeMessage, showLineShareDialog } from '../utils/lineNotifyHelper';

const useQuery = () => {
  const { search } = useLocation();
  return new URLSearchParams(search);
};

const APPROVE_FEEDBACK_PRESETS = [
  { label: '🌟 ครบถ้วนสมบูรณ์ (Active Learning)', text: 'แผนการจัดการเรียนรู้มีความครบถ้วนสมบูรณ์ กิจกรรมเน้น Active Learning สอดคล้องกับมาตรฐานและตัวชี้วัด อนุมัติให้นำไปจัดกิจกรรมการเรียนรู้ได้' },
  { label: '💡 กิจกรรมน่าสนใจและทันสมัย', text: 'การจัดกระบวนการเรียนรู้เน้นผู้เรียนเป็นสำคัญ มีการนำสื่อเทคโนโลยีที่เหมาะสมมาประยุกต์ใช้ ส่งเสริมการคิดวิเคราะห์ได้ดี' },
  { label: '🎯 การวัดผลครอบคลุม K/P/A', text: 'จุดประสงค์การเรียนรู้และการวัดประเมินผลครอบคลุมทั้งด้านความรู้ ทักษะกระบวนการ และคุณลักษณะอันพึงประสงค์อย่างชัดเจน' },
  { label: '🚀 ส่งเสริมสมรรถนะแห่งศตวรรษที่ 21', text: 'กิจกรรมส่งเสริมสมรรถนะสำคัญของผู้เรียนและทักษะแห่งศตวรรษที่ 21 ได้อย่างมีประสิทธิภาพและตอบสนองความแตกต่างระหว่างบุคคล' },
];

const REJECT_FEEDBACK_PRESETS = [
  { label: '⚠️ ปรับปรุงเกณฑ์วัดผล Rubric', text: 'ขอให้เพิ่มเติมเครื่องมือวัดและประเมินผล รวมถึงเกณฑ์การให้คะแนน (Rubric Score) ให้ละเอียดและชัดเจนยิ่งขึ้น' },
  { label: '⚠️ เน้น Active Learning เพิ่มเติม', text: 'ควรปรับปรุงขั้นตอนกิจกรรมการเรียนรู้ให้เน้นการลงมือปฏิบัติ (Active Learning) ของนักเรียนให้มากขึ้น' },
  { label: '⚠️ ปรับวัตถุประสงค์เชิงพฤติกรรม', text: 'ขอให้ทบทวนและระบุวัตถุประสงค์เชิงพฤติกรรมให้สามารถวัดและสังเกตผลได้ชัดเจนและสอดคล้องกับตัวชี้วัด' },
];

const Appointment = ({ readOnly = false }) => {
  const navigate = useNavigate();
  const query = useQuery();
  const planid = query.get('planid') || '';
  const fromParam = query.get('from');
  const returnUrl = fromParam ? (fromParam.startsWith('/') ? fromParam : `/${fromParam}`) : '/Plan_Check';
  const { profile, loading: profileLoading } = useUserProfile();

  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState(null);
  const [teacher, setTeacher] = useState(null);
  const [lookups, setLookups] = useState({
    prefix: {},
    position: {},
    academic: {},
    school: {},
    teachSubject: {},
    gradeLevel: {},
    competency: {},
    ability21: {},
    desirable: {},
    indicator: {},
  });

  const [committeeOptions, setCommitteeOptions] = useState([]);
  const [committeeGroups, setCommitteeGroups] = useState([]);
  const [scoredCommittees, setScoredCommittees] = useState(new Set());

  const [form, setForm] = useState({
    plan_approve: '',
    plan_ds_comment: '',
    committee1: '',
    committee2: '',
    committee3: '',
    committee4: '',
    committee5: '',
  });

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      if (!planid) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const { data: planData } = await supabase
          .from('tbl_sendplan')
          .select('*')
          .eq('planid', planid)
          .maybeSingle();

        if (!planData) {
          if (mounted) setLoading(false);
          return;
        }

        const [teacherRes, prefixRes, positionRes, academicRes, schoolRes, teachRes, gradeRes, competencyRes, abilityRes, desirableRes, indicatorRes] = await Promise.all([
          supabase.from('tbl_Users').select('*').eq('people_id', planData.people_id).order('id', { ascending: false }).limit(1),
          supabase.from('tbl_system_prefix').select('prefix_id, prefix'),
          supabase.from('tbl_system_PersonPositionType').select('position_id, position_name'),
          supabase.from('tbl_system_Academic_Standing').select('academic_id, academic_standing'),
          supabase.from('tbl_school').select('school_id, school_name'),
          supabase.from('tbl_system_Teach_Subject').select('teach_subject_id, teach_subject'),
          supabase.from('tbl_system_GradeLevel').select('grade_level_id, grade_level_name'),
          supabase.from('tbl_system_Competency').select('competency_id, competency_name'),
          supabase.from('tbl_ability21').select('ability21_id, ability21_name_th'),
          supabase.from('tbl_system_Desirable').select('desirable_id, desirable_name'),
          supabase.from('tbl_indicators').select('indicators_name, indicators_details'),
        ]);

        const prefixMap = {};
        prefixRes.data?.forEach((p) => { prefixMap[p.prefix_id] = p.prefix; });
        const positionMap = {};
        positionRes.data?.forEach((p) => { positionMap[p.position_id] = p.position_name; });
        const academicMap = {};
        academicRes.data?.forEach((a) => { academicMap[a.academic_id] = a.academic_standing; });
        const schoolMap = {};
        schoolRes.data?.forEach((s) => { schoolMap[s.school_id] = s.school_name; });
        const teachMap = {};
        teachRes.data?.forEach((t) => { teachMap[t.teach_subject_id] = t.teach_subject; });
        const gradeMap = {};
        gradeRes.data?.forEach((g) => { gradeMap[g.grade_level_id] = g.grade_level_name; });
        const competencyMap = {};
        competencyRes.data?.forEach((c) => { competencyMap[c.competency_id] = c.competency_name; });
        const abilityMap = {};
        abilityRes.data?.forEach((a) => { abilityMap[a.ability21_id] = a.ability21_name_th; });
        const desirableMap = {};
        desirableRes.data?.forEach((d) => { desirableMap[d.desirable_id] = d.desirable_name; });
        const indicatorMap = {};
        indicatorRes.data?.forEach((i) => { indicatorMap[i.indicators_name] = i.indicators_details; });

        // 1. Fetch approved nominations from tbl_EvaluatorNominations
        let approvedNomineeIds = new Set();
        try {
          const { data: approvedNominations, error: nomError } = await supabase
            .from('tbl_EvaluatorNominations')
            .select('nominee_people_id')
            .eq('status', 'approved');
          
          if (!nomError && approvedNominations) {
            approvedNominations.forEach((n) => {
              if (n.nominee_people_id) {
                approvedNomineeIds.add(n.nominee_people_id);
              }
            });
          }
        } catch (err) {
          console.warn('Failed to fetch evaluator nominations:', err);
        }

        const approvedPeopleIds = Array.from(approvedNomineeIds);

        // Also include any currently appointed committee IDs from this plan so existing data is never lost
        const existingCommitteeIds = [
          planData.committee1,
          planData.committee2,
          planData.committee3,
          planData.committee4,
          planData.committee5,
        ].filter(Boolean);

        // 2. Fetch leaders (districdirector, supervisor, supervision, directorschool with school != '')
        // AND fetch approved teachers & existing committees specifically
        const targetSpecificIds = Array.from(new Set([...approvedPeopleIds, ...existingCommitteeIds]));

        const [leadersRes, specificUsersRes] = await Promise.all([
          supabase
            .from('tbl_Users')
            .select('people_id, prefix, name, lastname, school, level')
            .eq('register_isConfirm', '1')
            .in('level', ['districdirector', 'supervisor', 'supervision', 'directorschool'])
            .neq('school', '')
            .order('school', { ascending: true })
            .order('name', { ascending: true }),
          targetSpecificIds.length > 0
            ? supabase
                .from('tbl_Users')
                .select('people_id, prefix, name, lastname, school, level')
                .in('people_id', targetSpecificIds)
            : Promise.resolve({ data: [] }),
        ]);

        const combinedUsers = [...(leadersRes.data || []), ...(specificUsersRes.data || [])];
        // Exclude the teacher who authored this plan from being appointed as committee
        const uniqueUsers = Array.from(new Map(combinedUsers.map((u) => [u.people_id, u])).values())
          .filter((u) => String(u.people_id).trim() !== String(planData.people_id).trim());

        // Check if any committee has already scored this plan
        let scoredSet = new Set();
        try {
          const { data: scoresRes } = await supabase
            .from('tbl_sendplan_score')
            .select('supervision')
            .eq('planid', planid);
          scoredSet = new Set((scoresRes || []).map((s) => s.supervision));
        } catch (scoreErr) {
          console.warn('Failed to load scores for plan:', scoreErr);
        }

        const currentSchoolCode = planData.school_code || teacherRes.data?.school || profile?.school || '';
        const currentSchoolName = schoolMap[currentSchoolCode] || '';

        const toOption = (row, showSchool = false) => {
          const isApproved = approvedPeopleIds.includes(row.people_id);
          let roleTag = '';
          if (row.level === 'supervisor' || row.level === 'supervision') {
            roleTag = '[ศึกษานิเทศก์] ';
          } else if (row.level === 'districdirector') {
            roleTag = '[ผู้บริหารเขตพื้นที่ฯ] ';
          } else if (isApproved) {
            roleTag = '[ผู้นิเทศที่ได้รับการอนุมัติ] ';
          } else if (row.level === 'directorschool') {
            roleTag = '[ผู้บริหารสถานศึกษา] ';
          }

          const sName = schoolMap[row.school] || '';
          const sText = showSchool && sName ? ` (${sName})` : '';

          return {
            value: row.people_id,
            label: `${roleTag}${prefixMap[row.prefix] || ''}${row.name} ${row.lastname}${sText}`,
            school: row.school,
            schoolName: sName,
          };
        };

        // 1. Same school evaluators (Current School first)
        const sameSchoolUsers = uniqueUsers
          .filter((u) => u.school === currentSchoolCode)
          .sort((a, b) => (a.name || '').localeCompare(b.name || '', 'th'));

        // 2. District / Supervisors
        const districtUsers = uniqueUsers
          .filter(
            (u) =>
              u.school !== currentSchoolCode &&
              ['supervisor', 'supervision', 'districdirector'].includes(u.level)
          )
          .sort((a, b) => (a.name || '').localeCompare(b.name || '', 'th'));

        // 3. Other schools grouped by school name
        const otherSchoolMap = {};
        uniqueUsers
          .filter(
            (u) =>
              u.school !== currentSchoolCode &&
              !['supervisor', 'supervision', 'districdirector'].includes(u.level)
          )
          .forEach((u) => {
            const sName = schoolMap[u.school] || 'สถานศึกษาอื่น';
            if (!otherSchoolMap[sName]) otherSchoolMap[sName] = [];
            otherSchoolMap[sName].push(u);
          });

        const groups = [];

        if (sameSchoolUsers.length > 0) {
          groups.push({
            label: `🏫 ภายในสถานศึกษา (${currentSchoolName || 'โรงเรียนนี้'}) [${sameSchoolUsers.length} ท่าน]`,
            options: sameSchoolUsers.map((u) => toOption(u, false)),
          });
        }

        if (districtUsers.length > 0) {
          groups.push({
            label: `🏛️ สำนักงานเขตพื้นที่ฯ / ศึกษานิเทศก์ [${districtUsers.length} ท่าน]`,
            options: districtUsers.map((u) => toOption(u, true)),
          });
        }

        const sortedOtherSchools = Object.keys(otherSchoolMap).sort((a, b) => a.localeCompare(b, 'th'));
        sortedOtherSchools.forEach((sName) => {
          const sUsers = otherSchoolMap[sName].sort((a, b) => (a.name || '').localeCompare(b.name || '', 'th'));
          groups.push({
            label: `🏫 โรงเรียน${sName.replace(/^โรงเรียน/, '')} [${sUsers.length} ท่าน]`,
            options: sUsers.map((u) => toOption(u, false)),
          });
        });

        const flatOptions = groups.flatMap((g) => g.options);

        if (mounted) {
          setPlan(planData);
          setTeacher(teacherRes.data?.[0] || null);
          setLookups({
            prefix: prefixMap,
            position: positionMap,
            academic: academicMap,
            school: schoolMap,
            teachSubject: teachMap,
            gradeLevel: gradeMap,
            competency: competencyMap,
            ability21: abilityMap,
            desirable: desirableMap,
            indicator: indicatorMap,
          });
          setCommitteeOptions(flatOptions);
          setCommitteeGroups(groups);
          setScoredCommittees(scoredSet);
          setForm((prev) => ({
            ...prev,
            plan_approve: planData.plan_approve || '',
            plan_ds_comment: planData.plan_ds_comment || '',
            committee1: planData.committee1 || '',
            committee2: planData.committee2 || '',
            committee3: planData.committee3 || '',
            committee4: planData.committee4 || '',
            committee5: planData.committee5 || '',
          }));
        }
      } catch (err) {
        console.error('Appointment load error:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    if (!profileLoading) loadData();

    return () => { mounted = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planid, profileLoading, profile?.school]);

  // ── Select2 สำหรับ dropdown กรรมการ ──
  const select2InitRef = useRef(false);
  useEffect(() => {
    const $ = window.$;
    if (!$ || !$.fn || !$.fn.select2) return;
    if (loading || committeeOptions.length === 0) return;

    const timeout = setTimeout(() => {
      [1, 2, 3, 4, 5].forEach((num) => {
        const $el = $(`#committee${num}`);
        if (!$el.length) return;
        try { $el.select2('destroy'); } catch { /* noop */ }
        $el.select2({
          theme: 'bootstrap4',
          width: '100%',
          placeholder: `ค้นหากรรมการท่านที่ ${num}...`,
          allowClear: true,
        });
        // Set initial value if available
        if (form[`committee${num}`]) {
          $el.val(form[`committee${num}`]).trigger('change.select2');
        }
        // sync Select2 value → React state
        $el.on('change.select2commit', function () {
          const val = $(this).val() || '';
          setForm((prev) => ({ ...prev, [`committee${num}`]: val }));
        });
      });
      select2InitRef.current = true;
    }, 100);

    return () => {
      clearTimeout(timeout);
      [1, 2, 3, 4, 5].forEach((num) => {
        try {
          const $el = $(`#committee${num}`);
          $el.off('change.select2commit');
          $el.select2('destroy');
        } catch { /* noop */ }
      });
      select2InitRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, committeeGroups.length]);

  // sync React form state → Select2 UI เมื่อ form.committeeX เปลี่ยน
  useEffect(() => {
    const $ = window.$;
    if (!$ || !select2InitRef.current) return;
    [1, 2, 3, 4, 5].forEach((num) => {
      const $el = $(`#committee${num}`);
      const currentVal = form[`committee${num}`] || '';
      if ($el.length && $el.val() !== currentVal) {
        $el.val(currentVal).trigger('change.select2');
      }
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.committee1, form.committee2, form.committee3, form.committee4, form.committee5]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleApproveChange = (e) => {
    const value = e.target.value;
    if (value === '0') {
      setForm((prev) => ({
        ...prev,
        plan_approve: value,
        plan_ds_comment: (!prev.plan_ds_comment || prev.plan_ds_comment.includes('............'))
          ? 'ขอให้ปรับปรุงและแก้ไขแผนการจัดการเรียนรู้ตามข้อเสนอแนะ ก่อนส่งให้ตรวจสอบอีกครั้ง'
          : prev.plan_ds_comment,
        committee1: '',
        committee2: '',
        committee3: '',
        committee4: '',
        committee5: '',
      }));
    } else if (value === '1') {
      setForm((prev) => ({
        ...prev,
        plan_approve: value,
        plan_ds_comment: (!prev.plan_ds_comment || prev.plan_ds_comment.includes('............'))
          ? 'แผนการจัดการเรียนรู้มีความครบถ้วนสมบูรณ์ กิจกรรมเน้น Active Learning สอดคล้องกับมาตรฐานและตัวชี้วัด อนุมัติให้นำไปจัดกิจกรรมการเรียนรู้ได้'
          : prev.plan_ds_comment,
      }));
    } else {
      setForm((prev) => ({ ...prev, plan_approve: value }));
    }
  };

  const validateCommittees = () => {
    if (!form.plan_approve) {
      Swal.fire('Error', 'กรุณาเลือกอนุมัติใช้แผนการสอน', 'error');
      return false;
    }

    if (form.plan_approve === '0') return true;

    const committees = [form.committee1, form.committee2, form.committee3, form.committee4, form.committee5].filter(Boolean);
    if (committees.length === 0) {
      Swal.fire('Error', 'กรุณาเลือกกรรมการอย่างน้อย 1 ท่าน', 'error');
      return false;
    }

    const unique = new Set(committees);
    if (unique.size !== committees.length) {
      Swal.fire('Error', 'กรุณาเลือกกรรมการไม่ซ้ำกัน', 'error');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (readOnly) return;
    if (!validateCommittees()) return;

    try {
      const updatePayload = {};
      if (form.plan_approve === '1') {
        updatePayload.plan_approve = form.plan_approve;
        updatePayload.plan_ds_comment = form.plan_ds_comment;
        // Preserve plan_status if teacher already submitted clip or evaluation started (5, 6, 7)
        const currentStatus = String(plan?.plan_status || '');
        updatePayload.plan_status = ['5', '6', '7'].includes(currentStatus) ? currentStatus : '2';
        updatePayload.committee1 = form.committee1 || null;
        updatePayload.committee2 = form.committee2 || null;
        updatePayload.committee3 = form.committee3 || null;
        updatePayload.committee4 = form.committee4 || null;
        updatePayload.committee5 = form.committee5 || null;
        updatePayload.director = profile?.people_id || '';
      } else {
        updatePayload.plan_approve = form.plan_approve;
        updatePayload.plan_status = '3';
        updatePayload.plan_ds_comment = form.plan_ds_comment;
        updatePayload.director = profile?.people_id || '';
      }

      const { error } = await supabase
        .from('tbl_sendplan')
        .update(updatePayload)
        .eq('planid', planid);

      if (error) throw error;

      const isEdit = plan?.plan_status === '2' || plan?.plan_approve === '1';

      if (form.plan_approve === '1') {
        const getCommitteeLabel = (id) => {
          if (!id) return '';
          const opt = committeeOptions.find((o) => o.value === id);
          return opt ? opt.label : id;
        };

        const committeeNames = [
          form.committee1,
          form.committee2,
          form.committee3,
          form.committee4,
          form.committee5,
        ]
          .filter(Boolean)
          .map(getCommitteeLabel);

        const directorPrefix = lookups.prefix[profile?.prefix] || profile?.prefix || '';
        const directorName = `${directorPrefix}${profile?.name || ''} ${profile?.lastname || ''}`.trim();
        const schoolName = lookups.school[plan?.school_code] || '';
        const teacherPrefix = lookups.prefix[teacher?.prefix] || teacher?.prefix || '';
        const teacherName = `${teacherPrefix}${teacher?.name || ''} ${teacher?.lastname || ''}`.trim();

        const lineMsg = generateDirectorToCommitteeMessage({
          directorName,
          schoolName,
          teacherName,
          subjectName: plan?.subject_name,
          subjectCode: plan?.subject_code,
          planName: plan?.subject_name_plan,
          committees: committeeNames,
          planId: planid,
        });

        showLineShareDialog({
          title: isEdit ? 'แก้ไขกรรมการสำเร็จแล้ว!' : 'แต่งตั้งกรรมการสำเร็จแล้ว!',
          subtitle: 'ท่านสามารถส่งการแจ้งเตือนหาคณะกรรมการนิเทศผ่าน LINE ได้ทันที เพื่อให้เข้าประเมินแผนการสอน',
          messageText: lineMsg,
          onClose: () => {
            navigate(returnUrl);
          },
        });
      } else {
        const teacherPrefix = lookups.prefix[teacher?.prefix] || teacher?.prefix || '';
        const teacherName = `${teacherPrefix}${teacher?.name || ''} ${teacher?.lastname || ''}`.trim();
        const currentHost = window.location.origin;
        const rejectMsg =
          `⚠️ [ระบบนิเทศออนไลน์ สพม.พิษณุโลก อุตรดิตถ์]\n` +
          `เรียน ครูผู้สอน (${teacherName})\n\n` +
          `แผนการจัดการเรียนรู้วิชา: ${plan?.subject_name || ''} (${plan?.subject_code || ''})\n` +
          `รหัสแผน: #${planid}\n` +
          `สถานะ: ถูกส่งกลับให้แก้ไขปรับปรุง\n` +
          (form.plan_ds_comment ? `📝 ข้อเสนอแนะจาก ผอ.:\n${form.plan_ds_comment}\n\n` : '\n') +
          `🔗 เข้าสู่ระบบเพื่อแก้ไขแผนได้ที่:\n${currentHost}/statusplan`;

        showLineShareDialog({
          title: 'ส่งกลับแผนการสอนเรียบร้อย!',
          subtitle: 'ท่านสามารถส่งข้อความแจ้งเตือนครูผู้สอนผ่าน LINE เพื่อให้รับทราบข้อเสนอแนะและแก้ไขแผน',
          messageText: rejectMsg,
          onClose: () => {
            navigate(returnUrl);
          },
        });
      }
    } catch (err) {
      console.error(err);
      Swal.fire('Error', 'ไม่สามารถบันทึกได้', 'error');
    }
  };

  const competencyNames = useMemo(() => (plan?.competency || '').split(',').filter(Boolean).map((id) => lookups.competency[id] || id), [plan, lookups]);
  const abilityNames = useMemo(() => (plan?.ability21 || '').split(',').filter(Boolean).map((id) => lookups.ability21[id] || id), [plan, lookups]);
  const desirableNames = useMemo(() => (plan?.desirable || '').split(',').filter(Boolean).map((id) => lookups.desirable[id] || id), [plan, lookups]);
  const midIndicators = useMemo(() => (plan?.indicators_mid || '').split(',').filter(Boolean), [plan]);
  const finalIndicators = useMemo(() => (plan?.indicators_final || '').split(',').filter(Boolean), [plan]);

  if (loading || profileLoading) {
    return (
      <LoadingSpinner
        message="กำลังโหลดข้อมูลแผนการสอน กรุณารอสักครู่..."
        fullPage={false}
      />
    );
  }

  if (!plan) {
    return (
      <EmptyState
        message="ไม่พบข้อมูลแผนการสอน"
        fullPage={false}
      />
    );
  }

  return (
    <div>
      <div className="row">
        <div className="col-12">
          <div className="card card-success">
            <div className="card-header">
              <h4 className="card-title">ข้อมูลแผนการสอน</h4>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-lg-6">
                  <strong>ชื่อผู้จัดทำแผน</strong> : <span className="text-success underline">{lookups.prefix[teacher?.prefix] || ''}{teacher?.name} {teacher?.lastname} ({teacher?.people_id})</span>
                </div>
                <div className="col-lg-6">
                  <strong>ตำแหน่ง</strong> : <span className="text-success underline">{lookups.position[teacher?.position_id] || ''} (วิทยฐานะ {lookups.academic[teacher?.academic_id] || ''})</span>
                </div>
              </div>
              <div className="row">
                <div className="col-lg-6">
                  <strong>โรงเรียน</strong> : <span className="text-success underline">{lookups.school[teacher?.school] || ''}</span>
                </div>
                <div className="col-lg-6">
                  <strong>กลุ่มสาระ</strong> : <span className="text-success underline">{lookups.teachSubject[teacher?.teach_subject] || ''}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="card card-teal">
            <div className="card-header">
              <h4 className="card-title">ข้อมูลแผนการสอน</h4>
            </div>
            <div className="card-body">
              <div className="row mt-3">
                <div className="col-lg-6">
                  <strong>กลุ่มสาระ : </strong><span className="text-success"> {lookups.teachSubject[plan.teach_subject_id] || ''}</span>
                </div>
                <div className="col-lg-6">
                  <strong>ระดับชั้นที่ทำการสอน : </strong><span className="text-success"> {lookups.gradeLevel[plan.grade_level_id] || ''}</span>
                </div>
              </div>
              <div className="row mt-3">
                <div className="col-lg-3"><strong>รหัสวิชา : </strong><span className="text-success">{plan.subject_code}</span></div>
                <div className="col-lg-3"><strong>ชื่อวิชา : </strong><span className="text-success">{plan.subject_name}</span></div>
                <div className="col-lg-3"><strong>หน่วยการเรียนรู้ : </strong><span className="text-success">{plan.subject_content}</span></div>
                <div className="col-lg-3"><strong>ชื่อแผนการสอน : </strong><span className="text-success">{plan.subject_name_plan}</span></div>
              </div>
              <div className="row mt-3">
                <div className="col-lg-3"><strong>วันที่สอน : </strong><span className="text-success">{plan.teach_date}</span></div>
                <div className="col-lg-3"><strong>เริ่มเวลา : </strong><span className="text-success">{plan.teach_timestart} น.</span></div>
                <div className="col-lg-3"><strong>เสร็จเวลา : </strong><span className="text-success">{plan.teach_timeend} น.</span></div>
                <div className="col-lg-3"><strong>เวลาที่ใช้ในการสอน (จำนวนนาที) : </strong><span className="text-success">{plan.teach_minute} นาที</span></div>
              </div>
              <div className="row mt-3">
                <div className="col-lg-1"><strong>วิธีการสอน :</strong></div>
                <div className="col-lg-4"><span className="text-success">{plan.learning_model}</span></div>
                <div className="col-lg-1"><strong>สมรรถนะ :</strong></div>
                <div className="col-lg-4">
                  {competencyNames.map((c, idx) => (
                    <div key={idx} className="text-success">{idx + 1}. {c}</div>
                  ))}
                </div>
              </div>
              <div className="row mt-3 border">
                <div className="col-lg-2"><strong>ทักษะในศตวรรษที่ 21 : </strong></div>
                <div className="col-lg-4"><span className="text-success">{abilityNames.join(', ')}</span></div>
                <div className="col-lg-2"><strong>คุณลักษณะอันพึงประสงค์ : </strong></div>
                <div className="col-lg-4"><span className="text-success">{desirableNames.join(', ')}</span></div>
              </div>
              <div className="row mt-3 border">
                <div className="col-lg-12"><strong>จุดประสงค์การเรียนรู้</strong></div>
                <div className="col-lg-4"><strong>1. ด้านความรู้ (K) :</strong><br /><span className="text-success">{plan.objectives_knowledge}</span></div>
                <div className="col-lg-4"><strong>2. ด้านทักษะ/กระบวนการ (P) :</strong><br /><span className="text-success">{plan.objectives_process}</span></div>
                <div className="col-lg-4"><strong>3. ด้านคุณลักษณะ (A) :</strong><br /><span className="text-success">{plan.objectives_attribute}</span></div>
              </div>
              <div className="row mt-3">
                <div className="col-lg-6 border"><strong>มาตรฐานการเรียนรู้ ตัวชี้วัด/ผลการเรียนรู้ : </strong><br /><span className="text-success">{plan.learning_outcomes}</span></div>
                <div className="col-lg-6 border"><strong>สาระการเรียนรู้ : </strong><br /><span className="text-success">{plan.learning_content}</span></div>
              </div>
              <div className="row mt-3">
                <div className="col-lg-6 border"><strong>ขั้นตอนการจัดกิจกรรมการเรียนรู้/เวลา (นาที) : </strong><br /><span className="text-success">{plan.learning_activities}</span></div>
                <div className="col-lg-6 border"><strong>สื่อ/แหล่งเรียนรู้ : </strong><br /><span className="text-success">{plan.instructional_media}</span></div>
              </div>
              <div className="row mt-3">
                <div className="col-lg-6 border"><strong>ตัวชี้วัดระหว่างทาง : </strong><br />
                  {midIndicators.map((ind, idx) => (
                    <div key={idx} className="text-success">{ind} : {lookups.indicator[ind] || ''}</div>
                  ))}
                </div>
                <div className="col-lg-6 border"><strong>ตัวชี้วัดปลายทาง : </strong><br />
                  {finalIndicators.map((ind, idx) => (
                    <div key={idx} className="text-success">{ind} : {lookups.indicator[ind] || ''}</div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-lg-12">
          <div className="card card-info">
            <div className="card-header">
              <h4 className="card-title"><strong>ไฟล์แผนการสอน</strong></h4>
            </div>
            <div className="card-body">
              {plan.plan_file ? (
                <>
                  <iframe
                    src={plan.plan_file.includes('drive.google.com') && plan.plan_file.includes('/view') ? plan.plan_file.replace('/view', '/preview') : plan.plan_file}
                    frameBorder="0"
                    width="100%"
                    height="800px"
                    title="plan-file"
                  />
                  <div className="mt-2 text-center">
                    <a href={plan.plan_file} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                      <i className="fas fa-external-link-alt mr-1"></i> เปิดไฟล์ในหน้าต่างใหม่ (หากดูไม่ได้)
                    </a>
                  </div>
                </>
              ) : (
                <div className="text-danger">ไม่พบไฟล์แผนการสอน</div>
              )}
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} id="AppointmentCommittee">
        <div className="row">
          <div className="col-lg-12">
            <div className="card card-navy">
              <div className="card-header">
                <h4 className="card-title"><strong>อนุมัติใช้แผน</strong></h4>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-lg-6">
                    <div className="form-group">
                      <label htmlFor="plan_approve"><strong>อนุมัติใช้แผนการสอน : </strong></label>
                      <select className="select2bs4" id="plan_approve" name="plan_approve" value={form.plan_approve} onChange={handleApproveChange} style={{ width: '100%' }} disabled={readOnly}>
                        <option value=""></option>
                        <option value="1">อนุมัติใช้แผน</option>
                        <option value="0">ไม่อนุมัติใช้แผน</option>
                      </select>
                    </div>
                  </div>
                  <div className="col-lg-6">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <label htmlFor="plan_ds_comment" className="mb-0">
                        <strong>ข้อเสนอแนะ : </strong>
                      </label>
                      <span className="badge badge-light border text-muted" style={{ fontSize: '11px' }}>
                        <i className="fa-solid fa-wand-magic-sparkles text-primary mr-1"></i> คลิกเลือกข้อความสำเร็จรูป
                      </span>
                    </div>

                    {/* Quick Feedback Presets */}
                    <div className="d-flex flex-wrap mb-2">
                      {(form.plan_approve === '0' ? REJECT_FEEDBACK_PRESETS : APPROVE_FEEDBACK_PRESETS).map((preset, pIdx) => (
                        <button
                          key={pIdx}
                          type="button"
                          className="btn btn-outline-info btn-xs mr-1 mb-1 shadow-sm"
                          style={{ borderRadius: '15px', fontSize: '12px', padding: '3px 10px' }}
                          onClick={() => {
                            setForm((prev) => {
                              const cur = (prev.plan_ds_comment || '').trim();
                              if (!cur || cur.includes('............')) {
                                return { ...prev, plan_ds_comment: preset.text };
                              }
                              if (cur.includes(preset.text)) return prev;
                              return { ...prev, plan_ds_comment: `${cur}\n${preset.text}` };
                            });
                          }}
                        >
                          {preset.label}
                        </button>
                      ))}
                      {form.plan_ds_comment && (
                        <button
                          type="button"
                          className="btn btn-outline-secondary btn-xs mb-1"
                          style={{ borderRadius: '15px', fontSize: '11px', padding: '3px 8px' }}
                          onClick={() => setForm((prev) => ({ ...prev, plan_ds_comment: '' }))}
                          title="ล้างข้อความ"
                        >
                          <i className="fa-solid fa-eraser mr-1"></i> ล้าง
                        </button>
                      )}
                    </div>

                    <textarea
                      name="plan_ds_comment"
                      id="plan_ds_comment"
                      className="form-control"
                      rows="6"
                      placeholder="พิมพ์ข้อเสนอแนะเพิ่มเติม หรือคลิกข้อความสำเร็จรูปด้านบน..."
                      value={form.plan_ds_comment}
                      onChange={handleChange}
                      disabled={readOnly}
                    ></textarea>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Banner เมื่อแผนได้รับการอนุมัติแล้ว */}
        {(plan?.plan_status === '2' || plan?.plan_approve === '1') && (
          <div className="alert alert-info border-0 shadow-sm mb-3" style={{ borderRadius: '10px' }}>
            <div className="d-flex align-items-center">
              <i className="fa-solid fa-circle-info fa-2x mr-3 text-info"></i>
              <div>
                <h6 className="fw-bold mb-1">
                  <i className="fa-solid fa-check-circle text-success mr-1"></i> แผนการจัดการเรียนรู้นี้ได้รับการอนุมัติแล้ว
                </h6>
                <p className="mb-0 small">
                  ท่านสามารถปรับเปลี่ยนหรือแต่งตั้งคณะกรรมการนิเทศเพิ่มเติมได้ โดยเลือกชื่อกรรมการใหม่จากรายชื่อที่<strong>จัดกลุ่มตามโรงเรียน</strong> แล้วกด <strong>"บันทึกการแก้ไขกรรมการ"</strong> ด้านล่าง
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="row">
          <div className="col-lg-12">
            <div className="card card-pink">
              <div className="card-header">
                <h4 className="card-title">
                  <strong>
                    <i className="fa-solid fa-users mr-1"></i>
                    {plan?.plan_status === '2' || plan?.plan_approve === '1' ? 'แต่งตั้ง / แก้ไขคณะกรรมการนิเทศ' : 'แต่งตั้งกรรมการ'}
                  </strong>
                </h4>
              </div>
              <div className="card-body">
                <p className="text-muted small mb-3">
                  <i className="fa-solid fa-circle-question text-primary mr-1"></i>
                  รายชื่อกรรมการถูกจัดกลุ่มโดยแสดง <strong>บุคลากรภายในโรงเรียนเดียวกันไว้ที่ด้านบนสุด</strong> และตามด้วยศึกษานิเทศก์/เขตพื้นที่ฯ และโรงเรียนอื่นตามลำดับ (พิมพ์ชื่อหรือชื่อโรงเรียนในช่องค้นหาได้)
                </p>
                <div className="row">
                  {[1, 2, 3, 4, 5].map((num) => {
                    const field = `committee${num}`;
                    const isDisabled = readOnly || form.plan_approve !== '1' || (num > 1 && !form[`committee${num - 1}`]);
                    const currentPerson = form[field];
                    const isScored = currentPerson && scoredCommittees.has(currentPerson);
                    const isPlanApproved = plan?.plan_status === '2' || plan?.plan_approve === '1';

                    return (
                      <div className="col-lg-4" key={field}>
                        <div className="mb-3 mt-1">
                          <div className="form-group">
                            <label htmlFor={field} className="d-flex align-items-center flex-wrap">
                              <strong>กรรมการท่านที่ {num} :</strong>
                              {currentPerson && (
                                <span className="badge badge-success ml-2" style={{ fontSize: '11px' }}>
                                  <i className="fas fa-check mr-1"></i>เลือกแล้ว
                                </span>
                              )}
                              {isScored && (
                                <span className="badge badge-primary ml-1" style={{ fontSize: '11px' }} title="กรรมการท่านนี้ได้ทำการบันทึกคะแนนแล้ว">
                                  <i className="fas fa-clipboard-check mr-1"></i>ประเมินแล้ว
                                </span>
                              )}
                              {currentPerson && !isScored && isPlanApproved && (
                                <span className="badge badge-secondary ml-1" style={{ fontSize: '11px' }} title="ยังไม่ได้รับการประเมิน สามารถเปลี่ยนได้">
                                  <i className="fas fa-clock mr-1"></i>ยังไม่ประเมิน
                                </span>
                              )}
                            </label>
                            <select
                              id={field}
                              name={field}
                              style={{ width: '100%' }}
                              disabled={isDisabled}
                              defaultValue={form[field] || ''}
                            >
                              <option value=""></option>
                              {committeeGroups.map((group, gIdx) => (
                                <optgroup key={`${field}-g-${gIdx}`} label={group.label}>
                                  {group.options.map((opt) => (
                                    <option key={`${field}-${opt.value}`} value={opt.value}>
                                      {opt.label}
                                    </option>
                                  ))}
                                </optgroup>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="card-footer text-center">
                {!readOnly && (
                  <button
                    type="submit"
                    className={`btn ${plan?.plan_status === '2' || plan?.plan_approve === '1' ? 'btn-warning text-dark font-weight-bold' : 'btn-success'}`}
                    id="btn_submit"
                  >
                    <i className={`${plan?.plan_status === '2' || plan?.plan_approve === '1' ? 'fa-solid fa-floppy-disk' : 'fa-regular fa-paper-plane'} mr-1`}></i>
                    {plan?.plan_status === '2' || plan?.plan_approve === '1' ? 'บันทึกการแก้ไขกรรมการ' : 'แต่งตั้งกรรมการ'}
                  </button>
                )}
                <Link to={returnUrl} className="btn btn-danger ml-2"><i className="fa-solid fa-ban"></i> ยกเลิก</Link>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Appointment;
