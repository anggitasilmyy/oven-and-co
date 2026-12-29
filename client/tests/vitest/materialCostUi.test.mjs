// Uji CR-05 UI (Vitest) · Step 6.11 CP4 · FR-50 · BR-39 · BR-40 · AC-50.1 – AC-50.4 — bagian "Kebutuhan & Estimasi Biaya Bahan
// Harian" (AD-08 tab Operasional): keterangan wajib = teks dokumen CR-05 §5.5 kata per kata; tabel bahan (harga, sumber PO,
// estimasi atau "Belum dapat dihitung"); tabel WO (sumber resep, tanpa komposisi) & peringatan produk tanpa komposisi; render
// awal bagian (judul, pemilih tanggal, keterangan, skeleton); tanggal efektif saat input kosong (todayKey server) & empty state
// K3-04. Render statis react-dom/server; data dari aturan murni CP3; useServiceQuery diganti vi.mock (status query terkendali).

import { test, vi } from 'vitest';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// Status query bagian dikendalikan test (null = sebelum data pertama termuat → skeleton)
const q = vi.hoisted(() => ({ state: { data: null, error: null, loading: true, reload: () => {} } }));
vi.mock('../../src/hooks/useServiceQuery.js', () => ({ default: () => q.state }));

const KC = await import('../../src/constants/report.js');
const CR = await import('../../src/utils/rules/materialCost.js');
const { default: MaterialCostTable } = await import('../../src/components/admin/MaterialCostTable.jsx');
const { default: MaterialCostWorkOrders } = await import('../../src/components/admin/MaterialCostWorkOrders.jsx');
const { default: MaterialCostSection } = await import('../../src/components/admin/MaterialCostSection.jsx');

const text = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const D = '2026-12-18';

// Dua WO (snapshot & resep saat ini), satu produk tanpa komposisi; bahan 1 berharga (PO dipesan), bahan 2 tanpa harga
const report = CR.buildMaterialCostReport({
  date: D, todayKey: D,
  workOrders: [
    { wo_id: '1', wo_number: 'WO-261218-001', product_id: '1', product_name: 'Roti Tawar', status: 'diproses', production_date: D, qty_planned: 10, recipe_snapshot_at: '2026-12-18T01:00:00.000Z' },
    { wo_id: '2', wo_number: 'WO-261218-002', product_id: '2', product_name: 'Cinnamon Roll', status: 'draft', production_date: D, qty_planned: 15, recipe_snapshot_at: null },
    { wo_id: '3', wo_number: 'WO-261218-003', product_id: '3', product_name: 'Kue Tanpa Resep', status: 'draft', production_date: D, qty_planned: 4, recipe_snapshot_at: null },
  ],
  snapshotRecipes: [{ wo_id: '1', material_id: '1', qty_per_unit: '0.100' }],
  productRecipes: [{ product_id: '2', material_id: '1', qty_per_unit: '0.070' }, { product_id: '2', material_id: '2', qty_per_unit: '1.200' }],
  materials: [{ material_id: '1', name: 'Tepung Terigu', unit: 'kg' }, { material_id: '2', name: 'Ragi', unit: 'gram' }],
  priceCandidates: [{ material_id: '1', po_id: '7', po_number: 'PO-261210-001', status: 'dipesan', ordered_at: '2026-12-10T03:00:00.000Z', unit_price: '12500.00' }],
});

test('keterangan wajib = teks dokumen CR-05 §5.5 kata per kata', () => {
  const doc = fs.readFileSync(new URL('../../../docs/change-requests/CR-05_Laporan_Owner_Biaya_Bahan.md', import.meta.url), 'utf8');
  const quoted = doc.match(/Keterangan wajib: \*"(Estimasi kebutuhan dan biaya bahan[\s\S]*?)"\*/)[1].replace(/\s+/g, ' ');
  assert.equal(KC.MATERIAL_COST_NOTE, quoted);
  assert.equal(KC.MATERIAL_COST_INCOMPLETE_TEXT, 'Belum lengkap — ada bahan yang belum dapat dihitung');
  assert.equal(KC.MATERIAL_COST_STATUS_LABEL.belum_dapat_dihitung, 'Belum dapat dihitung');
  assert.equal(KC.MATERIAL_COST_RECIPE_SOURCE_LABEL.current, 'Resep saat ini');
});

test('data uji memuat kasus berharga, tanpa harga, dan tanpa komposisi', () => {
  assert.equal(report.complete, false);
  assert.deepEqual(report.materialsWithoutPrice.map((m) => m.name), ['Ragi']);
  assert.deepEqual(report.productsWithoutRecipe.map((p) => p.product_name), ['Kue Tanpa Resep']);
});

