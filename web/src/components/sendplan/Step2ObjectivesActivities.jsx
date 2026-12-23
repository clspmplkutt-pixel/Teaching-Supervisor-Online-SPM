import React from 'react';

const Step2ObjectivesActivities = ({
  form,
  handleChange,
  handleApplyKPAPreset,
  handleApplyActivitiesPreset,
  navActions,
}) => (
  <div>
    <div className="sendplan-section-card">
      <div className="sendplan-section-header">
        <h4 className="sendplan-section-title">
          <span className="sendplan-section-icon">
            <i className="fa-solid fa-bullseye"></i>
          </span>
          จุดประสงค์การเรียนรู้ (K - P - A)
        </h4>
        <button
          type="button"
          className="btn btn-sm btn-outline-primary font-weight-semibold"
          onClick={handleApplyKPAPreset}
        >
          <i className="fa-solid fa-wand-magic-sparkles mr-1"></i> แทรกโครงสร้าง K-P-A ตัวอย่าง
        </button>
      </div>
      <div className="sendplan-section-body">
        <div className="mb-3">
          <label htmlFor="objectives_knowledge" className="font-weight-semibold text-dark">
            1. ด้านความรู้ (Knowledge - K)
          </label>
          <textarea
            className="form-control"
            name="objectives_knowledge"
            id="objectives_knowledge"
            rows="3"
            placeholder="ระบุองค์ความรู้หรือมโนทัศน์สำคัญที่ผู้เรียนจะได้รับ..."
            value={form.objectives_knowledge}
            onChange={handleChange}
          />
        </div>
        <div className="mb-3">
          <label htmlFor="objectives_process" className="font-weight-semibold text-dark">
            2. ด้านทักษะและกระบวนการ (Process - P)
          </label>
          <textarea
            className="form-control"
            name="objectives_process"
            id="objectives_process"
            rows="3"
            placeholder="ระบุทักษะการคิด การแก้ปัญหา หรือการลงมือปฏิบัติ..."
            value={form.objectives_process}
            onChange={handleChange}
          />
        </div>
        <div>
          <label htmlFor="objectives_attribute" className="font-weight-semibold text-dark">
            3. ด้านคุณลักษณะอันพึงประสงค์ / เจตคติ (Attribute - A)
          </label>
          <textarea
            className="form-control"
            name="objectives_attribute"
            id="objectives_attribute"
            rows="3"
            placeholder="ระบุคุณลักษณะหรือเจตคติที่ดีต่อการเรียนรู้..."
            value={form.objectives_attribute}
            onChange={handleChange}
          />
        </div>
      </div>
    </div>

    <div className="sendplan-section-card">
      <div className="sendplan-section-header">
        <h4 className="sendplan-section-title">
          <span className="sendplan-section-icon">
            <i className="fa-solid fa-person-chalkboard"></i>
          </span>
          มาตรฐาน สาระสำคัญ และขั้นตอนการจัดกิจกรรมการเรียนรู้
        </h4>
        <button
          type="button"
          className="btn btn-sm btn-outline-primary font-weight-semibold"
          onClick={handleApplyActivitiesPreset}
        >
          <i className="fa-solid fa-wand-magic-sparkles mr-1"></i> แทรกโครงสร้างกิจกรรม 3 ขั้น
        </button>
      </div>
      <div className="sendplan-section-body">
        <div className="row">
          <div className="col-lg-6 mb-3">
            <label htmlFor="learning_outcomes" className="font-weight-semibold">
              มาตรฐานการเรียนรู้ / ผลการเรียนรู้
            </label>
            <textarea
              className="form-control"
              name="learning_outcomes"
              id="learning_outcomes"
              rows="4"
              placeholder="ระบุมาตรฐานการเรียนรู้หรือผลการเรียนรู้ที่คาดหวัง..."
              value={form.learning_outcomes}
              onChange={handleChange}
            />
          </div>
          <div className="col-lg-6 mb-3">
            <label htmlFor="learning_content" className="font-weight-semibold">
              สาระการเรียนรู้ / สาระสำคัญ
            </label>
            <textarea
              className="form-control"
              name="learning_content"
              id="learning_content"
              rows="4"
              placeholder="ระบุสาระสำคัญหรือเนื้อหาหลักของบทเรียน..."
              value={form.learning_content}
              onChange={handleChange}
            />
          </div>
        </div>

        <div>
          <label htmlFor="learning_activities" className="font-weight-semibold">
            ขั้นตอนการจัดกิจกรรมการเรียนรู้และเวลาที่ใช้ (นาที)
          </label>
          <textarea
            className="form-control"
            name="learning_activities"
            id="learning_activities"
            rows="7"
            placeholder="เช่น ขั้นนำ (10 นาที), ขั้นจัดกิจกรรมการเรียนรู้เชิงรุก (30 นาที), ขั้นสรุปและสะท้อนคิด (10 นาที)..."
            value={form.learning_activities}
            onChange={handleChange}
          />
        </div>
      </div>
    </div>

    {navActions}
  </div>
);

export default Step2ObjectivesActivities;
