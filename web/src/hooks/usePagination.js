import { useCallback, useMemo, useState } from 'react';
import { paginate, DEFAULT_PAGE_SIZE } from '../utils/pagination';

/**
 * Client-side paging for a list that is already loaded and filtered.
 * `resetKey` is any value that changes when the filters change (search text,
 * selected tab, ...): the list then goes back to page 1. Editing one row does
 * not change it, so the user stays on the page they were working on.
 */
const usePagination = (items, { pageSize = DEFAULT_PAGE_SIZE, resetKey = '' } = {}) => {
  // The page is remembered together with the filters it belongs to, so a
  // change of filters reads as page 1 on the same render (no effect needed).
  const [state, setState] = useState({ page: 1, key: resetKey });
  const page = state.key === resetKey ? state.page : 1;

  const setPage = useCallback((next) => setState({ page: next, key: resetKey }), [resetKey]);
  const result = useMemo(() => paginate(items, page, pageSize), [items, page, pageSize]);

  return { ...result, setPage };
};

export default usePagination;