test('tabel bahan: harga, sumber PO, estimasi; tanpa harga → "Belum dapat dihitung" tanpa angka pengganti', () => {
  const out = text(renderToStaticMarkup(h(MaterialCostTable, { rows: report.materials })));
  for (const head of ['Bahan', 'Kebutuhan', 'Harga satuan', 'Sumber harga', 'Estimasi biaya']) assert.ok(out.includes(head), head);
  // Tepung: 10 × 0,1 + 15 × 0,07 = 2,05 kg × Rp 12.500 = Rp 25.625
  assert.match(out, /Tepung Terigu 2,05 kg Rp\s?12\.500,00 \/ kg PO-261210-001 dipesan .+? Rp\s?25\.625,00/);
  // Ragi: 15 × 1,2 = 18 gram, tanpa harga
  assert.match(out, /Ragi 18 gram – – Belum dapat dihitung/);
});

test('tabel WO: status, rencana, sumber resep; peringatan produk tanpa komposisi', () => {
  const out = text(renderToStaticMarkup(h(MaterialCostWorkOrders, { workOrders: report.workOrders, productsWithoutRecipe: report.productsWithoutRecipe })));
  assert.match(out, /WO-261218-001 Roti Tawar Diproses 10 pcs Snapshot saat dimulai/);
  assert.match(out, /WO-261218-002 Cinnamon Roll Draft 15 pcs Resep saat ini/);
  assert.match(out, /WO-261218-003 Kue Tanpa Resep Draft 4 pcs Resep saat ini Tanpa komposisi/);
  assert.match(out, /1 produk belum punya komposisi dan tidak dihitung Kue Tanpa Resep — WO-261218-003/);
});

test('render awal bagian: judul, pemilih tanggal sendiri, keterangan wajib, skeleton (tanpa memanggil service saat render)', () => {
  const html = renderToStaticMarkup(h(MaterialCostSection));
  const out = text(html);
  assert.ok(out.includes(KC.MATERIAL_COST_TITLE));
  assert.ok(out.includes('Tanggal produksi'));
  assert.match(html, /<input[^>]*type="date"[^>]*id="material-cost-date"|<input[^>]*id="material-cost-date"[^>]*type="date"/);
  assert.ok(out.includes(KC.MATERIAL_COST_NOTE));
  assert.match(html, /aria-label="Memuat estimasi biaya bahan"/);
});

test('input tanggal kosong: tanggal efektif dari todayKey server ditampilkan jelas', () => {
  q.state = { data: report, error: null, loading: false, reload: () => {} };
  const html = renderToStaticMarkup(h(MaterialCostSection));
  const out = text(html);
  assert.match(html, /value="2026-12-18"/, 'input menampilkan date respons');
  assert.match(html, /max="2027-01-16"/, 'maks. todayKey + 29 (K3-01)');
  assert.doesNotMatch(html, /min="/, 'tanpa batas bawah (K3-01)');
  assert.ok(out.includes('Ditampilkan: Jumat, 18 Desember 2026 (hari ini, WIB) · paling lambat Sabtu, 16 Januari 2027'), out);
  assert.ok(out.includes('Total estimasi biaya bahan · Jumat, 18 Desember 2026'));
  assert.ok(out.includes(KC.MATERIAL_COST_INCOMPLETE_TEXT));
  assert.ok(!out.includes('Kembali ke hari ini'), 'tombol hanya saat tanggal dipilih');
});

test('tanggal selain hari ini tanpa label "hari ini"; tanpa WO → empty state rumusan K3-04', () => {
  const empty = CR.buildMaterialCostReport({ date: '2026-12-20', todayKey: D });
  assert.deepEqual(empty, { date: '2026-12-20', todayKey: D, workOrders: [], materials: [], total_cost: 0, complete: true, materialsWithoutPrice: [], productsWithoutRecipe: [] });
  q.state = { data: empty, error: null, loading: false, reload: () => {} };
  const out = text(renderToStaticMarkup(h(MaterialCostSection)));
  assert.equal(KC.MATERIAL_COST_NO_WORK_ORDER_TEXT, 'Tidak ada Work Order pada tanggal tersebut.');
  assert.ok(out.includes('Ditampilkan: Minggu, 20 Desember 2026 · paling lambat'), out);
  assert.ok(!out.includes('(hari ini, WIB)'));
  assert.ok(out.includes('Tidak ada Work Order pada tanggal tersebut.'));
  assert.ok(!out.includes('Total estimasi biaya bahan'), 'tanpa total saat tidak ada WO');
  assert.ok(out.includes(KC.MATERIAL_COST_NOTE), 'keterangan wajib tetap tampil');
});
