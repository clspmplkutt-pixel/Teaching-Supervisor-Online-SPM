import React from 'react';

const Step5Measurement = ({
  form,
  handleChange,
  handleApplyMeasurementPreset,
  navActions,
}) => (
  <div>
    <div className="sendplan-section-card">
      <div className="sendplan-section-header">
        <h4 className="sendplan-section-title">
          <span className="sendplan-section-icon">
            <i className="fa-solid fa-clipboard-check"></i>
          </span>
          การวัดและประเมินผลการเรียนรู้ (ครบทั้ง 4 มิติ)
        </h4>
        <button
          type="button"
          className="btn btn-sm btn-outline-primary font-weight-semibold"
          onClick={handleApplyMeasurementPreset}
        >
          <i className="fa-solid fa-wand-magic-sparkles mr-1"></i> แทรกตัวอย่างเกณฑ์การวัดผล
        </button>
      </div>
      <div className="sendplan-section-body">
        <div className="row">
          <div className="col-lg-6 mb-3">
            <label htmlFor="Measurement_how" className="font-weight-semibold">
              1. วิธีการวัดและประเมินผล
            </label>
            <textarea
              className="form-control"
              name="Measurement_how"
              id="Measurement_how"
              rows="4"
              placeholder="เช่น การตรวจชิ้นงาน/ใบงาน, การสังเกตพฤติกรรมการทำงานกลุ่ม..."
              value={form.Measurement_how}
              onChange={handleChange}
            />
          </div>
          <div className="col-lg-6 mb-3">
            <label htmlFor="Measurement_tools" className="font-weight-semibold">
              2. เครื่องมือวัดและประเมินผล
            </label>
            <textarea
              className="form-control"
              name="Measurement_tools"
              id="Measurement_tools"
              rows="4"
              placeholder="เช่น แบบประเมินรูบริกส์ชิ้นงาน, แบบสังเกตพฤติกรรม..."
              value={form.Measurement_tools}
              onChange={handleChange}
            />
          </div>
          <div className="col-lg-6 mb-3 mb-lg-0">
            <label htmlFor="Measurement_scoring" className="font-weight-semibold">
              3. เกณฑ์การให้คะแนน (Scoring Rubric)
            </label>
            <textarea
              className="form-control"
              name="Measurement_scoring"
              id="Measurement_scoring"
              rows="4"
              placeholder="เช่น ระดับคุณภาพ 4 ระดับ (ดีมาก, ดี, พอใช้, ปรับปรุง)..."
              value={form.Measurement_scoring}
              onChange={handleChange}
            />
          </div>
          <div className="col-lg-6">
            <label htmlFor="Measurement_outcomes" className="font-weight-semibold">
              4. เกณฑ์การตัดสินผลการเรียนรู้
            </label>
            <textarea
              className="form-control"
              name="Measurement_outcomes"
              id="Measurement_outcomes"
              rows="4"
              placeholder="เช่น ผู้เรียนได้คะแนนร้อยละ 70 ขึ้นไป หรือระดับพอใช้ขึ้นไปถือว่าผ่านเกณฑ์..."
              value={form.Measurement_outcomes}
              onChange={handleChange}
            />
          </div>
        </div>
      </div>
    </div>

    {navActions}
  </div>
);

export default Step5Measurement;
