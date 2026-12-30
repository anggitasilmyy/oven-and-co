// Uji CR-06 · FR-10 · AD-06 — patch katalog mock (mock/catalogPatches.js): perangkat lama mendapat harga Custom
// Celebration Cake baru tanpa menimpa perubahan admin dan tanpa menyentuh pesanan/desain tersimpan.

import test from 'node:test';
import assert from 'node:assert/strict';

const { applyCatalogPatches, CATALOG_PATCH_VERSION } = await import('../../src/services/mock/catalogPatches.js');
const { PRODUCTS, CUSTOM_OPTIONS } = await import('../../src/services/mock/seed/catalog.js');

function memoryStorage(initial) {
  const data = structuredClone(initial);
  return { data, read: (k, fallback = null) => (k in data ? structuredClone(data[k]) : fallback), write: (k, v) => { data[k] = structuredClone(v); } };
}

const oldOptions = [
  { option_id: 1, option_group: 'ukuran', name: 'Diameter 15 cm', description: '6–8 porsi', extra_price: 0, is_active: true },
  { option_id: 2, option_group: 'ukuran', name: 'Diameter 20 cm', description: '10–14 porsi', extra_price: 150000, is_active: true },
  { option_id: 3, option_group: 'ukuran', name: 'Diameter 24 cm', description: '16–20 porsi', extra_price: 300000, is_active: true },
  { option_id: 5, option_group: 'bentuk', name: 'Kotak', description: null, extra_price: 25000, is_active: true },
];
const oldProducts = [{ product_id: 6, name: 'Custom Celebration Cake', price: 450000 }, { product_id: 1, name: 'Classic Butter Croissant', price: 28000 }];
const designs = [{ design_id: 900001, product_id: 6, price: 750000 }];
const orderItems = [{ order_item_id: 900001, product_id: 6, unit_price: 750000, design_id: 900001 }];

test('seed CR-06: harga dasar 275.000 dan opsi ukuran 16/20/24 cm = 275.000 / 395.000 / 535.000', () => {
  const base = PRODUCTS.find((p) => p.product_id === 6).price;
  const sizes = CUSTOM_OPTIONS.filter((o) => o.option_group === 'ukuran');
  assert.deepEqual(sizes.map((o) => [o.name, base + o.extra_price]),
    [['Diameter 16 cm', 275000], ['Diameter 20 cm', 395000], ['Diameter 24 cm', 535000]]);
});

test('perangkat lama: harga & ukuran diperbarui, opsi lain/produk lain/pesanan/desain tidak berubah', () => {
  const s = memoryStorage({ products: oldProducts, custom_options: oldOptions, custom_cake_designs: designs, order_items: orderItems });
  assert.equal(applyCatalogPatches(s), CATALOG_PATCH_VERSION);
  assert.deepEqual(s.data.products.map((p) => p.price), [275000, 28000]);
  assert.deepEqual(s.data.custom_options.map((o) => [o.name, o.extra_price]),
    [['Diameter 16 cm', 0], ['Diameter 20 cm', 120000], ['Diameter 24 cm', 260000], ['Kotak', 25000]]);
  assert.deepEqual(s.data.custom_cake_designs, designs);
  assert.deepEqual(s.data.order_items, orderItems);
});

test('nilai yang sudah diubah admin lewat AD-06 tidak ditimpa', () => {
  const edited = oldOptions.map((o) => (o.option_id === 2 ? { ...o, extra_price: 175000 } : o));
  const s = memoryStorage({ products: [{ product_id: 6, price: 500000 }], custom_options: edited });
  applyCatalogPatches(s);
  assert.equal(s.data.products[0].price, 500000);
  assert.equal(s.data.custom_options.find((o) => o.option_id === 2).extra_price, 175000);
  assert.equal(s.data.custom_options.find((o) => o.option_id === 3).extra_price, 260000);
});

test('patch hanya berjalan sekali; perangkat baru (seed CR-06) tidak berubah', () => {
  const s = memoryStorage({ products: oldProducts, custom_options: oldOptions });
  applyCatalogPatches(s);
  s.data.products[0].price = 450000; // admin mengembalikan harga lama setelah patch
  applyCatalogPatches(s);
  assert.equal(s.data.products[0].price, 450000);

  const fresh = memoryStorage({ products: PRODUCTS, custom_options: CUSTOM_OPTIONS });
  applyCatalogPatches(fresh);
  assert.deepEqual(fresh.data.products, PRODUCTS);
  assert.deepEqual(fresh.data.custom_options, CUSTOM_OPTIONS);
});
