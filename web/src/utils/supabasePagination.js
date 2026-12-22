/**
 * Safely fetches ALL rows from a Supabase query by paging in 1,000-row chunks.
 * Prevents silent PostgREST truncation at 1,000 rows on large tables like
 * tbl_sendplan_score (1,500+ rows) and tbl_Users (2,400+ rows).
 *
 * @param {() => import('@supabase/postgrest-js').PostgrestFilterBuilder} createQuery
 * @param {number} [pageSize=1000]
 * @returns {Promise<{ data: any[], error: any }>}
 */
export const fetchAllRows = async (createQuery, pageSize = 1000) => {
  const rows = [];
  let from = 0;

  while (true) {
    const { data, error } = await createQuery().range(from, from + pageSize - 1);
    if (error) {
      return { data: rows, error };
    }
    if (!data || data.length === 0) {
      break;
    }
    rows.push(...data);
    if (data.length < pageSize) {
      break;
    }
    from += pageSize;
  }

  return { data: rows, error: null };
};
