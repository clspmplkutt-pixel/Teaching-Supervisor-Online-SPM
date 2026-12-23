import React from 'react';
import { formatThaiCountdown } from '../../utils/lessonPlanAi';

const AiPdfAutoFillCard = ({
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
}) => (
  <div className="sendplan-ai-card mb-3">
    <div className="sendplan-ai-header">
      <div className="d-flex align-items-center" style={{ gap: '10px' }}>
        <span className="sendplan-ai-icon">
          <i className="fa-solid fa-wand-magic-sparkles"></i>
        </span>
        <div>
          <div className="d-flex align-items-center flex-wrap" style={{ gap: '8px' }}>
            <h5 className="mb-0 font-weight-bold text-dark" style={{ fontSize: '0.98rem' }}>
              ให้ AI อ่านไฟล์แผนการสอน (PDF) กรอกข้อมูลอัตโนมัติ
            </h5>
            <span className="badge badge-pill" style={{ background: '#ede9fe', color: '#5b21b6', fontSize: '0.72rem' }}>
              Gemini AI (Free)
            </span>
          </div>
          <div className="small text-muted mt-1">
            เลือกไฟล์แผน PDF แล้วกดสกัดข้อมูล ระบบจะกรอกฟอร์มให้ครบทุกขั้นตอน (และเก็บไฟล์นี้ไว้ใช้ส่งในขั้นตอนที่ 6 ด้วย) จากนั้นตรวจสอบแก้ไขได้ทันที
          </div>
        </div>
      </div>
    </div>

    <div className="sendplan-ai-body">
      <div className="d-flex flex-wrap align-items-center" style={{ gap: '10px' }}>
        <label
          htmlFor="ai_plan_pdf_input"
          className={`btn btn-sm mb-0 font-weight-bold ${file ? 'btn-outline-success' : 'btn-outline-primary'}`}
          style={{ borderRadius: '9px', cursor: aiParsing ? 'not-allowed' : 'pointer' }}
        >
          <i className={`fa-solid ${file ? 'fa-file-pdf text-danger' : 'fa-folder-open'} mr-1`}></i>
          {file ? 'เปลี่ยนไฟล์ PDF' : 'เลือกไฟล์แผน (.PDF)'}
          <input
            id="ai_plan_pdf_input"
            type="file"
            accept="application/pdf,.pdf"
            onChange={handleFileChange}
            disabled={aiParsing}
            style={{ display: 'none' }}
          />
        </label>

        {file && (
          <div className="sendplan-ai-file-pill">
            <i className="fa-solid fa-file-pdf text-danger mr-1"></i>
            <span className="text-truncate" style={{ maxWidth: '240px' }} title={file.name}>
              {file.name}
            </span>
            <span className="text-muted ml-1">({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
            {!aiParsing && (
              <button
                type="button"
                className="btn btn-link btn-sm p-0 ml-2 text-muted"
                title="นำไฟล์ออก"
                onClick={() => {
                  setFile(null);
                  setFileError('');
                }}
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          className="btn btn-sm btn-primary font-weight-bold ml-auto"
          style={{
            borderRadius: '9px',
            background: aiCooldownSec > 0 ? '#94a3b8' : 'linear-gradient(135deg, #4f46e5, #7c3aed)',
            border: 'none',
            padding: '7px 16px',
          }}
          disabled={!file || aiParsing || aiCooldownSec > 0}
          onClick={handleAiExtractPlan}
        >
          {aiParsing ? (
            <>
              <i className="fa-solid fa-spinner fa-spin mr-1"></i> กำลังอ่านแผนการสอน...
            </>
          ) : aiCooldownSec > 0 ? (
            <>
              <i className="fa-regular fa-clock mr-1"></i> รอ {formatThaiCountdown(aiCooldownSec)}
            </>
          ) : (
            <>
              <i className="fa-solid fa-sparkles mr-1"></i> สกัดข้อมูลลงฟอร์ม
            </>
          )}
        </button>
      </div>

      {fileError && <span className="sendplan-error-text mt-2">{fileError}</span>}

      {/* Live Countdown Banner when Free Tier Rate-Limited */}
      {aiCooldownSec > 0 && aiCooldown && (
        <div className="sendplan-ai-alert sendplan-ai-alert-warning mt-3">
          <div className="d-flex align-items-start" style={{ gap: '10px' }}>
            <i className="fa-solid fa-hourglass-half text-warning mt-1" style={{ fontSize: '1.05rem' }}></i>
            <div className="flex-grow-1">
              <div className="font-weight-bold text-dark">
                {aiCooldown.type === 'daily'
                  ? `โควตาระบบ AI ฟรีวันนี้ครบจำนวนแล้ว${aiCooldown.resetTimeThai ? ` (รีเซ็ตเวลา ${aiCooldown.resetTimeThai})` : ''}`
                  : 'ระบบ AI มีผู้ใช้งานพร้อมกันจำนวนมาก กรุณารอสักครู่'}
              </div>
              <div className="small text-muted mt-1">
                สามารถกดใช้งาน AI ได้อีกครั้งใน:{' '}
                <strong className="text-dark">{formatThaiCountdown(aiCooldownSec)}</strong>
              </div>
              <div className="small text-success font-weight-bold mt-1">
                <i className="fa-solid fa-circle-check mr-1"></i>
                คุณครูสามารถเลื่อนลงมากรอกข้อมูลด้วยตนเองด้านล่างได้ตามปกติทันที (ไฟล์ PDF ที่เลือกไว้จะถูกเก็บไว้ส่งในขั้นตอนที่ 6 ให้ครับ)
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Summary Banner */}
      {aiStatus?.type === 'success' && (
        <div className="sendplan-ai-alert sendplan-ai-alert-success mt-3">
          <div className="d-flex justify-content-between align-items-start flex-wrap" style={{ gap: '8px' }}>
            <div>
              <div className="font-weight-bold text-success">
                <i className="fa-solid fa-circle-check mr-1"></i>
                สกัดข้อมูลลงฟอร์มให้แล้ว {aiStatus.filledLabels?.length || 0} ช่อง
                {aiStatus.matchedIndicatorsCount > 0 && (
                  <span className="ml-2 badge badge-success">
                    จับคู่ตัวชี้วัด {aiStatus.matchedIndicatorsCount} ข้อ
                  </span>
                )}
              </div>
              <div className="small text-muted mt-1">
                กรุณาตรวจสอบความถูกต้องตั้งแต่ขั้นตอนที่ 1 ถึง 6 ก่อนกดส่งแผนการสอน (ไฟล์ PDF ถูกแนบไว้สำหรับขั้นตอนที่ 6 เรียบร้อยแล้ว)
              </div>
            </div>
            <button
              type="button"
              className="btn btn-link btn-sm text-muted p-0"
              onClick={() => setAiStatus(null)}
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
          {aiStatus.missingLabels?.length > 0 && (
            <div className="small text-muted mt-2 pt-2 border-top">
              <strong>ช่องที่ยังไม่พบในแผน (กรุณาตรวจสอบ/กรอกเพิ่ม):</strong>{' '}
              {aiStatus.missingLabels.join(', ')}
            </div>
          )}
        </div>
      )}

      {/* Generic Error Banner */}
      {aiStatus?.type === 'error' && (
        <div className="sendplan-ai-alert sendplan-ai-alert-danger mt-3">
          <div className="d-flex justify-content-between align-items-start" style={{ gap: '8px' }}>
            <div className="small">
              <i className="fa-solid fa-triangle-exclamation text-danger mr-1"></i>
              <strong>แจ้งเตือน:</strong> {aiStatus.message}
            </div>
            <button
              type="button"
              className="btn btn-link btn-sm text-muted p-0"
              onClick={() => setAiStatus(null)}
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>
      )}
    </div>
  </div>
);

export default AiPdfAutoFillCard;
