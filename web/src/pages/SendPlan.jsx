import React, { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Swal from 'sweetalert2';
import { supabase } from '../supabaseClient';
import { useAuth } from '../contexts/AuthContext';
import { useUserProfile } from '../hooks/useUserProfile';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import Step1CourseSchedule from '../components/sendplan/Step1CourseSchedule';
import Step2ObjectivesActivities from '../components/sendplan/Step2ObjectivesActivities';
import Step3CompetencyMedia from '../components/sendplan/Step3CompetencyMedia';
import Step4Indicators from '../components/sendplan/Step4Indicators';
import Step5Measurement from '../components/sendplan/Step5Measurement';
import Step6ReviewUpload from '../components/sendplan/Step6ReviewUpload';
import { uploadToDrive } from '../utils/driveUpload';
import { showToast } from '../utils/toast';
import { generateTeacherToDirectorMessage, showLineShareDialog } from '../utils/lineNotifyHelper';
import {
  parseLessonPlanPdfWithAi,
  mergeExtractedIntoForm,
  matchIndicatorsFromCodes,
  formatThaiCountdown,
} from '../utils/lessonPlanAi';
import {
  evaluatePlanEditAccess,
  detectPlanFormWarnings,
  inferObecGradeFromSubjectCode,
} from '../utils/planGuardrails';
import { escapeHtml } from '../utils/safeHtml';
import ProfileMissing from '../components/ProfileMissing';
import './SendPlan.css';

const AI_COOLDOWN_STORAGE_KEY = 'lmss_ai_plan_cooldown_v1';

const MAX_PDF_MB = 25;
const MAX_PDF_BYTES = MAX_PDF_MB * 1024 * 1024;

const normalizeThaiDate = (value) => {
  if (!value) return '';
  const raw = String(value).trim();
  if (raw.includes('/')) {
    const [d, m, y] = raw.split('/');
    if (!d || !m || !y) return raw;
    let year = parseInt(y, 10);
    if (year > 2400) year -= 543;
    return `${year}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }
  if (raw.includes('-')) {
    const [y, m, d] = raw.slice(0, 10).split('-');
    if (!y || !m || !d) return raw;
    let year = parseInt(y, 10);
    if (year > 2400) year -= 543;
    return `${year}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }
  return raw;
};

const getLocalTimestamp = () => {
  const dt = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())} ${pad(dt.getHours())}:${pad(dt.getMinutes())}:${pad(dt.getSeconds())}`;
};

const getFileTimestamp = () => {
  const dt = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(dt.getDate())}${pad(dt.getMonth() + 1)}${dt.getFullYear()}${pad(dt.getHours())}${pad(dt.getMinutes())}${pad(dt.getSeconds())}`;
};

const INITIAL_FORM = {
  teach_subject_id: '',
  grade_level_id: '',
  subject_type: '01',
  subject_code: '',
  subject_name: '',
  subject_content: '',
  subject_name_plan: '',
  teach_date: '',
  teach_timestart: '',
  teach_timeend: '',
  teach_minute: '',
  learning_model: '',
  competency: [],
  ability21: [],
  desirable: [],
  objectives_knowledge: '',
  objectives_process: '',
  objectives_attribute: '',
  learning_outcomes: '',
  learning_content: '',
  learning_activities: '',
  instructional_media: '',
  Measurement_how: '',
  Measurement_tools: '',
  Measurement_scoring: '',
  Measurement_outcomes: '',
  indicators_mid: [],
  indicators_final: [],
};

const WIZARD_STEPS = [
  { id: 1, title: 'ข้อมูลรายวิชา', subtitle: 'กลุ่มสาระ, ชั้น, วันเวลา', icon: 'fa-book-open' },
  { id: 2, title: 'จุดประสงค์ & กิจกรรม', subtitle: 'K-P-A, สาระ, 3 ขั้นตอน', icon: 'fa-bullseye' },
  { id: 3, title: 'สมรรถนะ & สื่อ', subtitle: 'สมรรถนะ, ทักษะ 21, สื่อ', icon: 'fa-award' },
  { id: 4, title: 'ตัวชี้วัดหลักสูตร', subtitle: 'ระหว่างทาง & ปลายทาง', icon: 'fa-list-check' },
  { id: 5, title: 'การวัดและประเมินผล', subtitle: 'วิธีวัด, เครื่องมือ, เกณฑ์', icon: 'fa-clipboard-check' },
  { id: 6, title: 'ตรวจสอบ & แนบ PDF', subtitle: 'สรุปแผน & ส่งอนุมัติ', icon: 'fa-file-arrow-up' },
];

