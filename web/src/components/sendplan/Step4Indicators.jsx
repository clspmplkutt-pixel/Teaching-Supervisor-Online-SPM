import React from 'react';
import EmptyState from '../EmptyState';

const Step4Indicators = ({
  needsIndicators,
  teachSubjectId,
  gradeLevelId,
  setCurrentStep,
  form,
  options,
  indicators,
  filteredMidIndicators,
  filteredFinalIndicators,
  midSearch,
  setMidSearch,
  finalSearch,
  setFinalSearch,
  toggleArrayField,
  handleSelectVisibleIndicators,
  handleClearIndicators,
  navActions,
}) => (
  <div>
    {!needsIndicators ? (
      <div className="sendplan-section-card">
        <div className="sendplan-section-header">
          <h4 className="sendplan-section-title">
            <span className="sendplan-section-icon">
              <i className="fa-solid fa-circle-info"></i>
            </span>
            หมายเหตุสำหรับประเภทรายวิชาที่เลือก
          </h4>
        </div>
        <div className="sendplan-section-body">
          <div className="alert alert-info mb-0" style={{ borderRadius: '10px' }}>
            <i className="fa-solid fa-circle-info mr-2"></i>
            รายวิชาประเภท{' '}
            <strong>
              {options.subjectTypes.find((t) => t.subjecttype_id === form.subject_type)?.subjecttype_name ||
                form.subject_type}
            </strong>{' '}
            ไม่จำเป็นต้องเลือกตัวชี้วัดระหว่างทางและตัวชี้วัดปลายทาง (สามารถใช้ผลการเรียนรู้ที่ระบุไว้ในขั้นตอนที่ 2 และกด &ldquo;ถัดไป&rdquo; ได้เลย)
          </div>
        </div>
      </div>
    ) : !teachSubjectId || !gradeLevelId ? (
      <EmptyState
        title="ยังไม่ได้เลือกกลุ่มสาระหรือระดับชั้น"
        message="กรุณาย้อนกลับไปขั้นตอนที่ 1 เพื่อเลือกกลุ่มสาระการเรียนรู้และระดับชั้นก่อนเลือกตัวชี้วัด"
        type="warning"
        actionLabel="ไปขั้นตอนที่ 1"
        onAction={() => setCurrentStep(1)}
      />
    ) : (
      <>
        {/* ตัวชี้วัดระหว่างทาง */}
        <div className="sendplan-section-card">
          <div className="sendplan-section-header">
            <div className="d-flex align-items-center flex-wrap" style={{ gap: '8px' }}>
              <h4 className="sendplan-section-title">
                <span className="sendplan-section-icon">
                  <i className="fa-solid fa-flag"></i>
                </span>
                ตัวชี้วัดระหว่างทาง (Formative Indicators)
              </h4>
              <span className="badge badge-success px-2 py-1">
                เลือกแล้ว {form.indicators_mid.length} / {indicators.mid.length} รายการ
              </span>
            </div>

            <div className="d-flex flex-wrap align-items-center" style={{ gap: '6px' }}>
              <button
                type="button"
                className="btn btn-xs btn-outline-primary font-weight-semibold px-2 py-1"
                disabled={filteredMidIndicators.length === 0}
                onClick={() => handleSelectVisibleIndicators('indicators_mid', filteredMidIndicators)}
              >
                <i className="fa-solid fa-check-double mr-1"></i> เลือกทั้งหมดที่แสดง ({filteredMidIndicators.length})
              </button>
              <button
                type="button"
                className="btn btn-xs btn-outline-secondary font-weight-semibold px-2 py-1"
                disabled={form.indicators_mid.length === 0}
                onClick={() => handleClearIndicators('indicators_mid')}
              >
                <i className="fa-solid fa-rotate-left mr-1"></i> ล้างการเลือก
              </button>
            </div>
          </div>

          <div className="sendplan-section-body">
            <div className="input-group input-group-sm mb-3">
              <div className="input-group-prepend">
                <span className="input-group-text bg-white">
                  <i className="fa-solid fa-magnifying-glass text-muted"></i>
                </span>
              </div>
              <input
                type="text"
                className="form-control"
                aria-label="ค้นหารหัสตัวชี้วัด หรือคำสำคัญในตัวชี้วัดระหว่างทาง"
                placeholder="ค้นหารหัสตัวชี้วัด หรือคำสำคัญในตัวชี้วัดระหว่างทาง..."
                value={midSearch}
                onChange={(e) => setMidSearch(e.target.value)}
              />
              {midSearch && (
                <div className="input-group-append">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setMidSearch('')}>
                    <i className="fa-solid fa-xmark"></i>
                  </button>
                </div>
              )}
            </div>

            {indicators.mid.length === 0 ? (
              <div className="text-muted small py-3 text-center">
                ไม่พบข้อมูลตัวชี้วัดระหว่างทางสำหรับกลุ่มสาระและระดับชั้นนี้
              </div>
            ) : filteredMidIndicators.length === 0 ? (
              <div className="text-muted small py-3 text-center">
                ไม่พบตัวชี้วัดระหว่างทางที่ตรงกับคำค้นหา &ldquo;{midSearch}&rdquo;
              </div>
            ) : (
              <div className="indicator-scroll-box">
                <div className="row">
                  {filteredMidIndicators.map((ind, idx) => {
                    const checked = form.indicators_mid.includes(ind.indicators_name);
                    return (
                      <div className="col-lg-6 mb-2" key={`mid-${ind.indicators_name}-${idx}`}>
                        <label className={`indicator-item-card ${checked ? 'checked' : ''}`}>
                          <input
                            type="checkbox"
                            className="mt-1"
                            checked={checked}
                            onChange={() => toggleArrayField('indicators_mid', ind.indicators_name)}
                          />
                          <span className="small" style={{ lineHeight: 1.5 }}>
                            <strong className="text-dark">{ind.indicators_name}</strong>
                            {ind.indicator_group ? (
                              <span className="badge badge-light border ml-1">{ind.indicator_group}</span>
                            ) : null}
                            <span className="d-block text-secondary mt-1">{ind.indicators_details}</span>
                          </span>
                        </label>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ตัวชี้วัดปลายทาง */}
        <div className="sendplan-section-card">
          <div className="sendplan-section-header">
            <div className="d-flex align-items-center flex-wrap" style={{ gap: '8px' }}>
              <h4 className="sendplan-section-title">
                <span className="sendplan-section-icon">
                  <i className="fa-solid fa-flag-checkered"></i>
                </span>
                ตัวชี้วัดปลายทาง (Summative Indicators)
              </h4>
              <span className="badge badge-success px-2 py-1">
                เลือกแล้ว {form.indicators_final.length} / {indicators.final.length} รายการ
              </span>
            </div>

            <div className="d-flex flex-wrap align-items-center" style={{ gap: '6px' }}>
              <button
                type="button"
                className="btn btn-xs btn-outline-primary font-weight-semibold px-2 py-1"
                disabled={filteredFinalIndicators.length === 0}
                onClick={() => handleSelectVisibleIndicators('indicators_final', filteredFinalIndicators)}
              >
                <i className="fa-solid fa-check-double mr-1"></i> เลือกทั้งหมดที่แสดง ({filteredFinalIndicators.length})
              </button>
              <button
                type="button"
                className="btn btn-xs btn-outline-secondary font-weight-semibold px-2 py-1"
                disabled={form.indicators_final.length === 0}
                onClick={() => handleClearIndicators('indicators_final')}
              >
                <i className="fa-solid fa-rotate-left mr-1"></i> ล้างการเลือก
              </button>
            </div>
          </div>

          <div className="sendplan-section-body">
            <div className="input-group input-group-sm mb-3">
              <div className="input-group-prepend">
                <span className="input-group-text bg-white">
                  <i className="fa-solid fa-magnifying-glass text-muted"></i>
                </span>
              </div>
              <input
                type="text"
                className="form-control"
                aria-label="ค้นหารหัสตัวชี้วัด หรือคำสำคัญในตัวชี้วัดปลายทาง"
                placeholder="ค้นหารหัสตัวชี้วัด หรือคำสำคัญในตัวชี้วัดปลายทาง..."
                value={finalSearch}
                onChange={(e) => setFinalSearch(e.target.value)}
              />
              {finalSearch && (
                <div className="input-group-append">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setFinalSearch('')}>
                    <i className="fa-solid fa-xmark"></i>
                  </button>
                </div>
              )}
            </div>

            {indicators.final.length === 0 ? (
              <div className="text-muted small py-3 text-center">
                ไม่พบข้อมูลตัวชี้วัดปลายทางสำหรับกลุ่มสาระและระดับชั้นนี้
              </div>
            ) : filteredFinalIndicators.length === 0 ? (
              <div className="text-muted small py-3 text-center">
                ไม่พบตัวชี้วัดปลายทางที่ตรงกับคำค้นหา &ldquo;{finalSearch}&rdquo;
              </div>
            ) : (
              <div className="indicator-scroll-box">
                <div className="row">
                  {filteredFinalIndicators.map((ind, idx) => {
                    const checked = form.indicators_final.includes(ind.indicators_name);
                    return (
                      <div className="col-lg-6 mb-2" key={`final-${ind.indicators_name}-${idx}`}>
                        <label className={`indicator-item-card ${checked ? 'checked' : ''}`}>
                          <input
                            type="checkbox"
                            className="mt-1"
                            checked={checked}
                            onChange={() => toggleArrayField('indicators_final', ind.indicators_name)}
                          />
                          <span className="small" style={{ lineHeight: 1.5 }}>
                            <strong className="text-dark">{ind.indicators_name}</strong>
                            {ind.indicator_group ? (
                              <span className="badge badge-light border ml-1">{ind.indicator_group}</span>
                            ) : null}
                            <span className="d-block text-secondary mt-1">{ind.indicators_details}</span>
                          </span>
                        </label>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </>
    )}

    {navActions}
  </div>
);

export default Step4Indicators;
