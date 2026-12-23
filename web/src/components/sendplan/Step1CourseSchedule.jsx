import React from 'react';
import ThaiDatePicker from '../ThaiDatePicker';
import Time24Input from '../Time24Input';
import SearchableSelect from '../SearchableSelect';
import AiPdfAutoFillCard from './AiPdfAutoFillCard';

const Step1CourseSchedule = ({
  isStep1Validated,
  isLockedEdit,
  aiProps,
  form,
  setForm,
  options,
  autoComplete,
  teachSubjectSelectOptions,
  gradeLevelSelectOptions,
  needsIndicators,
  normalizeThaiDate,
  handleChange,
  handleScopeSelectChange,
  handleAutoCalcMinutes,
  liveStep1Warnings,
  navActions,
}) => (
  <div className={isStep1Validated ? 'step-validated' : ''}>
    {/* AI Lesson Plan PDF Auto-Fill Panel (Gemini Free Tier) */}
    {!isLockedEdit && <AiPdfAutoFillCard {...aiProps} />}

    <div className="sendplan-section-card">
      <div className="sendplan-section-header">
        <h4 className="sendplan-section-title">
          <span className="sendplan-section-icon">
            <i className="fa-solid fa-graduation-cap"></i>
          </span>
          กลุ่มสาระการเรียนรู้ ระดับชั้น และประเภทรายวิชา
        </h4>
      </div>
      <div className="sendplan-section-body">
        <div className="row">
          <div className="col-lg-4 mb-3">
            <label className="font-weight-semibold">
              กลุ่มสาระการเรียนรู้ <span className="text-danger">*</span>
            </label>
            <SearchableSelect
              id="teach_subject_id"
              name="teach_subject_id"
              options={teachSubjectSelectOptions}
              value={form.teach_subject_id}
              onChange={(val) => handleScopeSelectChange('teach_subject_id', val)}
              placeholder="-- เลือกกลุ่มสาระการเรียนรู้ --"
              searchPlaceholder="พิมพ์ชื่อกลุ่มสาระ..."
              className={isStep1Validated && !form.teach_subject_id ? 'sendplan-invalid-field rounded' : ''}
            />
            {isStep1Validated && !form.teach_subject_id && (
              <span className="sendplan-error-text">กรุณาเลือกกลุ่มสาระการเรียนรู้</span>
            )}
          </div>

          <div className="col-lg-4 mb-3">
            <label className="font-weight-semibold">
              ระดับชั้นที่ทำการสอน <span className="text-danger">*</span>
            </label>
            <SearchableSelect
              id="grade_level_id"
              name="grade_level_id"
              options={gradeLevelSelectOptions}
              value={form.grade_level_id}
              onChange={(val) => handleScopeSelectChange('grade_level_id', val)}
              placeholder="-- เลือกระดับชั้น --"
              searchPlaceholder="พิมพ์ระดับชั้น เช่น ม.1..."
              className={isStep1Validated && !form.grade_level_id ? 'sendplan-invalid-field rounded' : ''}
            />
            {isStep1Validated && !form.grade_level_id && (
              <span className="sendplan-error-text">กรุณาเลือกระดับชั้นที่ทำการสอน</span>
            )}
          </div>

          <div className="col-lg-4 mb-3">
            <label htmlFor="subject_type" className="font-weight-semibold">
              ประเภทวิชา <span className="text-danger">*</span>
            </label>
            <select
              name="subject_type"
              id="subject_type"
              className="custom-select"
              value={form.subject_type}
              onChange={handleChange}
            >
              {options.subjectTypes.map((row) => (
                <option key={row.subjecttype_id} value={row.subjecttype_id}>
                  {row.subjecttype_name}
                </option>
              ))}
            </select>
            {!needsIndicators && (
              <small className="text-info mt-1 d-block">
                <i className="fa-solid fa-circle-info mr-1"></i>
                ประเภทรายวิชานี้ไม่บังคับระบุตัวชี้วัดระหว่างทาง/ปลายทาง
              </small>
            )}
          </div>
        </div>
      </div>
    </div>

    <div className="sendplan-section-card">
      <div className="sendplan-section-header">
        <h4 className="sendplan-section-title">
          <span className="sendplan-section-icon">
            <i className="fa-solid fa-book-bookmark"></i>
          </span>
          ข้อมูลรายวิชา วันเวลาที่สอน และรูปแบบการจัดการเรียนรู้
        </h4>
      </div>
      <div className="sendplan-section-body">
        <div className="row">
          <div className="col-lg-3 mb-3">
            <label htmlFor="subject_code" className="font-weight-semibold">
              รหัสวิชา <span className="text-danger">*</span>
            </label>
            <input
              list="subject_code_list"
              type="text"
              id="subject_code"
              name="subject_code"
              className={`form-control ${isStep1Validated && !form.subject_code.trim() ? 'sendplan-invalid-field' : ''}`}
              placeholder="เช่น ท21101, ว31101"
              value={form.subject_code}
              onChange={handleChange}
            />
            <datalist id="subject_code_list">
              {autoComplete.subjectCodes.map((code) => (
                <option key={code} value={code} />
              ))}
            </datalist>
            {isStep1Validated && !form.subject_code.trim() && (
              <span className="sendplan-error-text">กรุณาระบุรหัสวิชา</span>
            )}
          </div>

          <div className="col-lg-3 mb-3">
            <label htmlFor="subject_name" className="font-weight-semibold">
              ชื่อรายวิชา <span className="text-danger">*</span>
            </label>
            <input
              list="subject_name_list"
              type="text"
              id="subject_name"
              name="subject_name"
              className={`form-control ${isStep1Validated && !form.subject_name.trim() ? 'sendplan-invalid-field' : ''}`}
              placeholder="เช่น ภาษาไทยพื้นฐาน 1"
              value={form.subject_name}
              onChange={handleChange}
            />
            <datalist id="subject_name_list">
              {autoComplete.subjectNames.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
            {isStep1Validated && !form.subject_name.trim() && (
              <span className="sendplan-error-text">กรุณาระบุชื่อรายวิชา</span>
            )}
          </div>

          <div className="col-lg-3 mb-3">
            <label htmlFor="subject_content" className="font-weight-semibold">
              ชื่อหน่วยการเรียนรู้ <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              id="subject_content"
              name="subject_content"
              className={`form-control ${isStep1Validated && !form.subject_content.trim() ? 'sendplan-invalid-field' : ''}`}
              placeholder="ระบุชื่อหน่วยการเรียนรู้"
              value={form.subject_content}
              onChange={handleChange}
            />
            {isStep1Validated && !form.subject_content.trim() && (
              <span className="sendplan-error-text">กรุณาระบุหน่วยการเรียนรู้</span>
            )}
          </div>

          <div className="col-lg-3 mb-3">
            <label htmlFor="subject_name_plan" className="font-weight-semibold">
              ชื่อแผนการจัดการเรียนรู้ <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              id="subject_name_plan"
              name="subject_name_plan"
              className={`form-control ${isStep1Validated && !form.subject_name_plan.trim() ? 'sendplan-invalid-field' : ''}`}
              placeholder="ระบุชื่อแผนการสอน"
              value={form.subject_name_plan}
              onChange={handleChange}
            />
            {isStep1Validated && !form.subject_name_plan.trim() && (
              <span className="sendplan-error-text">กรุณาระบุชื่อแผนการสอน</span>
            )}
          </div>
        </div>

        <div className="row">
          <div className="col-lg-5 mb-3">
            <label className="font-weight-semibold">
              วันที่ทำการสอน (พ.ศ.) <span className="text-danger">*</span>
            </label>
            <ThaiDatePicker
              id="teach_date"
              value={normalizeThaiDate(form.teach_date)}
              onChange={(isoStr) => setForm((prev) => ({ ...prev, teach_date: isoStr }))}
              mode="general"
            />
            {isStep1Validated && !form.teach_date && (
              <span className="sendplan-error-text">กรุณาเลือกวันที่ทำการสอน</span>
            )}
          </div>

          <div className="col-lg-2 col-sm-6 mb-3">
            <label className="font-weight-semibold">
              เริ่มเวลา (24 ชม.) <span className="text-danger">*</span>
            </label>
            <Time24Input
              id="teach_timestart"
              name="teach_timestart"
              ariaLabelPrefix="เริ่มเวลาสอน"
              invalid={isStep1Validated && !form.teach_timestart}
              value={form.teach_timestart}
              onChange={handleChange}
            />
          </div>

          <div className="col-lg-2 col-sm-6 mb-3">
            <label className="font-weight-semibold">
              เสร็จเวลา (24 ชม.) <span className="text-danger">*</span>
            </label>
            <Time24Input
              id="teach_timeend"
              name="teach_timeend"
              ariaLabelPrefix="เสร็จเวลาสอน"
              invalid={isStep1Validated && !form.teach_timeend}
              value={form.teach_timeend}
              onChange={handleChange}
            />
          </div>

          <div className="col-lg-3 mb-3">
            <label htmlFor="teach_minute" className="font-weight-semibold">
              เวลาที่ใช้สอน (นาที) <span className="text-danger">*</span>
            </label>
            <div className="input-group">
              <input
                type="number"
                id="teach_minute"
                name="teach_minute"
                className={`form-control ${isStep1Validated && (!form.teach_minute || Number(form.teach_minute) <= 0) ? 'sendplan-invalid-field' : ''}`}
                min="1"
                max="300"
                step="1"
                placeholder="เช่น 50"
                value={form.teach_minute}
                onChange={handleChange}
              />
              <div className="input-group-append">
                <button
                  type="button"
                  className="btn btn-outline-primary"
                  onClick={handleAutoCalcMinutes}
                  title="คำนวณนาทีอัตโนมัติ"
                >
                  <i className="fa-solid fa-calculator"></i>
                </button>
              </div>
            </div>
          </div>
        </div>

        {liveStep1Warnings.length > 0 && (
          <div
            className="alert alert-warning border py-2 px-3 mb-3 small"
            style={{ borderRadius: '10px', backgroundColor: '#fffbeb', borderColor: '#fde68a' }}
          >
            {liveStep1Warnings.map((w) => (
              <div key={w.code} className="d-flex align-items-center justify-content-between flex-wrap py-1" style={{ gap: '8px' }}>
                <span className="text-dark">
                  <i className="fa-solid fa-triangle-exclamation text-warning mr-1"></i>
                  <strong>แจ้งเตือนตรวจสอบ:</strong> {w.message}
                </span>
                {w.suggestedGradeId && (
                  <button
                    type="button"
                    className="btn btn-xs btn-warning text-dark font-weight-bold py-0 px-2"
                    onClick={() => handleScopeSelectChange('grade_level_id', w.suggestedGradeId)}
                  >
                    ปรับเป็น {w.suggestedGradeLabel}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="row">
          <div className="col-12">
            <label htmlFor="learning_model" className="font-weight-semibold">
              วิธีการสอน / รูปแบบการจัดการเรียนรู้ <span className="text-danger">*</span>
            </label>
            <input
              list="learning_model_list"
              type="text"
              id="learning_model"
              name="learning_model"
              className={`form-control ${isStep1Validated && !form.learning_model.trim() ? 'sendplan-invalid-field' : ''}`}
              placeholder="เช่น การจัดการเรียนรู้เชิงรุก (Active Learning), สืบเสาะหาความรู้ 5Es, GPAS 5 Steps, PBL"
              value={form.learning_model}
              onChange={handleChange}
            />
            <datalist id="learning_model_list">
              {options.learningModel.map((row) => (
                <option key={row.model_id} value={row.model_name} />
              ))}
            </datalist>
            {isStep1Validated && !form.learning_model.trim() && (
              <span className="sendplan-error-text">กรุณาระบุวิธีการสอน / รูปแบบการจัดการเรียนรู้</span>
            )}
          </div>
        </div>
      </div>
    </div>

    {navActions}
  </div>
);

export default Step1CourseSchedule;
