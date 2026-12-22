export const DEFAULT_PAGE_SIZE = 25;

/** Slice a list into one page. The page number is clamped to what exists. */
export const paginate = (items, page = 1, pageSize = DEFAULT_PAGE_SIZE) => {
  const list = Array.isArray(items) ? items : [];
  const size = Math.max(1, Number(pageSize) || DEFAULT_PAGE_SIZE);
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / size));
  const current = Math.min(Math.max(1, Number(page) || 1), totalPages);
  const offset = (current - 1) * size;
  const rows = list.slice(offset, offset + size);
  return {
    rows,
    page: current,
    pageSize: size,
    total,
    totalPages,
    offset,
    from: total === 0 ? 0 : offset + 1,
    to: offset + rows.length,
  };
};

/** Page numbers to show around the current page, at most `max` of them. */
export const pageNumbers = (page, totalPages, max = 5) => {
  const count = Math.min(max, totalPages);
  let start = Math.max(1, page - Math.floor(count / 2));
  if (start + count - 1 > totalPages) start = totalPages - count + 1;
  return Array.from({ length: count }, (_, i) => start + i);
};

/** Map over the rows of the current page, passing each row's index in the whole list. */
export const mapPage = (pager, fn) => pager.rows.map((row, i) => fn(row, pager.offset + i));
