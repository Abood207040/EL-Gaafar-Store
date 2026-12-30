import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getPaginationItems } from '../src/utils/pagination.js';

function assertValidPagination(items, totalPages) {
  const nums = items.filter((item) => typeof item === 'number');
  // No duplicates
  assert.equal(new Set(nums).size, nums.length, `Duplicate pages in ${JSON.stringify(items)}`);
  // Strictly ascending and within [1, totalPages]
  for (let i = 0; i < nums.length; i += 1) {
    assert.ok(nums[i] >= 1 && nums[i] <= totalPages, `Out-of-range page ${nums[i]} for total ${totalPages}`);
    if (i > 0) {
      assert.ok(nums[i] > nums[i - 1], `Pages not strictly ascending in ${JSON.stringify(items)}`);
    }
  }
}

describe('Compact Dynamic Pagination (getPaginationItems)', () => {
  it('handles 0 and 1 total pages cleanly', () => {
    assert.deepEqual(getPaginationItems(1, 0, 3), []);
    assert.deepEqual(getPaginationItems(1, 1, 3), [1]);
  });

  it('shows all pages without ellipsis when total pages is small', () => {
    assert.deepEqual(getPaginationItems(1, 2, 3), [1, 2]);
    assert.deepEqual(getPaginationItems(2, 2, 3), [1, 2]);
    assert.deepEqual(getPaginationItems(1, 5, 3), [1, 2, 3, 4, 5]);
    assert.deepEqual(getPaginationItems(4, 7, 3), [1, 2, 3, 4, 5, 6, 7]);
    assert.deepEqual(getPaginationItems(5, 9, 3), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it('matches the middle-range example: 1 ... 7 8 9 [10] 11 12 13 ... 25', () => {
    const items = getPaginationItems(10, 25, 3);
    assert.deepEqual(items, [1, 'ellipsis-start', 7, 8, 9, 10, 11, 12, 13, 'ellipsis-end', 25]);
    assertValidPagination(items, 25);
  });

  it('handles pages near the beginning without invalid numbers or duplicates', () => {
    assert.deepEqual(getPaginationItems(1, 25, 3), [1, 2, 3, 4, 'ellipsis-end', 25]);
    assert.deepEqual(getPaginationItems(2, 25, 3), [1, 2, 3, 4, 5, 'ellipsis-end', 25]);
    assert.deepEqual(getPaginationItems(4, 25, 3), [1, 2, 3, 4, 5, 6, 7, 'ellipsis-end', 25]);
    // Avoids ellipsis for a single hidden page (page 2)
    assert.deepEqual(getPaginationItems(6, 25, 3), [1, 2, 3, 4, 5, 6, 7, 8, 9, 'ellipsis-end', 25]);
    assert.deepEqual(getPaginationItems(7, 25, 3), [1, 'ellipsis-start', 4, 5, 6, 7, 8, 9, 10, 'ellipsis-end', 25]);
  });

  it('handles pages near the end without invalid numbers or duplicates', () => {
    assert.deepEqual(getPaginationItems(25, 25, 3), [1, 'ellipsis-start', 22, 23, 24, 25]);
    assert.deepEqual(getPaginationItems(24, 25, 3), [1, 'ellipsis-start', 21, 22, 23, 24, 25]);
    assert.deepEqual(getPaginationItems(22, 25, 3), [1, 'ellipsis-start', 19, 20, 21, 22, 23, 24, 25]);
    // Avoids ellipsis for a single hidden page (page 24)
    assert.deepEqual(getPaginationItems(20, 25, 3), [1, 'ellipsis-start', 17, 18, 19, 20, 21, 22, 23, 24, 25]);
    assert.deepEqual(getPaginationItems(19, 25, 3), [1, 'ellipsis-start', 16, 17, 18, 19, 20, 21, 22, 'ellipsis-end', 25]);
  });

  it('clamps out-of-range currentPage values', () => {
    assert.deepEqual(getPaginationItems(0, 12, 3), [1, 2, 3, 4, 'ellipsis-end', 12]);
    assert.deepEqual(getPaginationItems(-5, 12, 3), [1, 2, 3, 4, 'ellipsis-end', 12]);
    assert.deepEqual(getPaginationItems(99, 12, 3), [1, 'ellipsis-start', 9, 10, 11, 12]);
  });

  it('maintains valid invariants across every page of a 25-page range', () => {
    for (let p = 1; p <= 25; p += 1) {
      const items = getPaginationItems(p, 25, 3);
      assertValidPagination(items, 25);
      assert.equal(items[0], 1);
      assert.equal(items[items.length - 1], 25);
      assert.ok(items.includes(p), `Missing current page ${p} in ${JSON.stringify(items)}`);
    }
  });
});
