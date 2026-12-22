import React, { useRef } from 'react';
import { pageNumbers } from '../utils/pagination';

/**
 * Page controls for a list paged with usePagination. Renders nothing when
 * everything fits on one page.
 *   const pager = usePagination(filteredRows, { resetKey: search });
 *   pager.rows.map(...)   then   <Pager pager={pager} />
 */
const Pager = ({ pager, unit = 'รายการ', className = '' }) => {
  const ref = useRef(null);
  if (!pager || pager.totalPages <= 1) return null;

  const { page, totalPages, total, from, to, setPage } = pager;
  const go = (next) => {
    const target = Math.min(Math.max(1, next), totalPages);
    if (target === page) return;
    setPage(target);
    // Bring the top of the list back into view; the next page starts there
    const scope = ref.current?.closest('.card') || document.getElementById('main');
    if (scope && scope.getBoundingClientRect().top < 0) scope.scrollIntoView({ block: 'start' });
  };

  return (
    <nav ref={ref} className={`lmss-pager no-print ${className}`.trim()} aria-label="เลือกหน้าของรายการ">
      <p className="lmss-pager__summary" aria-live="polite">
        แสดง <strong>{from}</strong>–<strong>{to}</strong> จาก <strong>{total}</strong> {unit}
      </p>
      <ul className="lmss-pager__list">
        <li>
          <button type="button" className="lmss-pager__btn" onClick={() => go(page - 1)} disabled={page <= 1} aria-label="หน้าก่อนหน้า">
            <i className="fa-solid fa-chevron-left" aria-hidden="true"></i>
          </button>
        </li>
        {pageNumbers(page, totalPages).map((num) => (
          <li key={num}>
            <button
              type="button"
              className={`lmss-pager__btn ${num === page ? 'is-current' : ''}`}
              onClick={() => go(num)}
              aria-label={`หน้า ${num}`}
              aria-current={num === page ? 'page' : undefined}
            >
              {num}
            </button>
          </li>
        ))}
        <li>
          <button type="button" className="lmss-pager__btn" onClick={() => go(page + 1)} disabled={page >= totalPages} aria-label="หน้าถัดไป">
            <i className="fa-solid fa-chevron-right" aria-hidden="true"></i>
          </button>
        </li>
      </ul>
      <p className="lmss-pager__total">หน้า {page} จาก {totalPages}</p>
    </nav>
  );
};

export default Pager;