const SendPlan = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const query = useMemo(() => new URLSearchParams(location.search), [location.search]);
  // Support both ?planid= and ?edit= seamlessly
  const planid = query.get('planid') || query.get('edit') || '';

  const { profile, loading: profileLoading, error: profileError, reloadProfile } = useUserProfile();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadStage, setUploadStage] = useState(0); // 0: idle, 1: reading, 2: uploading PDF, 3: saving DB
  const [uploadPercent, setUploadPercent] = useState(0);
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [autoComplete, setAutoComplete] = useState({ subjectCodes: [], subjectNames: [] });
  const [existingPlanFile, setExistingPlanFile] = useState('');
  const [existingPlanStatus, setExistingPlanStatus] = useState('1');
  const [existingDsComment, setExistingDsComment] = useState('');
  const [existingOwnerId, setExistingOwnerId] = useState('');
  const [existingPlanRow, setExistingPlanRow] = useState(null);
  const [existingScoreCount, setExistingScoreCount] = useState(0);
  const [existingOwnerProfile, setExistingOwnerProfile] = useState(null);

  // Step & per-step validation state (NEVER apply .was-validated on mount!)
  const [currentStep, setCurrentStep] = useState(1);
  const [maxCompletedStep, setMaxCompletedStep] = useState(0);
  const [validatedSteps, setValidatedSteps] = useState({});

  // Step 4 Indicator search filters
  const [midSearch, setMidSearch] = useState('');
  const [finalSearch, setFinalSearch] = useState('');

  const [options, setOptions] = useState({
    teachSubject: [],
    gradeLevel: [],
    competency: [],
    ability21: [],
    desirable: [],
    learningModel: [],
    subjectTypes: [],
  });

  const [indicators, setIndicators] = useState({ mid: [], final: [] });
  const [config, setConfig] = useState({});
  const [lookups, setLookups] = useState({
    prefix: {},
    position: {},
    academic: {},
    school: {},
    teachSubject: {},
  });

  const [form, setForm] = useState(INITIAL_FORM);

  // Draft & Autosave state
  const [draftInfo, setDraftInfo] = useState(null);
  const [isDraftDismissed, setIsDraftDismissed] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState('');

  // AI Lesson Plan PDF Auto-Fill state (Gemini Free Tier)
  const [aiParsing, setAiParsing] = useState(false);
  const [aiStatus, setAiStatus] = useState(null);
  const [aiCooldown, setAiCooldown] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(AI_COOLDOWN_STORAGE_KEY) || 'null');
      if (saved && saved.until > Date.now()) return saved;
    } catch {
      // ignore storage errors
    }
    return null;
  });
  const [aiCooldownSec, setAiCooldownSec] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(AI_COOLDOWN_STORAGE_KEY) || 'null');
      if (saved && saved.until > Date.now()) {
        return Math.max(0, Math.ceil((saved.until - Date.now()) / 1000));
      }
    } catch {
      // ignore
    }
    return 0;
  });
  const [pendingIndicatorCodes, setPendingIndicatorCodes] = useState([]);

  const draftKey = profile?.people_id ? `lmss_sendplan_draft_${profile.people_id}` : null;
  const activeRole = user?.level_id || user?.user_metadata?.role || profile?.level || 'teacher';

  // Check existing draft on mount (only for new plan)
  useEffect(() => {
    if (!draftKey || planid) return;
    try {
      const savedRaw = localStorage.getItem(draftKey);
      if (savedRaw) {
        const parsed = JSON.parse(savedRaw);
        if (parsed && parsed.form) {
          setDraftInfo(parsed);
        }
      }
    } catch (e) {
      console.warn('Failed to read draft', e);
    }
  }, [draftKey, planid]);

  // Debounced autosave
  useEffect(() => {
    if (!draftKey || planid || loading) return;
    const hasData = form.subject_code || form.subject_name || form.subject_name_plan || form.subject_content;
    if (!hasData) return;

    const timer = setTimeout(() => {
      try {
        const payload = {
          form,
          savedAt: new Date().toISOString(),
        };
        localStorage.setItem(draftKey, JSON.stringify(payload));
        const dt = new Date();
        setLastSavedTime(
          `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}:${String(dt.getSeconds()).padStart(2, '0')}`
        );
      } catch (e) {
        console.warn('Autosave failed', e);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [form, draftKey, planid, loading]);

  const handleRestoreDraft = () => {
    if (draftInfo?.form) {
      setForm((prev) => ({
        ...prev,
        ...draftInfo.form,
      }));
      setIsDraftDismissed(true);
      showToast('กู้คืนข้อมูลร่างเรียบร้อยแล้ว', 'success');
    }
  };

  const handleDiscardDraft = async () => {
    const confirmRes = await Swal.fire({
      title: 'ยืนยันการล้างข้อมูลร่าง?',
      text: 'ข้อมูลที่กรอกค้างไว้ในแบบร่างจะถูกล้างทั้งหมดเพื่อเริ่มต้นใหม่',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'ใช่, ล้างข้อมูลร่าง',
      cancelButtonText: 'ยกเลิก',
    });

    if (!confirmRes.isConfirmed) return;

    if (draftKey) {
      localStorage.removeItem(draftKey);
    }
    setDraftInfo(null);
    setIsDraftDismissed(true);
    setLastSavedTime('');
    setValidatedSteps({});
    setCurrentStep(1);
    setMaxCompletedStep(0);
    setFile(null);
    setFileError('');
    setForm({
      ...INITIAL_FORM,
      teach_subject_id: profile?.teach_subject ? String(profile.teach_subject) : '',
    });
    showToast('ล้างข้อมูลร่างเรียบร้อยแล้ว', 'info');
  };

  // ประเภทวิชาที่ไม่ต้องมีตัวชี้วัดระหว่างทาง/ปลายทาง
  const SUBJECT_TYPES_NO_INDICATORS = ['02', '08', '09'];
  const needsIndicators = !SUBJECT_TYPES_NO_INDICATORS.includes(form.subject_type);

  // Load master lookups
  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      setLoading(true);
      try {
        const [
          configRes,
          subjectRes,
          gradeRes,
          competencyRes,
          abilityRes,
          desirableRes,
          modelRes,
          prefixRes,
          positionRes,
          academicRes,
          schoolRes,
          teachSubjectRes,
          subjectTypeRes,
        ] = await Promise.all([
          supabase.from('tbl_config').select('config_name, config_value'),
          supabase
            .from('tbl_system_Teach_Subject')
            .select('teach_subject_id, teach_subject')
            .eq('teach_subject_status', '1')
            .order('teach_subject_id', { ascending: true }),
          supabase
            .from('tbl_system_GradeLevel')
            .select('grade_level_id, grade_level_name')
            .eq('grade_level_status', '1')
            .neq('grade_level_id', '499')
            .order('grade_level_id', { ascending: true }),
          supabase
            .from('tbl_system_Competency')
            .select('competency_id, competency_name')
            .eq('competency_status', '1')
            .order('competency_id', { ascending: true }),
          supabase
            .from('tbl_ability21')
            .select('ability21_id, ability21_name_th')
            .eq('ability21_status', '1')
            .order('id', { ascending: true }),
          supabase
            .from('tbl_system_Desirable')
            .select('desirable_id, desirable_name')
            .eq('desirable_status', '1')
            .order('desirable_id', { ascending: true }),
          supabase
            .from('tbl_learningModel')
            .select('model_id, model_name')
            .eq('model_status', '1')
            .order('model_name', { ascending: true }),
          supabase.from('tbl_system_prefix').select('prefix_id, prefix'),
          supabase.from('tbl_system_PersonPositionType').select('position_id, position_name'),
          supabase.from('tbl_system_Academic_Standing').select('academic_id, academic_standing'),
          supabase.from('tbl_school').select('school_id, school_name'),
          supabase.from('tbl_system_Teach_Subject').select('teach_subject_id, teach_subject'),
          supabase
            .from('tbl_system_SubjectType')
            .select('subjecttype_id, subjecttype_name')
            .eq('subjecttype_status', '1')
            .order('id', { ascending: true }),
        ]);

        const configMap = {};
        configRes.data?.forEach((c) => {
          configMap[c.config_name] = c.config_value;
        });

        const prefixMap = {};
        prefixRes.data?.forEach((p) => {
          prefixMap[p.prefix_id] = p.prefix;
        });
        const positionMap = {};
        positionRes.data?.forEach((p) => {
          positionMap[p.position_id] = p.position_name;
        });
        const academicMap = {};
        academicRes.data?.forEach((a) => {
          academicMap[a.academic_id] = a.academic_standing;
        });
        const schoolMap = {};
        schoolRes.data?.forEach((s) => {
          schoolMap[s.school_id] = s.school_name;
        });
        const teachSubjectMap = {};
        teachSubjectRes.data?.forEach((t) => {
          teachSubjectMap[t.teach_subject_id] = t.teach_subject;
        });

        if (mounted) {
          setConfig(configMap);
          setOptions({
            teachSubject: subjectRes.data || [],
            gradeLevel: gradeRes.data || [],
            competency: competencyRes.data || [],
            ability21: abilityRes.data || [],
            desirable: desirableRes.data || [],
            learningModel: modelRes.data || [],
            subjectTypes: subjectTypeRes.data || [],
          });
          setLookups({
            prefix: prefixMap,
            position: positionMap,
            academic: academicMap,
            school: schoolMap,
            teachSubject: teachSubjectMap,
          });
        }
      } catch (err) {
        console.error('SendPlan load error:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadData();
    return () => {
      mounted = false;
    };
  }, []);

  // Prefill teach_subject from profile on new plan
  useEffect(() => {
    if (planid || !profile || !options.teachSubject.length) return;
    if (!form.teach_subject_id && profile.teach_subject) {
      setForm((prev) => ({ ...prev, teach_subject_id: String(profile.teach_subject) }));
    }
  }, [planid, profile, options.teachSubject.length, form.teach_subject_id]);

  // Subject autocomplete hints from teacher's past plans
  useEffect(() => {
    let mounted = true;
    const loadSubjectHints = async () => {
      if (!profile?.people_id) return;
      const { data } = await supabase
        .from('tbl_sendplan')
        .select('subject_code, subject_name')
        .eq('people_id', profile.people_id);
      const subjectCodes = Array.from(new Set((data || []).map((row) => row.subject_code).filter(Boolean))).sort();
      const subjectNames = Array.from(new Set((data || []).map((row) => row.subject_name).filter(Boolean))).sort();
      if (mounted) setAutoComplete({ subjectCodes, subjectNames });
    };
    loadSubjectHints();
    return () => {
      mounted = false;
    };
  }, [profile]);

  // Load existing plan when editing (?planid= or ?edit=)
  useEffect(() => {
    if (!planid) return;
    let mounted = true;
    const fetchExistingPlan = async () => {
      try {
        const [{ data, error }, { count: scoreRowsCount }] = await Promise.all([
          supabase.from('tbl_sendplan').select('*').eq('planid', planid).maybeSingle(),
          supabase
            .from('tbl_sendplan_score')
            .select('planid', { count: 'exact', head: true })
            .eq('planid', String(planid)),
        ]);
        if (error) throw error;
        if (data && mounted) {
          setExistingPlanRow(data);
          setExistingScoreCount(Number(scoreRowsCount || 0));
          setExistingPlanFile(data.plan_file || '');
          setExistingPlanStatus(String(data.plan_status || '1'));
          setExistingDsComment(data.plan_ds_comment || '');
          setExistingOwnerId(data.people_id || '');
          setMaxCompletedStep(6);

          if (data.people_id) {
            const { data: ownerRows } = await supabase
              .from('tbl_Users')
              .select('people_id, prefix, name, lastname, position_id, academic_id, school, teach_subject')
              .eq('people_id', data.people_id)
              .limit(1);
            if (mounted && ownerRows?.[0]) {
              setExistingOwnerProfile(ownerRows[0]);
            }
          }

          setForm({
            teach_subject_id: data.teach_subject_id ? String(data.teach_subject_id) : '',
            grade_level_id: data.grade_level_id ? String(data.grade_level_id) : '',
            subject_type: data.subject_type || '01',
            subject_code: data.subject_code || '',
            subject_name: data.subject_name || '',
            subject_content: data.subject_content || '',
            subject_name_plan: data.subject_name_plan || '',
            teach_date: normalizeThaiDate(data.teach_date || ''),
            teach_timestart: data.teach_timestart || '',
            teach_timeend: data.teach_timeend || '',
            teach_minute: data.teach_minute ? String(data.teach_minute) : '',
            learning_model: data.learning_model || '',
            competency: data.competency ? String(data.competency).split(',').filter(Boolean) : [],
            ability21: data.ability21 ? String(data.ability21).split(',').filter(Boolean) : [],
            desirable: data.desirable ? String(data.desirable).split(',').filter(Boolean) : [],
            objectives_knowledge: data.objectives_knowledge || '',
            objectives_process: data.objectives_process || '',
            objectives_attribute: data.objectives_attribute || '',
            learning_outcomes: data.learning_outcomes || '',
            learning_content: data.learning_content || '',
            learning_activities: data.learning_activities || '',
            instructional_media: data.instructional_media || '',
            Measurement_how: data.measurement_how ?? data.Measurement_how ?? '',
            Measurement_tools: data.measurement_tools ?? data.Measurement_tools ?? '',
            Measurement_scoring: data.measurement_scoring ?? data.Measurement_scoring ?? '',
            Measurement_outcomes: data.measurement_outcomes ?? data.Measurement_outcomes ?? '',
            indicators_mid: data.indicators_mid ? String(data.indicators_mid).split(',').filter(Boolean) : [],
            indicators_final: data.indicators_final ? String(data.indicators_final).split(',').filter(Boolean) : [],
          });
        }
      } catch (err) {
        console.error('Error fetching existing plan:', err);
        Swal.fire('เกิดข้อผิดพลาด', 'ไม่สามารถโหลดข้อมูลแผนการสอนเดิมได้', 'error');
      }
    };
    fetchExistingPlan();
    return () => {
      mounted = false;
    };
  }, [planid]);

  // Load curriculum indicators when subject area & grade level change
  const teachSubjectId = form.teach_subject_id;
  const gradeLevelId = form.grade_level_id;

  useEffect(() => {
    let mounted = true;

    const loadIndicators = async () => {
      if (!teachSubjectId || !gradeLevelId) {
        setIndicators({ mid: [], final: [] });
        return;
      }

      const fetchIndicators = async (gradeId) => {
        const { data, error } = await supabase
          .from('tbl_indicators')
          .select('indicators_name, indicator_group, indicators_details, indicator_id')
          .eq('teach_subject_id', teachSubjectId)
          .eq('grade_level_id', gradeId)
          .order('indicators_name', { ascending: true });
        if (error) {
          console.error('Indicators load error:', error);
        }
        return data || [];
      };

      let rows = await fetchIndicators(gradeLevelId);
      if (rows.length === 0) {
        rows = await fetchIndicators('499');
      }

      const mid = rows.filter((row) => String(row.indicator_id) === '1');
      const final = rows.filter((row) => String(row.indicator_id) === '2');

      if (mounted) setIndicators({ mid, final });
    };

    loadIndicators();
    return () => {
      mounted = false;
    };
  }, [teachSubjectId, gradeLevelId]);

  // Tick AI Free-Tier rate-limit countdown every second
  useEffect(() => {
    if (!aiCooldown?.until) {
      setAiCooldownSec(0);
      return undefined;
    }
    const updateRemaining = () => {
      const rem = Math.ceil((aiCooldown.until - Date.now()) / 1000);
      if (rem <= 0) {
        setAiCooldown(null);
        setAiCooldownSec(0);
        try {
          localStorage.removeItem(AI_COOLDOWN_STORAGE_KEY);
        } catch {
          // ignore
        }
      } else {
        setAiCooldownSec(rem);
      }
    };
    updateRemaining();
    const timer = window.setInterval(updateRemaining, 1000);
    return () => window.clearInterval(timer);
  }, [aiCooldown]);

  // Auto-match curriculum indicators after AI sets teach_subject_id & grade_level_id
  useEffect(() => {
    if (!pendingIndicatorCodes.length) return;
    const allRows = [...(indicators.mid || []), ...(indicators.final || [])];
    if (allRows.length === 0) return;

    const matched = matchIndicatorsFromCodes(pendingIndicatorCodes, allRows);
    const totalMatched = matched.mid.length + matched.final.length;
    if (totalMatched > 0) {
      setForm((prev) => ({
        ...prev,
        indicators_mid: matched.mid.length ? matched.mid : prev.indicators_mid,
        indicators_final: matched.final.length ? matched.final : prev.indicators_final,
      }));
      setAiStatus((prev) =>
        prev && prev.type === 'success'
          ? { ...prev, matchedIndicatorsCount: totalMatched }
          : prev
      );
    }
    setPendingIndicatorCodes([]);
  }, [indicators, pendingIndicatorCodes]);

  // SearchableSelect option arrays
  const teachSubjectSelectOptions = useMemo(
    () =>
      options.teachSubject.map((row) => ({
        value: String(row.teach_subject_id),
        label: row.teach_subject,
      })),
    [options.teachSubject]
  );

  const gradeLevelSelectOptions = useMemo(
    () =>
      options.gradeLevel.map((row) => ({
        value: String(row.grade_level_id),
        label: row.grade_level_name,
      })),
    [options.gradeLevel]
  );

  // Filtered indicators for Step 4 live search
  const filteredMidIndicators = useMemo(() => {
    const q = midSearch.trim().toLowerCase();
    if (!q) return indicators.mid;
    return indicators.mid.filter(
      (ind) =>
        String(ind.indicators_name || '').toLowerCase().includes(q) ||
        String(ind.indicator_group || '').toLowerCase().includes(q) ||
        String(ind.indicators_details || '').toLowerCase().includes(q)
    );
  }, [indicators.mid, midSearch]);

  const filteredFinalIndicators = useMemo(() => {
    const q = finalSearch.trim().toLowerCase();
    if (!q) return indicators.final;
    return indicators.final.filter(
      (ind) =>
        String(ind.indicators_name || '').toLowerCase().includes(q) ||
        String(ind.indicator_group || '').toLowerCase().includes(q) ||
        String(ind.indicators_details || '').toLowerCase().includes(q)
    );
  }, [indicators.final, finalSearch]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const updated = { ...prev, [name]: value };
      if ((name === 'teach_timestart' || name === 'teach_timeend') && updated.teach_timestart && updated.teach_timeend) {
        const [sh, sm] = updated.teach_timestart.split(':').map(Number);
        const [eh, em] = updated.teach_timeend.split(':').map(Number);
        const diff = eh * 60 + em - (sh * 60 + sm);
        if (diff > 0 && diff <= 480) {
          updated.teach_minute = String(diff);
        }
      }
      // Auto-select grade level from OBEC subject code when grade_level_id is still empty
      if (name === 'subject_code' && !prev.grade_level_id) {
        const inferred = inferObecGradeFromSubjectCode(value);
        if (
          inferred &&
          options.gradeLevel.some((g) => String(g.grade_level_id) === String(inferred.gradeId))
        ) {
          updated.grade_level_id = String(inferred.gradeId);
        }
      }
      return updated;
    });
  };

  const handleScopeSelectChange = (fieldName, nextVal) => {
    const cleanVal = nextVal || '';
    setForm((prev) => {
      if (String(prev[fieldName] || '') === String(cleanVal)) return prev;
      const hadIndicators =
        (Array.isArray(prev.indicators_mid) && prev.indicators_mid.length > 0) ||
        (Array.isArray(prev.indicators_final) && prev.indicators_final.length > 0);
      if (hadIndicators) {
        showToast('เปลี่ยนกลุ่มสาระ/ระดับชั้นแล้ว ระบบล้างตัวชี้วัดเดิมเพื่อให้เลือกใหม่ให้ตรงชั้น', 'info');
      }
      return {
        ...prev,
        [fieldName]: cleanVal,
        indicators_mid: [],
        indicators_final: [],
      };
    });
  };

  const toggleArrayField = (fieldName, itemValue) => {
    setForm((prev) => {
      const current = new Set(Array.isArray(prev[fieldName]) ? prev[fieldName] : []);
      if (current.has(itemValue)) {
        current.delete(itemValue);
      } else {
        current.add(itemValue);
      }
      return { ...prev, [fieldName]: Array.from(current) };
    });
  };

  const handleSelectVisibleIndicators = (fieldName, visibleList) => {
    setForm((prev) => {
      const next = new Set(Array.isArray(prev[fieldName]) ? prev[fieldName] : []);
      visibleList.forEach((ind) => {
        if (ind.indicators_name) next.add(ind.indicators_name);
      });
      return { ...prev, [fieldName]: Array.from(next) };
    });
    showToast(`เลือกตัวชี้วัดที่แสดงจำนวน ${visibleList.length} รายการแล้ว`, 'success');
  };

  const handleClearIndicators = (fieldName) => {
    setForm((prev) => ({ ...prev, [fieldName]: [] }));
    showToast('ล้างการเลือกตัวชี้วัดแล้ว', 'info');
  };

  const handleAutoCalcMinutes = () => {
    if (!form.teach_timestart || !form.teach_timeend) {
      showToast('กรุณาระบุเวลาเริ่มและเวลาเสร็จก่อนคำนวณ', 'info');
      return;
    }
    const [sh, sm] = form.teach_timestart.split(':').map(Number);
    const [eh, em] = form.teach_timeend.split(':').map(Number);
    const diff = eh * 60 + em - (sh * 60 + sm);
    if (diff > 0) {
      setForm((prev) => ({ ...prev, teach_minute: String(diff) }));
      showToast(`คำนวณเวลาสอนได้ ${diff} นาที`, 'success');
    } else {
      showToast('เวลาเสร็จต้องมากกว่าเวลาเริ่มสอน', 'warning');
    }
  };

  // Say what is wrong, then take the user to it: focus the field (or the control
  // inside a composite field) and mark it invalid until they change it.
  const rejectField = (message, fieldId) => {
    showToast(message, 'warning');
    window.setTimeout(() => {
      const holder = document.getElementById(fieldId);
      if (!holder) return;
      const focusable = 'input:not([type="hidden"]):not([tabindex="-1"]), select, textarea, button, [tabindex="0"]';
      const target = holder.matches(focusable) ? holder : holder.querySelector(focusable);
      if (!target) return;
      target.setAttribute('aria-invalid', 'true');
      const clear = () => target.removeAttribute('aria-invalid');
      target.addEventListener('input', clear, { once: true });
      target.addEventListener('change', clear, { once: true });
      target.addEventListener('blur', clear, { once: true });
      target.scrollIntoView({ block: 'center' });
      target.focus({ preventScroll: true });
    }, 0);
    return false;
  };

  const validateStep = (stepNumber) => {
    setValidatedSteps((prev) => ({ ...prev, [stepNumber]: true }));

    if (stepNumber === 1) {
      if (!form.teach_subject_id) {
        return rejectField('กรุณาเลือกกลุ่มสาระการเรียนรู้', 'teach_subject_id');
      }
      if (!form.grade_level_id) {
        return rejectField('กรุณาเลือกระดับชั้นที่ทำการสอน', 'grade_level_id');
      }
      if (!form.subject_code || !form.subject_code.trim()) {
        return rejectField('กรุณาระบุรหัสวิชา', 'subject_code');
      }
      if (!form.subject_name || !form.subject_name.trim()) {
        return rejectField('กรุณาระบุชื่อวิชา', 'subject_name');
      }
      if (!form.subject_content || !form.subject_content.trim()) {
        return rejectField('กรุณาระบุหน่วยการเรียนรู้', 'subject_content');
      }
      if (!form.subject_name_plan || !form.subject_name_plan.trim()) {
        return rejectField('กรุณาระบุชื่อแผนการสอน', 'subject_name_plan');
      }
      if (!form.teach_date) {
        return rejectField('กรุณาระบุวันที่ทำการสอน', 'teach_date');
      }
      if (!form.teach_timestart || !form.teach_timeend) {
        return rejectField('กรุณาระบุเวลาเริ่มและเวลาเสร็จให้ครบถ้วน', 'teach_timestart');
      }
      if (!form.teach_minute || parseInt(form.teach_minute, 10) <= 0) {
        return rejectField('กรุณาระบุจำนวนนาทีที่ใช้ในการสอน', 'teach_minute');
      }
      if (!form.learning_model || !form.learning_model.trim()) {
        return rejectField('กรุณาระบุวิธีการสอน / รูปแบบการจัดการเรียนรู้', 'learning_model');
      }
    } else if (stepNumber === 3) {
      if (!form.competency || form.competency.length === 0) {
        showToast('กรุณาเลือกสมรรถนะสำคัญของผู้เรียนอย่างน้อย 1 รายการ', 'warning');
        return false;
      }
    } else if (stepNumber === 6) {
      if (!file && !existingPlanFile) {
        setFileError('กรุณาเลือกไฟล์แผนการจัดการเรียนรู้ (.pdf) ขนาดไม่เกิน 25 MB');
        return rejectField('กรุณาแนบไฟล์แผนการจัดการเรียนรู้ (PDF)', 'plan_file');
      }
      if (fileError) {
        showToast(fileError, 'warning');
        return false;
      }
    }
    return true;
  };

  const handleApplyKPAPreset = () => {
    setForm((prev) => ({
      ...prev,
      objectives_knowledge:
        prev.objectives_knowledge ||
        `ผู้เรียนมีความรู้ความเข้าใจเกี่ยวกับ ${prev.subject_content || 'เนื้อหาบทเรียน'} และสามารถอธิบายหลักการสำคัญได้อย่างถูกต้อง`,
      objectives_process:
        prev.objectives_process ||
        `ผู้เรียนสามารถฝึกปฏิบัติ คิดวิเคราะห์ และประยุกต์ใช้กระบวนการทำงานร่วมกับผู้อื่นได้อย่างมีประสิทธิภาพ`,
      objectives_attribute: prev.objectives_attribute || `ผู้เรียนมีวินัย ใฝ่เรียนรู้ และมุ่งมั่นในการทำงาน`,
    }));
    showToast('แทรกข้อความตัวอย่าง K-P-A เรียบร้อยแล้ว', 'success');
  };

  const handleApplyActivitiesPreset = () => {
    const totalMin = form.teach_minute ? parseInt(form.teach_minute, 10) : 50;
    const introMin = Math.round(totalMin * 0.2);
    const bodyMin = Math.round(totalMin * 0.6);
    const conclMin = totalMin - introMin - bodyMin;

    setForm((prev) => ({
      ...prev,
      learning_activities:
        prev.learning_activities ||
        `1. ขั้นนำเข้าสู่บทเรียน (${introMin} นาที):\n- ครูทบทวนความรู้เดิม กระตุ้นความสนใจด้วยคำถามหรือสถานการณ์จำลอง\n- แจ้งจุดประสงค์การเรียนรู้และกิจกรรมที่จะปฏิบัติ\n\n` +
          `2. ขั้นจัดกิจกรรมการเรียนรู้ (${bodyMin} นาที):\n- นักเรียนศึกษาใบความรู้/สื่อการเรียนรู้ และร่วมกันอภิปรายในกลุ่ม\n- นักเรียนลงมือปฏิบัติกิจกรรม/ทำใบงาน โดยครูคอยให้คำแนะนำและอำนวยความสะดวก\n- ตัวแทนกลุ่มนำเสนอผลงานและร่วมกันแลกเปลี่ยนเรียนรู้\n\n` +
          `3. ขั้นสรุปและประเมินผล (${conclMin} นาที):\n- ครูและนักเรียนร่วมกันสรุปองค์ความรู้สำคัญของบทเรียน\n- ทำแบบทดสอบท้ายบทหรือประเมินผลงานตามเกณฑ์รูบริกส์`,
    }));
    showToast('แทรกตัวอย่างขั้นตอนการจัดกิจกรรม 3 ขั้น เรียบร้อยแล้ว', 'success');
  };

  const handleApplyMeasurementPreset = () => {
    setForm((prev) => ({
      ...prev,
      Measurement_how:
        prev.Measurement_how ||
        `1. การตรวจใบงานและชิ้นงาน\n2. การสังเกตพฤติกรรมการมีส่วนร่วมในการจัดกิจกรรม\n3. การประเมินการนำเสนอผลงานกลุ่ม`,
      Measurement_tools:
        prev.Measurement_tools ||
        `1. แบบประเมินใบงาน/ชิ้นงาน\n2. แบบสังเกตพฤติกรรมการทำงานกลุ่ม\n3. แบบประเมินคุณลักษณะอันพึงประสงค์`,
      Measurement_scoring:
        prev.Measurement_scoring ||
        `เกณฑ์รูบริกส์ (Rubric Assessment) 4 ระดับคุณภาพ:\n- ระดับ 4 (ดีมาก) = ได้คะแนนร้อยละ 80 ขึ้นไป\n- ระดับ 3 (ดี) = ได้คะแนนร้อยละ 70 - 79\n- ระดับ 2 (พอใช้) = ได้คะแนนร้อยละ 60 - 69\n- ระดับ 1 (ปรับปรุง) = ได้คะแนนต่ำกว่าร้อยละ 60`,
      Measurement_outcomes:
        prev.Measurement_outcomes ||
        `ผู้เรียนต้องได้ผลการประเมินในระดับคุณภาพ 2 (พอใช้) ขึ้นไป หรือคิดเป็นร้อยละ 70 ของคะแนนเต็ม จึงจะถือว่าผ่านเกณฑ์การประเมิน`,
    }));
    showToast('แทรกตัวอย่างการวัดและประเมินผลเรียบร้อยแล้ว', 'success');
  };

  const handleApplyMediaPreset = () => {
    setForm((prev) => ({
      ...prev,
      instructional_media:
        prev.instructional_media ||
        `1. สไลด์นำเสนอประกอบการสอน (Canva / PowerPoint)\n2. ใบความรู้และใบกิจกรรมการเรียนรู้\n3. วีดิทัศน์ประกอบการจัดการเรียนรู้ (YouTube)\n4. แหล่งเรียนรู้ออนไลน์และห้องสมุดโรงเรียน`,
    }));
    showToast('แทรกตัวอย่างสื่อและแหล่งเรียนรู้เรียบร้อยแล้ว', 'success');
  };

  const handleNextStep = () => {
    if (!validateStep(currentStep)) return;
    setMaxCompletedStep((prev) => Math.max(prev, currentStep));
    if (currentStep < WIZARD_STEPS.length) {
      setCurrentStep((prev) => prev + 1);
      window.scrollTo({ top: 100, behavior: 'smooth' });
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 100, behavior: 'smooth' });
    }
  };

  const handleStepClick = (targetStep) => {
    if (targetStep === currentStep) return;
    if (targetStep > currentStep) {
      for (let s = currentStep; s < targetStep; s += 1) {
        if (!validateStep(s)) {
          setCurrentStep(s);
          return;
        }
        setMaxCompletedStep((prev) => Math.max(prev, s));
      }
    }
    setCurrentStep(targetStep);
    window.scrollTo({ top: 100, behavior: 'smooth' });
  };

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0] || null;
    setFileError('');
    if (!selected) {
      setFile(null);
      return;
    }
    if (!selected.name.toLowerCase().endsWith('.pdf') && selected.type !== 'application/pdf') {
      setFile(null);
      setFileError('อนุญาตเฉพาะไฟล์เอกสารนามสกุล .pdf เท่านั้น');
      e.target.value = '';
      showToast('ไฟล์ต้องเป็นนามสกุล .pdf เท่านั้น', 'error');
      return;
    }
    if (selected.size > MAX_PDF_BYTES) {
      const sizeMb = (selected.size / (1024 * 1024)).toFixed(2);
      setFile(null);
      setFileError(`ขนาดไฟล์ (${sizeMb} MB) เกินขีดจำกัดสูงสุด ${MAX_PDF_MB} MB กรุณาบีบอัดไฟล์ PDF ก่อนอัปโหลด`);
      e.target.value = '';
      showToast(`ขนาดไฟล์เกิน ${MAX_PDF_MB} MB`, 'error');
      return;
    }
    setFile(selected);
  };

  const handleAiExtractPlan = async () => {
    if (!file) {
      showToast('กรุณาเลือกไฟล์แผนการจัดการเรียนรู้ (.pdf) ก่อนให้ AI สกัดข้อมูล', 'warning');
      return;
    }
    if (aiCooldownSec > 0) {
      showToast(`กรุณารออีก ${formatThaiCountdown(aiCooldownSec)} ก่อนลองใหม่อีกครั้ง`, 'info');
      return;
    }

    // Ask whether to overwrite or fill empty fields if teacher already typed data
    const hasExistingData = Boolean(
      form.subject_code?.trim() ||
        form.subject_name_plan?.trim() ||
        form.subject_content?.trim() ||
        form.learning_activities?.trim() ||
        form.objectives_knowledge?.trim()
    );

    let mergeMode = 'overwrite';
    if (hasExistingData) {
      const choice = await Swal.fire({
        title: 'พบข้อมูลที่กรอกไว้ในฟอร์มแล้ว',
        text: 'ต้องการให้ AI เขียนทับข้อมูลเดิมทั้งหมด หรือเติมเฉพาะช่องที่ยังว่างครับ?',
        icon: 'question',
        showCancelButton: true,
        showDenyButton: true,
        confirmButtonText: 'เติมเฉพาะช่องที่ว่าง',
        denyButtonText: 'เขียนทับทั้งหมด',
        cancelButtonText: 'ยกเลิก',
        confirmButtonColor: '#4f46e5',
        denyButtonColor: '#f59e0b',
      });
      if (choice.isDismissed) return;
      mergeMode = choice.isConfirmed ? 'emptyOnly' : 'overwrite';
    }

    setAiParsing(true);
    setAiStatus(null);
    try {
      const { extracted, model, mode } = await parseLessonPlanPdfWithAi(file, options, profile?.people_id);
      const { nextForm, filledLabels, missingLabels } = mergeExtractedIntoForm(form, extracted, mergeMode);

      // If indicators for the target subject+grade are already loaded, match immediately
      let immediateIndicatorsCount = 0;
      const sameScope =
        String(nextForm.teach_subject_id) === String(form.teach_subject_id) &&
        String(nextForm.grade_level_id) === String(form.grade_level_id);
      if (extracted.indicator_codes?.length) {
        if (sameScope && (indicators.mid.length || indicators.final.length)) {
          const matched = matchIndicatorsFromCodes(extracted.indicator_codes, [
            ...indicators.mid,
            ...indicators.final,
          ]);
          immediateIndicatorsCount = matched.mid.length + matched.final.length;
          if (matched.mid.length) nextForm.indicators_mid = matched.mid;
          if (matched.final.length) nextForm.indicators_final = matched.final;
          setPendingIndicatorCodes([]);
        } else {
          setPendingIndicatorCodes(extracted.indicator_codes);
        }
      }

      setForm(nextForm);
      setCurrentStep(1);
      setAiStatus({
        type: 'success',
        filledLabels,
        missingLabels,
        matchedIndicatorsCount: immediateIndicatorsCount,
        model,
        mode,
      });
      showToast(`AI สกัดข้อมูลลงฟอร์มให้แล้ว ${filledLabels.length} ช่อง กรุณาตรวจสอบก่อนส่ง`, 'success');
    } catch (err) {
      console.error('[SendPlan AI]', err);
      const isMinuteLimit = err.errorType === 'RATE_LIMIT_MINUTE';
      const isDailyLimit = err.errorType === 'RATE_LIMIT_DAILY';

      if (isMinuteLimit || isDailyLimit) {
        const until = err.resetAt
          ? new Date(err.resetAt).getTime()
          : Date.now() + (err.retryAfterSeconds || 60) * 1000;
        const cooldownObj = {
          type: isDailyLimit ? 'daily' : 'minute',
          until,
          resetTimeThai: err.resetTimeThai || null,
          message: err.message,
        };
        setAiCooldown(cooldownObj);
        setAiCooldownSec(Math.max(1, Math.ceil((until - Date.now()) / 1000)));
        try {
          localStorage.setItem(AI_COOLDOWN_STORAGE_KEY, JSON.stringify(cooldownObj));
        } catch {
          // ignore
        }
        setAiStatus({
          type: isDailyLimit ? 'rate_limit_daily' : 'rate_limit_minute',
          message: err.message,
          resetTimeThai: err.resetTimeThai || null,
        });
      } else {
        setAiStatus({
          type: 'error',
          message: err.message || 'ไม่สามารถวิเคราะห์ไฟล์ PDF ได้ คุณครูสามารถกรอกข้อมูลด้วยตนเองได้ตามปกติ',
        });
      }
    } finally {
      setAiParsing(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    for (let s = 1; s <= WIZARD_STEPS.length; s += 1) {
      if (!validateStep(s)) {
        setCurrentStep(s);
        return;
      }
    }

    if (!profile?.people_id) {
      Swal.fire('ข้อผิดพลาด', 'ไม่พบข้อมูลผู้ใช้งาน กรุณาเข้าสู่ระบบใหม่อีกครั้ง', 'error');
      return;
    }

    const editAccess = evaluatePlanEditAccess({
      plan: existingPlanRow,
      evaluatorCount: existingScoreCount,
      activeRole,
      myPeopleId: profile.people_id,
      mySchool: profile.school,
    });

    if (planid && !editAccess.canEdit) {
      Swal.fire('ไม่สามารถแก้ไขได้', editAccess.reason || 'แผนการสอนนี้ถูกล็อกการแก้ไขแล้ว', 'warning');
      return;
    }

    // Smart Pre-Submit Guardrails: warn on common mistakes (subject code vs grade, 22:20 PM typo, stale indicators)
    const formWarnings = detectPlanFormWarnings(form, options.gradeLevel);
    if (formWarnings.length > 0) {
      const warningHtml = `
        <div class="text-left small" style="line-height: 1.65;">
          <div class="mb-2 text-muted">ระบบตรวจพบจุดที่อาจคลาดเคลื่อน กรุณาตรวจสอบก่อนบันทึก:</div>
          <ul class="pl-3 mb-0">
            ${formWarnings.map((w) => `<li class="mb-1 text-dark"><strong>${escapeHtml(w.message)}</strong></li>`).join('')}
          </ul>
        </div>
      `;
      const decision = await Swal.fire({
        title: 'ตรวจสอบความถูกต้องอีกครั้ง',
        html: warningHtml,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'กลับไปแก้ไขให้ถูกต้อง',
        cancelButtonText: 'ยืนยันบันทึกตามข้อมูลนี้',
        confirmButtonColor: '#4f46e5',
        cancelButtonColor: '#64748b',
        reverseButtons: true,
      });

      if (decision.isConfirmed) {
        const firstWarn = formWarnings[0];
        if (firstWarn.step && firstWarn.step !== currentStep) {
          setCurrentStep(firstWarn.step);
        }
        if (firstWarn.fieldId) {
          window.setTimeout(() => {
            const el = document.getElementById(firstWarn.fieldId);
            el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
            el?.focus?.();
          }, 80);
        }
        return;
      }
      if (decision.dismiss !== Swal.DismissReason.cancel) {
        return;
      }
    }

    setSaving(true);
    setUploadStage(file ? 1 : 3);
    setUploadPercent(file ? 20 : 75);

    try {
      let driveUrl = existingPlanFile;
      if (file) {
        setUploadStage(2);
        setUploadPercent(55);
        const planFilename = `${profile.people_id}_${getFileTimestamp()}.pdf`;
        driveUrl = await uploadToDrive(file, { filename: planFilename });
        setUploadPercent(85);
      }

      setUploadStage(3);
      setUploadPercent(92);

      const eduYear = parseInt(config.EDUYEAR, 10) || new Date().getFullYear() + 543;
      const eduTerm = parseInt(config.EDUROUND, 10) || 1;
      const budgetYear = parseInt(config.BUDGET_YEAR, 10) || eduYear;
      const teachDate = normalizeThaiDate(form.teach_date);

      // Re-submitting a rejected plan (status '3') resets plan_status back to '1' (รอ ผอ. ตรวจ)
      const nextStatus = planid
        ? String(existingPlanStatus) === '3'
          ? '1'
          : String(existingPlanStatus || '1')
        : '1';

      const ownerPeopleId = planid && existingOwnerId ? existingOwnerId : profile.people_id;
      const ownerSchoolCode =
        planid && existingPlanRow?.school_code ? existingPlanRow.school_code : profile.school;
      const preserveSendDate =
        planid &&
        ['2', '5'].includes(String(existingPlanStatus)) &&
        existingPlanRow?.plan_senddate;

      const payload = {
        people_id: ownerPeopleId,
        school_code: ownerSchoolCode,
        teach_subject_id: form.teach_subject_id,
        grade_level_id: form.grade_level_id,
        subject_type: form.subject_type,
        edu_year: planid && existingPlanRow?.edu_year ? existingPlanRow.edu_year : eduYear,
        edu_term: planid && existingPlanRow?.edu_term ? existingPlanRow.edu_term : eduTerm,
        budget_year: planid && existingPlanRow?.budget_year ? existingPlanRow.budget_year : budgetYear,
        subject_code: form.subject_code.trim(),
        subject_name: form.subject_name.trim(),
        subject_content: form.subject_content.trim(),
        subject_name_plan: form.subject_name_plan.trim(),
        teach_date: teachDate || null,
        teach_timestart: form.teach_timestart,
        teach_timeend: form.teach_timeend,
        teach_minute: parseInt(form.teach_minute, 10) || 0,
        learning_model: form.learning_model.trim(),
        competency: form.competency.join(','),
        ability21: form.ability21.join(','),
        desirable: form.desirable.join(','),
        learning_outcomes: form.learning_outcomes,
        learning_content: form.learning_content,
        learning_activities: form.learning_activities,
        instructional_media: form.instructional_media,
        indicators_mid: needsIndicators ? form.indicators_mid.join(',') : '',
        indicators_final: needsIndicators ? form.indicators_final.join(',') : '',
        measurement_how: form.Measurement_how,
        measurement_tools: form.Measurement_tools,
        measurement_scoring: form.Measurement_scoring,
        measurement_outcomes: form.Measurement_outcomes,
        objectives_knowledge: form.objectives_knowledge,
        objectives_process: form.objectives_process,
        objectives_attribute: form.objectives_attribute,
        plan_file: driveUrl,
        plan_senddate: preserveSendDate ? existingPlanRow.plan_senddate : getLocalTimestamp(),
        plan_status: nextStatus,
        ...(String(existingPlanStatus) === '3' ? { plan_approve: '' } : {}),
      };

      let insertedPlanId = planid;
      if (planid) {
        const { error } = await supabase.from('tbl_sendplan').update(payload).eq('planid', planid);
        if (error) throw error;
      } else {
        const { data: insertedData, error } = await supabase
          .from('tbl_sendplan')
          .insert([
            {
              ...payload,
              plan_clip: '',
              committee1: '',
              committee2: '',
              committee3: '',
              committee4: '',
              committee5: '',
            },
          ])
          .select('planid')
          .single();
        if (error) throw error;
        if (insertedData) {
          insertedPlanId = insertedData.planid;
        }
      }

      setUploadPercent(100);

      if (draftKey && !planid) {
        localStorage.removeItem(draftKey);
      }

      // Skip LINE share dialog to Director when plan is already approved (status 2/5) or edited by a School Manager / Admin
      if (planid && (editAccess.isSchoolManagerEdit || ['2', '5'].includes(String(existingPlanStatus)))) {
        showToast('บันทึกการแก้ไขข้อมูลแผนการสอนเรียบร้อยแล้ว', 'success');
        navigate('/statusplan');
        return;
      }

      const authorProfile = existingOwnerProfile || profile;
      const teacherPrefix = lookups?.prefix?.[authorProfile?.prefix] || authorProfile?.prefix || '';
      const teacherName = `${teacherPrefix}${authorProfile?.name || ''} ${authorProfile?.lastname || ''}`.trim();
      const schoolName = lookups?.school?.[authorProfile?.school] || profile?.school_name || '';

      const lineMsg = generateTeacherToDirectorMessage({
        teacherName,
        schoolName,
        subjectName: form.subject_name,
        subjectCode: form.subject_code,
        planName: form.subject_name_plan,
        planId: insertedPlanId || '',
      });

      showLineShareDialog({
        title: planid
          ? String(existingPlanStatus) === '3'
            ? 'แก้ไขและส่งแผนการสอนใหม่สำเร็จ!'
            : 'บันทึกการแก้ไขแผนสำเร็จ!'
          : 'ส่งแผนการจัดการเรียนรู้สำเร็จ!',
        subtitle: 'ท่านสามารถส่งการแจ้งเตือนหาผู้อำนวยการโรงเรียนผ่าน LINE เพื่อให้ตรวจอนุมัติได้ทันที',
        messageText: lineMsg,
        onClose: () => {
          navigate('/statusplan');
        },
      });
    } catch (err) {
      console.error(err);
      Swal.fire('เกิดข้อผิดพลาด', err.message || 'ไม่สามารถบันทึกแผนการสอนได้ กรุณาลองอีกครั้ง', 'error');
    } finally {
      setSaving(false);
      setUploadStage(0);
    }
  };

  const planEditAccess = evaluatePlanEditAccess({
    plan: existingPlanRow,
    evaluatorCount: existingScoreCount,
    activeRole,
    myPeopleId: profile?.people_id || '',
    mySchool: profile?.school || '',
  });
  const isLockedEdit = Boolean(planid && !planEditAccess.canEdit);
  const liveStep1Warnings = detectPlanFormWarnings(form, options.gradeLevel).filter((w) => w.step === 1);
  const displayAuthor = planid && existingOwnerProfile ? existingOwnerProfile : profile;

  const renderNavActions = (stepNum) => (
    <div className="wizard-nav-actions mt-3">
      <div className="d-flex align-items-center flex-wrap" style={{ gap: '8px' }}>
        {stepNum > 1 && (
          <button type="button" className="btn btn-light border font-weight-bold px-3" onClick={handlePrevStep} disabled={saving}>
            <i className="fa-solid fa-arrow-left mr-1"></i> ย้อนกลับ
          </button>
        )}
        <span className="text-muted small">
          ขั้นตอนที่ <strong>{stepNum}</strong> จาก <strong>{WIZARD_STEPS.length}</strong>
        </span>
      </div>

      <div className="d-flex align-items-center flex-wrap" style={{ gap: '8px' }}>
        {!planid && (
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm font-weight-semibold"
            onClick={handleDiscardDraft}
            disabled={saving}
            title="ล้างข้อมูลร่างในฟอร์มเพื่อเริ่มใหม่"
          >
            <i className="fa-solid fa-eraser mr-1"></i> ล้างข้อมูลร่าง
          </button>
        )}
        <Link to="/statusplan" className="btn btn-outline-danger btn-sm font-weight-semibold">
          <i className="fa-solid fa-xmark mr-1"></i> ยกเลิก
        </Link>
        {stepNum < WIZARD_STEPS.length ? (
          <button type="button" className="btn btn-primary font-weight-bold px-4 shadow-sm" onClick={handleNextStep}>
            ถัดไป <i className="fa-solid fa-arrow-right ml-1"></i>
          </button>
        ) : (
          <button
            type="submit"
            className="btn btn-success font-weight-bold px-4 shadow-sm"
            id="btn_submit"
            disabled={saving || isLockedEdit}
          >
            {saving ? (
              <>
                <span className="spinner-border spinner-border-sm mr-2" role="status" aria-hidden="true"></span>
                กำลังอัปโหลดและบันทึก...
              </>
            ) : (
              <>
                <i className={planid ? 'fa-solid fa-paper-plane mr-1' : 'fa-solid fa-paper-plane mr-1'}></i>
                {planid
                  ? String(existingPlanStatus) === '3'
                    ? 'บันทึกการแก้ไขและส่งตรวจใหม่'
                    : 'บันทึกการแก้ไขแผน'
                  : 'ส่งแผนการจัดการเรียนรู้'}
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );

  if (profileLoading || loading) {
    return <LoadingSpinner message="กำลังเตรียมแบบฟอร์มแผนการจัดการเรียนรู้..." />;
  }

  if (!profile) {
    return <ProfileMissing error={profileError} onRetry={reloadProfile} purpose="จัดส่งแผนการจัดการเรียนรู้" />;
  }

  const isRevisionMode = Boolean(planid && (String(existingPlanStatus) === '3' || existingDsComment.trim()));
  const isStep1Validated = Boolean(validatedSteps[1]);
  const isStep3Validated = Boolean(validatedSteps[3]);
  const isStep6Validated = Boolean(validatedSteps[6]);

  return (
    <div className="sendplan">
      <div className="row">
        <div className="col-12">
          {/* Revision Alert Banner for Rejected Plans (plan_status === '3' or plan_ds_comment) */}
          {isRevisionMode && (
            <div className="sendplan-revision-banner" role="alert">
              <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                <div className="d-flex align-items-center gap-2">
                  <span
                    className="rounded-circle d-inline-flex align-items-center justify-content-center bg-danger text-white flex-shrink-0"
                    style={{ width: '36px', height: '36px' }}
                  >
                    <i className="fa-solid fa-rotate-left"></i>
                  </span>
                  <div>
                    <h5 className="font-weight-bold text-danger mb-0" style={{ fontSize: '1.02rem' }}>
                      {String(existingPlanStatus) === '3'
                        ? `แผนการสอน #${planid} ถูกส่งกลับให้แก้ไขปรับปรุง`
                        : `ข้อเสนอแนะจากผู้อำนวยการสถานศึกษา (แผน #${planid})`}
                    </h5>
                    <small className="text-muted">
                      เมื่อท่านปรับปรุงข้อมูลหรืออัปโหลดไฟล์ PDF ใหม่แล้ว กดปุ่ม &ldquo;บันทึกการแก้ไขและส่งตรวจใหม่&rdquo; ระบบจะส่งให้ ผอ. พิจารณาอีกครั้งโดยอัตโนมัติ
                    </small>
                  </div>
                </div>
                <StatusBadge status={existingPlanStatus} />
              </div>

              {existingDsComment.trim() ? (
                <div className="sendplan-revision-comment">
                  <div className="small font-weight-bold text-danger mb-1">
                    <i className="fa-solid fa-comment-dots mr-1"></i> ข้อเสนอแนะจากผู้อำนวยการ:
                  </div>
                  {existingDsComment}
                </div>
              ) : (
                <div className="sendplan-revision-comment">
                  กรุณาตรวจสอบความครบถ้วนของแผนการจัดการเรียนรู้และไฟล์แนบ PDF ก่อนส่งให้ผู้อำนวยการตรวจอีกครั้ง
                </div>
              )}
            </div>
          )}

          {isLockedEdit && (
            <div className="alert alert-warning border shadow-sm mb-3">
              <i className="fa-solid fa-lock mr-2"></i>
              <strong>แผนการสอนนี้ถูกล็อคการแก้ไข:</strong>{' '}
              {planEditAccess.reason || 'เนื่องจากคณะกรรมการเริ่มบันทึกผลการประเมินแล้ว'}
            </div>
          )}

          {planid && !isLockedEdit && planEditAccess.isSchoolManagerEdit && existingOwnerProfile && (
            <div
              className="alert alert-info border shadow-sm mb-3 py-2 px-3 small"
              style={{ borderRadius: '10px' }}
            >
              <i className="fa-solid fa-user-shield mr-2"></i>
              กำลังแก้ไขข้อมูลแผนการสอน #{planid} ในฐานะผู้ดูแล/ผู้บริหารสถานศึกษา (เจ้าของแผน:{' '}
              <strong>
                {lookups.prefix[existingOwnerProfile.prefix] || ''}
                {existingOwnerProfile.name} {existingOwnerProfile.lastname}
              </strong>
              )
            </div>
          )}

          {/* Restore Draft Banner (New Plan Only) */}
          {draftInfo && !isDraftDismissed && !planid && (
            <div
              className="alert alert-light border shadow-sm mb-3 d-flex flex-wrap align-items-center justify-content-between p-3"
              style={{ borderLeft: '4px solid #4f46e5', borderRadius: '12px' }}
            >
              <div>
                <h6 className="font-weight-bold mb-1 text-dark">
                  <i className="fa-solid fa-cloud-arrow-down mr-2 text-primary"></i>
                  พบแบบร่างแผนการสอนที่บันทึกอัตโนมัติไว้ล่าสุด
                </h6>
                <div className="small text-muted">
                  บันทึกเมื่อ: {new Date(draftInfo.savedAt).toLocaleDateString('th-TH')} เวลา{' '}
                  {new Date(draftInfo.savedAt).toLocaleTimeString('th-TH')}
                  {draftInfo.form?.subject_name_plan ? ` • แผน: "${draftInfo.form.subject_name_plan}"` : ''}
                </div>
              </div>
              <div className="mt-2 mt-md-0 d-flex" style={{ gap: '8px' }}>
                <button type="button" className="btn btn-sm btn-primary font-weight-bold" onClick={handleRestoreDraft}>
                  <i className="fa-solid fa-rotate-left mr-1"></i> กู้คืนข้อมูลร่าง
                </button>
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={handleDiscardDraft}>
                  <i className="fa-solid fa-trash-can mr-1"></i> ล้างข้อมูลร่าง
                </button>
              </div>
            </div>
          )}

          {/* Unified SaaS Step Wizard */}
          <div className="wizard-stepper-container">
            <div className="wizard-top-meta">
              <div className="d-flex align-items-center flex-wrap" style={{ gap: '8px' }}>
                <span className="wizard-step-counter">
                  <i className="fa-solid fa-layer-group mr-1"></i>
                  ขั้นตอนที่ {currentStep} จาก {WIZARD_STEPS.length}: {WIZARD_STEPS[currentStep - 1]?.title}
                </span>
                {planid && (
                  <span className="badge badge-light border text-dark px-2 py-1">
                    โหมดแก้ไขแผน #{planid}
                  </span>
                )}
              </div>

              {lastSavedTime ? (
                <span className="wizard-autosave-pill">
                  <i className="fa-solid fa-cloud-check mr-1"></i>
                  บันทึกร่างอัตโนมัติเมื่อ {lastSavedTime}
                </span>
              ) : !planid ? (
                <span className="text-muted small">
                  <i className="fa-regular fa-floppy-disk mr-1"></i> ระบบบันทึกร่างให้อัตโนมัติขณะพิมพ์
                </span>
              ) : null}
            </div>

            <div className="wizard-progress-bar">
              <div
                className="wizard-progress-fill"
                style={{ width: `${((currentStep - 1) / (WIZARD_STEPS.length - 1)) * 100}%` }}
              />
            </div>

            <div className="wizard-steps">
              {WIZARD_STEPS.map((step) => {
                const isCompleted = step.id < currentStep || step.id <= maxCompletedStep;
                const isActive = currentStep === step.id;
                return (
                  <button
                    key={step.id}
                    type="button"
                    className={`wizard-step-item ${isActive ? 'active' : ''} ${!isActive && isCompleted ? 'completed' : ''}`}
                    onClick={() => handleStepClick(step.id)}
                  >
                    <div className="wizard-step-badge">
                      {!isActive && isCompleted ? <i className="fa-solid fa-check"></i> : step.id}
                    </div>
                    <div className="wizard-step-text">
                      <span className="wizard-step-title">{step.title}</span>
                      <span className="wizard-step-subtitle">{step.subtitle}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Compact Teacher Context Strip */}
          <div className="card border shadow-none mb-3 d-none d-md-block" style={{ borderRadius: '12px', background: '#f8fafc' }}>
            <div className="card-body py-2 px-3">
              <div className="row align-items-center small">
                <div className="col-md-6 col-lg-3 py-1">
                  <span className="text-muted">ผู้จัดทำแผน:</span>{' '}
                  <strong className="text-dark">
                    {lookups.prefix[displayAuthor.prefix] || ''}
                    {displayAuthor.name} {displayAuthor.lastname}
                  </strong>
                </div>
                <div className="col-md-6 col-lg-3 py-1">
                  <span className="text-muted">ตำแหน่ง/วิทยฐานะ:</span>{' '}
                  <span className="text-dark">
                    {lookups.position[displayAuthor.position_id] || 'ครู'}
                    {lookups.academic[displayAuthor.academic_id] ? ` (${lookups.academic[displayAuthor.academic_id]})` : ''}
                  </span>
                </div>
                <div className="col-md-6 col-lg-3 py-1">
                  <span className="text-muted">สถานศึกษา:</span>{' '}
                  <span className="text-dark">{lookups.school[displayAuthor.school] || '-'}</span>
                </div>
                <div className="col-md-6 col-lg-3 py-1">
                  <span className="text-muted">กลุ่มสาระฯ:</span>{' '}
                  <span className="text-dark">{lookups.teachSubject[displayAuthor.teach_subject] || '-'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Wizard Form — NO premature .was-validated on mount! */}
          <form onSubmit={handleSubmit} noValidate autoComplete="off">
            {currentStep === 1 && (
              <Step1CourseSchedule
                isStep1Validated={isStep1Validated}
                isLockedEdit={isLockedEdit}
                aiProps={{
                  file,
                  setFile,
                  fileError,
                  setFileError,
                  aiParsing,
                  aiCooldown,
                  aiCooldownSec,
                  aiStatus,
                  setAiStatus,
                  handleFileChange,
                  handleAiExtractPlan,
                }}
                form={form}
                setForm={setForm}
                options={options}
                autoComplete={autoComplete}
                teachSubjectSelectOptions={teachSubjectSelectOptions}
                gradeLevelSelectOptions={gradeLevelSelectOptions}
                needsIndicators={needsIndicators}
                normalizeThaiDate={normalizeThaiDate}
                handleChange={handleChange}
                handleScopeSelectChange={handleScopeSelectChange}
                handleAutoCalcMinutes={handleAutoCalcMinutes}
                liveStep1Warnings={liveStep1Warnings}
                navActions={renderNavActions(1)}
              />
            )}

            {currentStep === 2 && (
              <Step2ObjectivesActivities
                form={form}
                handleChange={handleChange}
                handleApplyKPAPreset={handleApplyKPAPreset}
                handleApplyActivitiesPreset={handleApplyActivitiesPreset}
                navActions={renderNavActions(2)}
              />
            )}

            {currentStep === 3 && (
              <Step3CompetencyMedia
                isStep3Validated={isStep3Validated}
                form={form}
                options={options}
                toggleArrayField={toggleArrayField}
                handleChange={handleChange}
                handleApplyMediaPreset={handleApplyMediaPreset}
                navActions={renderNavActions(3)}
              />
            )}

            {currentStep === 4 && (
              <Step4Indicators
                needsIndicators={needsIndicators}
                teachSubjectId={teachSubjectId}
                gradeLevelId={gradeLevelId}
                setCurrentStep={setCurrentStep}
                form={form}
                options={options}
                indicators={indicators}
                filteredMidIndicators={filteredMidIndicators}
                filteredFinalIndicators={filteredFinalIndicators}
                midSearch={midSearch}
                setMidSearch={setMidSearch}
                finalSearch={finalSearch}
                setFinalSearch={setFinalSearch}
                toggleArrayField={toggleArrayField}
                handleSelectVisibleIndicators={handleSelectVisibleIndicators}
                handleClearIndicators={handleClearIndicators}
                navActions={renderNavActions(4)}
              />
            )}

            {currentStep === 5 && (
              <Step5Measurement
                form={form}
                handleChange={handleChange}
                handleApplyMeasurementPreset={handleApplyMeasurementPreset}
                navActions={renderNavActions(5)}
              />
            )}

            {currentStep === 6 && (
              <Step6ReviewUpload
                isStep6Validated={isStep6Validated}
                planid={planid}
                form={form}
                lookups={lookups}
                options={options}
                needsIndicators={needsIndicators}
                existingPlanFile={existingPlanFile}
                maxPdfMb={MAX_PDF_MB}
                file={file}
                setFile={setFile}
                fileError={fileError}
                saving={saving}
                uploadStage={uploadStage}
                uploadPercent={uploadPercent}
                handleFileChange={handleFileChange}
                setCurrentStep={setCurrentStep}
                navActions={renderNavActions(6)}
              />
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default SendPlan;
