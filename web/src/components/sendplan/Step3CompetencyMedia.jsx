import React from 'react';

const Step3CompetencyMedia = ({
  isStep3Validated,
  form,
  options,
  toggleArrayField,
  handleChange,
  handleApplyMediaPreset,
  navActions,
}) => (
  <div className={isStep3Validated ? 'step-validated' : ''}>
    <div className="sendplan-section-card">
      <div className="sendplan-section-header">
        <h4 className="sendplan-section-title">
          <span className="sendplan-section-icon">
            <i className="fa-solid fa-award"></i>
          </span>
          สมรรถนะสำคัญของผู้เรียน <span className="text-danger ml-1">*</span>
        </h4>
        <span className="badge badge-primary px-2 py-1">
          เลือกแล้ว {form.competency.length} รายการ
        </span>
      </div>
      <div className="sendplan-section-body">
        <div className="sendplan-chip-grid">
          {options.competency.map((row) => {
            const val = String(row.competency_id);
            const checked = form.competency.includes(val);
            return (
              <label key={val} className={`sendplan-chip-option ${checked ? 'selected' : ''}`}>
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={checked}
                  onChange={() => toggleArrayField('competency', val)}
                />
                <span>
                  <strong>{row.competency_id}.</strong> {row.competency_name}
                </span>
              </label>
            );
          })}
        </div>
        {isStep3Validated && form.competency.length === 0 && (
          <span className="sendplan-error-text mt-2">
            กรุณาเลือกสมรรถนะสำคัญของผู้เรียนอย่างน้อย 1 รายการ
          </span>
        )}
      </div>
    </div>

    <div className="sendplan-section-card">
      <div className="sendplan-section-header">
        <h4 className="sendplan-section-title">
          <span className="sendplan-section-icon">
            <i className="fa-solid fa-lightbulb"></i>
          </span>
          ทักษะในศตวรรษที่ 21 (3Rs 8Cs) และคุณลักษณะอันพึงประสงค์
        </h4>
      </div>
      <div className="sendplan-section-body">
        <div className="mb-4">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <label className="font-weight-semibold m-0">ทักษะในศตวรรษที่ 21 (3Rs 8Cs)</label>
            <span className="badge badge-light border">เลือกแล้ว {form.ability21.length} รายการ</span>
          </div>
          <div className="sendplan-chip-grid">
            {options.ability21.map((row) => {
              const val = String(row.ability21_id);
              const checked = form.ability21.includes(val);
              return (
                <label key={val} className={`sendplan-chip-option ${checked ? 'selected' : ''}`}>
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={checked}
                    onChange={() => toggleArrayField('ability21', val)}
                  />
                  <span>
                    <strong>{row.ability21_id}:</strong> {row.ability21_name_th}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="mb-4">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <label className="font-weight-semibold m-0">คุณลักษณะอันพึงประสงค์</label>
            <span className="badge badge-light border">เลือกแล้ว {form.desirable.length} รายการ</span>
          </div>
          <div className="sendplan-chip-grid">
            {options.desirable.map((row) => {
              const val = String(row.desirable_id);
              const checked = form.desirable.includes(val);
              return (
                <label key={val} className={`sendplan-chip-option ${checked ? 'selected' : ''}`}>
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={checked}
                    onChange={() => toggleArrayField('desirable', val)}
                  />
                  <span>
                    <strong>{row.desirable_id}.</strong> {row.desirable_name}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        <div>
          <div className="d-flex justify-content-between align-items-center mb-2">
            <label htmlFor="instructional_media" className="font-weight-semibold m-0">
              สื่อ นวัตกรรม และแหล่งการเรียนรู้
            </label>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary font-weight-semibold"
              onClick={handleApplyMediaPreset}
            >
              <i className="fa-solid fa-wand-magic-sparkles mr-1"></i> แทรกตัวอย่างสื่อ
            </button>
          </div>
          <textarea
            className="form-control"
            name="instructional_media"
            id="instructional_media"
            rows="3"
            placeholder="เช่น สื่อนำเสนอ Canva, ใบกิจกรรม, ชุดฝึกปฏิบัติ, แหล่งเรียนรู้ในชุมชน..."
            value={form.instructional_media}
            onChange={handleChange}
          />
        </div>
      </div>
    </div>

    {navActions}
  </div>
);

export default Step3CompetencyMedia;
