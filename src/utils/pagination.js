/**
 * Builds a compact, duplicate-free list of page numbers and ellipsis tokens.
 *
 * Example: getPaginationItems(10, 25, 3)
 *   -> [1, 'ellipsis-start', 7, 8, 9, 10, 11, 12, 13, 'ellipsis-end', 25]
 *
 * @param {number} currentPage
 * @param {number} totalPages
 * @param {number} [siblings=3] Number of pages to show before and after currentPage.
 * @returns {Array<number | 'ellipsis-start' | 'ellipsis-end'>}
 */
export function getPaginationItems(currentPage, totalPages, siblings = 3) {
  const safeTotal = Math.max(0, Math.floor(Number(totalPages) || 0));
  if (safeTotal === 0) return [];
  if (safeTotal === 1) return [1];

  const safeCurrent = Math.min(Math.max(1, Math.floor(Number(currentPage) || 1)), safeTotal);
  const safeSiblings = Math.max(0, Math.floor(Number(siblings) || 0));

  const items = [1];
  const windowStart = Math.max(2, safeCurrent - safeSiblings);
  const windowEnd = Math.min(safeTotal - 1, safeCurrent + safeSiblings);

  if (windowStart > 2) {
    if (windowStart === 3) {
      items.push(2);
    } else {
      items.push('ellipsis-start');
    }
  }

  for (let p = windowStart; p <= windowEnd; p += 1) {
    items.push(p);
  }

  if (windowEnd < safeTotal - 1) {
    if (windowEnd === safeTotal - 2) {
      items.push(safeTotal - 1);
    } else {
      items.push('ellipsis-end');
    }
  }

  items.push(safeTotal);
  return items;
}
