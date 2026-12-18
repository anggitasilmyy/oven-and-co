// Uji FR-08 · FR-11 — input jumlah yang diketik pelanggan (parseQuantityInput, utils/rules/stock.js).
// Aturan: bilangan bulat positif, 1 ≤ jumlah ≤ batas (stok ready / batas per item); nilai tidak sah tidak disimpan.

import { test } from 'vitest';
import assert from 'node:assert/strict';
import { parseQuantityInput, QUANTITY_INPUT_ERROR as E } from '../../src/utils/businessRules.js';

const limits = { min: 1, max: 12 };

test('jumlah sah 1, 5, 10, 12 diterima apa adanya', () => {
  for (const [raw, value] of [['1', 1], ['5', 5], ['10', 10], ['12', 12], [' 3 ', 3], ['007', 7]]) {
    assert.deepEqual(parseQuantityInput(raw, limits), { ok: true, value });
  }
});

test('kosong ditolak', () => {
  assert.deepEqual(parseQuantityInput('', limits), { ok: false, error: E.EMPTY });
  assert.deepEqual(parseQuantityInput('   ', limits), { ok: false, error: E.EMPTY });
  assert.deepEqual(parseQuantityInput(null, limits), { ok: false, error: E.EMPTY });
});

test('negatif, desimal, eksponen, dan teks ditolak', () => {
  for (const raw of ['-1', '-0', '2.5', '2,5', '1e2', '+3', 'abc', '5a']) {
    assert.deepEqual(parseQuantityInput(raw, limits), { ok: false, error: E.NOT_INTEGER }, raw);
  }
});

test('nol ditolak (di bawah minimum)', () => {
  assert.deepEqual(parseQuantityInput('0', limits), { ok: false, error: E.BELOW_MIN });
  assert.deepEqual(parseQuantityInput('00', limits), { ok: false, error: E.BELOW_MIN });
});

test('melebihi stok/batas ditolak', () => {
  assert.deepEqual(parseQuantityInput('13', limits), { ok: false, error: E.ABOVE_MAX });
  assert.deepEqual(parseQuantityInput('99999999999999999999', limits), { ok: false, error: E.ABOVE_MAX });
});
