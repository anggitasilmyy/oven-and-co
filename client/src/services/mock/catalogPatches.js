// services/mock/catalogPatches.js
// CR-06 · FR-10 · FR-31 · AD-06 — pembaruan katalog mock pada perangkat yang sudah menyimpan katalog lama.
//
// Tabel katalog (products, custom_options) termasuk ADMIN_TABLES di mock/db.js: diisi dari seed sekali lalu tidak pernah
// ditimpa, sehingga perubahan seed tidak sampai ke perangkat lama. Patch di sini dijalankan satu kali per perangkat dan
// HANYA mengganti nilai yang masih sama persis dengan seed lama — perubahan Staf/Owner lewat AD-06 tetap dipertahankan.
// Tabel pesanan, desain custom cake, dan pembayaran tidak disentuh (harga transaksi adalah snapshot).

const PATCH_KEY = 'catalog_patch';

/** Naikkan dan tambahkan entri ke PATCHES bila ada pembaruan katalog berikutnya */
export const CATALOG_PATCH_VERSION = 1;

/** Satu perubahan: baris `table` dengan `idKey` = `id` diubah dari `from` ke `to` hanya bila semua field `from` cocok */
const PATCHES = [
  {
    version: 1, // CR-06 — harga Custom Celebration Cake 16 cm Rp 275.000 · 20 cm Rp 395.000 · 24 cm Rp 535.000
    changes: [
      { table: 'products', idKey: 'product_id', id: 6, from: { price: 450000 }, to: { price: 275000 } },
      { table: 'custom_options', idKey: 'option_id', id: 1, from: { name: 'Diameter 15 cm' }, to: { name: 'Diameter 16 cm' } },
      { table: 'custom_options', idKey: 'option_id', id: 2, from: { extra_price: 150000 }, to: { extra_price: 120000 } },
      { table: 'custom_options', idKey: 'option_id', id: 3, from: { extra_price: 300000 }, to: { extra_price: 260000 } },
    ],
  },
];

const matches = (row, from) => Object.entries(from).every(([key, value]) => row[key] === value);

/** Terapkan perubahan satu tabel; baris tanpa kecocokan dibiarkan apa adanya */
function patchRows(rows, changes) {
  return rows.map((row) => changes
    .filter((c) => String(row[c.idKey]) === String(c.id) && matches(row, c.from))
    .reduce((patched, c) => ({ ...patched, ...c.to }), row));
}

/**
 * Jalankan patch yang belum diterapkan di perangkat ini.
 * @param {{read: Function, write: Function}} storage — readMock / writeMock (mock/storage.js)
 * @returns {number} versi patch yang berlaku setelah dijalankan
 */
export function applyCatalogPatches({ read, write }) {
  const applied = Number(read(PATCH_KEY, 0)) || 0;
  if (applied >= CATALOG_PATCH_VERSION) return applied;
  const pending = PATCHES.filter((p) => p.version > applied).flatMap((p) => p.changes);
  [...new Set(pending.map((c) => c.table))].forEach((table) => {
    const rows = read(table, null);
    if (Array.isArray(rows)) write(table, patchRows(rows, pending.filter((c) => c.table === table)));
  });
  write(PATCH_KEY, CATALOG_PATCH_VERSION);
  return CATALOG_PATCH_VERSION;
}
