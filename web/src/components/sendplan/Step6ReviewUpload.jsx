import React from 'react';

const Step6ReviewUpload = ({
  isStep6Validated,
  planid,
  form,
  lookups,
  options,
  needsIndicators,
  existingPlanFile,
  maxPdfMb,
  file,
  setFile,
  fileError,
  saving,
  uploadStage,
  uploadPercent,
  handleFileChange,
  setCurrentStep,
  navActions,
}) => (
  <div className={isStep6Validated ? 'step-validated' : ''}>
    {/* Summary Review Card */}
    <div className="sendplan-section-card">
      <div className="sendplan-section-header">
        <h4 className="sendplan-section-title">
          <span className="sendplan-section-icon">
            <i className="fa-solid fa-magnifying-glass-chart"></i>
          </span>
          สรุปข้อมูลสำคัญของแผนการจัดการเรียนรู้ (ตรวจสอบก่อนยืนยันส่ง)
        </h4>
        <button
          type="button"
          className="btn btn-xs btn-outline-secondary"
          onClick={() => setCurrentStep(1)}
        >
          <i className="fa-solid fa-pen mr-1"></i> แก้ไขข้อมูลวิชา
        </button>
      </div>
      <div className="sendplan-section-body">
        <div className="row small" style={{ rowGap: '10px' }}>
          <div className="col-md-6">
            <span className="text-muted">รายวิชา:</span>{' '}
            <strong className="text-dark">
              {form.subject_code || '-'} {form.subject_name || '-'}
            </strong>
          </div>
          <div className="col-md-6">
            <span className="text-muted">กลุ่มสาระ / ชั้น:</span>{' '}
            <strong className="text-dark">
              {lookups.teachSubject[form.teach_subject_id] || '-'} •{' '}
              {options.gradeLevel.find((g) => String(g.grade_level_id) === String(form.grade_level_id))
                ?.grade_level_name || '-'}
            </strong>
          </div>
          <div className="col-md-6">
            <span className="text-muted">หน่วยการเรียนรู้:</span>{' '}
            <strong className="text-dark">{form.subject_content || '-'}</strong>
          </div>
          <div className="col-md-6">
            <span className="text-muted">ชื่อแผนการสอน:</span>{' '}
            <strong className="text-primary">{form.subject_name_plan || '-'}</strong>
          </div>
          <div className="col-md-6">
            <span className="text-muted">กำหนดการสอน:</span>{' '}
            <strong className="text-dark">
              {form.teach_date || '-'} ({form.teach_timestart || '--:--'} - {form.teach_timeend || '--:--'} น. •{' '}
              {form.teach_minute || 0} นาที)
            </strong>
          </div>
          <div className="col-md-6">
            <span className="text-muted">รูปแบบการจัดการเรียนรู้:</span>{' '}
            <strong className="text-dark">{form.learning_model || '-'}</strong>
          </div>
          <div className="col-md-12 pt-2 border-top d-flex flex-wrap" style={{ gap: '8px' }}>
            <span className="badge badge-light border px-2 py-1">
              สมรรถนะสำคัญ: <strong>{form.competency.length}</strong> รายการ
            </span>
            <span className="badge badge-light border px-2 py-1">
              ทักษะศตวรรษที่ 21: <strong>{form.ability21.length}</strong> รายการ
            </span>
            <span className="badge badge-light border px-2 py-1">
              คุณลักษณะฯ: <strong>{form.desirable.length}</strong> รายการ
            </span>
            {needsIndicators && (
              <>
                <span className="badge badge-light border px-2 py-1">
                  ตัวชี้วัดระหว่างทาง: <strong>{form.indicators_mid.length}</strong> ข้อ
                </span>
                <span className="badge badge-light border px-2 py-1">
                  ตัวชี้วัดปลายทาง: <strong>{form.indicators_final.length}</strong> ข้อ
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>

    {/* File Upload Card */}
    <div className="sendplan-section-card">
      <div className="sendplan-section-header">
        <h4 className="sendplan-section-title">
          <span className="sendplan-section-icon">
            <i className="fa-solid fa-file-pdf text-danger"></i>
          </span>
          แนบไฟล์เอกสารแผนการจัดการเรียนรู้ฉบับเต็ม (.PDF){' '}
          {!existingPlanFile && <span className="text-danger ml-1">*</span>}
        </h4>
        <span className="badge badge-light border text-muted">ขนาดไฟล์สูงสุดไม่เกิน {maxPdfMb} MB</span>
      </div>

      <div className="sendplan-section-body">
        {planid && existingPlanFile && (
          <div
            className="alert alert-light border d-flex justify-content-between align-items-center flex-wrap mb-3"
            style={{ borderRadius: '10px', gap: '10px' }}
          >
            <div>
              <i className="fa-solid fa-file-circle-check text-success mr-2"></i>
              <strong>มีไฟล์แผนการสอนเดิมในระบบแล้ว</strong>
              <span className="text-muted small d-block">
                หากไม่ต้องการเปลี่ยนไฟล์ สามารถกดบันทึกการแก้ไขได้ทันที หรือเลือกไฟล์ใหม่ด้านล่างเพื่อทับไฟล์เดิม
              </span>
            </div>
            <a
              href={existingPlanFile}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm btn-outline-primary font-weight-bold"
            >
              <i className="fa-regular fa-file-pdf mr-1 text-danger"></i> เปิดดูไฟล์ PDF เดิม
            </a>
          </div>
        )}

        <div
          className={`sendplan-upload-zone ${file ? 'has-file' : ''} ${
            isStep6Validated && !file && !existingPlanFile ? 'sendplan-invalid-field' : ''
          }`}
        >
          <div className="mb-2">
            <i
              className={`fa-solid ${file ? 'fa-file-circle-check text-success' : 'fa-cloud-arrow-up text-primary'}`}
              style={{ fontSize: '2.2rem' }}
            ></i>
          </div>
          <h6 className="font-weight-bold text-dark mb-1">
            {file ? `พร้อมอัปโหลด: ${file.name}` : 'เลือกไฟล์แผนการจัดการเรียนรู้ (.pdf)'}
          </h6>
          <p className="text-muted small mb-3">
            {file
              ? `ขนาดไฟล์ ${(file.size / (1024 * 1024)).toFixed(2)} MB • นามสกุล PDF ถูกต้อง`
              : `รองรับเฉพาะไฟล์ .pdf ขนาดไม่เกิน ${maxPdfMb} MB`}
          </p>

          <div className="d-flex justify-content-center align-items-center flex-wrap" style={{ gap: '8px' }}>
            <label htmlFor="plan_file" className="btn btn-primary btn-sm font-weight-bold px-3 m-0" style={{ cursor: 'pointer' }}>
              <i className="fa-solid fa-folder-open mr-1"></i> {file ? 'เปลี่ยนไฟล์ PDF' : 'เลือกไฟล์ PDF จากเครื่อง'}
            </label>
            {file && !saving && (
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => {
                  setFile(null);
                  const inputEl = document.getElementById('plan_file');
                  if (inputEl) inputEl.value = '';
                }}
              >
                <i className="fa-solid fa-xmark mr-1"></i> ยกเลิกไฟล์ที่เลือก
              </button>
            )}
          </div>

          <input
            type="file"
            name="plan_file"
            id="plan_file"
            className="d-none"
            accept="application/pdf,.pdf"
            onChange={handleFileChange}
            disabled={saving}
          />
        </div>

        {fileError && (
          <div className="alert alert-danger py-2 px-3 mt-3 mb-0 small" style={{ borderRadius: '10px' }}>
            <i className="fa-solid fa-triangle-exclamation mr-1"></i> {fileError}
          </div>
        )}

        {/* Smooth Visual Upload Progress Stepper while saving */}
        {saving && (
          <div className="sendplan-upload-progress">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <strong className="text-primary small">
                <span className="spinner-border spinner-border-sm mr-2" role="status" aria-hidden="true"></span>
                {uploadStage === 1 && 'ขั้นตอน 1/3: กำลังตรวจสอบและเตรียมไฟล์ PDF...'}
                {uploadStage === 2 && 'ขั้นตอน 2/3: กำลังอัปโหลดไฟล์ PDF ขึ้นระบบจัดเก็บเอกสารออนไลน์...'}
                {uploadStage === 3 && 'ขั้นตอน 3/3: กำลังบันทึกข้อมูลแผนการสอนลงฐานข้อมูล...'}
              </strong>
              <span className="badge badge-primary">{uploadPercent}%</span>
            </div>
            <div className="progress" style={{ height: '8px', borderRadius: '999px' }}>
              <div
                className="progress-bar progress-bar-striped progress-bar-animated bg-primary"
                role="progressbar"
                style={{ width: `${uploadPercent}%` }}
                aria-valuenow={uploadPercent}
                aria-valuemin="0"
                aria-valuemax="100"
              />
            </div>
            <div className="d-flex justify-content-between text-muted mt-2" style={{ fontSize: '0.75rem' }}>
              <span className={uploadStage >= 1 ? 'text-primary font-weight-bold' : ''}>
                1. เตรียมเอกสาร
              </span>
              <span className={uploadStage >= 2 ? 'text-primary font-weight-bold' : ''}>
                2. อัปโหลดไฟล์ PDF
              </span>
              <span className={uploadStage >= 3 ? 'text-success font-weight-bold' : ''}>
                3. บันทึกแผนสำเร็จ
              </span>
            </div>
          </div>
        )}
      </div>
    </div>

    {navActions}
  </div>
);

export default Step6ReviewUpload;
