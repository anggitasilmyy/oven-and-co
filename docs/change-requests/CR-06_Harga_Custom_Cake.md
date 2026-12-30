# CR-06 — Penyesuaian Harga Custom Celebration Cake

| Butir | Isi |
|---|---|
| Kode | CR-06 |
| Judul | Penyesuaian harga Custom Celebration Cake (harga dasar & opsi ukuran) |
| Versi | 1.0 |
| Tanggal | 29 Des 2026 |
| Status | **Disetujui Pemilik Project** (harga jual) — implementasi menunggu review Pemilik Project sebelum commit |
| Branch kerja | `feat/cr-06-custom-cake-pricing` |
| Ringkasan di SPEC | `docs/SPEC.md` bagian 17 |
| Layar / requirement | C-11 Custom Cake Builder (FR-10), AD-06 Produk & Opsi Custom Cake (FR-31), SPEC §5 harga custom cake |

## 1. Alasan perubahan

1. Pemilik Project menginginkan harga Custom Celebration Cake yang lebih terjangkau bagi pelanggan.
2. BRD (Tabel produk, "Mulai Rp 450.000") dan PRD (katalog, "Mulai Rp 450.000") menetapkan harga dasar Rp 450.000. Harga
   dasar baru bertentangan dengan dokumen sumber, sehingga dicatat melalui CR ini (AGENTS.md §1). **PDF BRD/PRD/Analisis
   tidak diubah.**
3. PRD (Custom Cake Builder) menetapkan ukuran **16 cm (6–8 orang)**, 20 cm (+Rp 120.000), 24 cm (+Rp 260.000). Implementasi
   sebelumnya memakai 15 cm, +Rp 150.000, +Rp 300.000 (data contoh). CR-06 menyelaraskan label & tambahan ukuran dengan PRD.

## 2. Harga sebelum dan sesudah

| Item | BRD/PRD | Sebelum CR-06 | Sesudah CR-06 |
|---|---|---|---|
| Harga dasar Custom Celebration Cake (`products.price`, id 6) | Mulai Rp 450.000 | Rp 450.000 | **Rp 275.000** |
| Opsi ukuran terkecil (`custom_options` id 1) | 16 cm, +Rp 0 | Diameter 15 cm, +Rp 0 | **Diameter 16 cm, +Rp 0** |
| Opsi ukuran 20 cm (id 2) | +Rp 120.000 | +Rp 150.000 | **+Rp 120.000** |
| Opsi ukuran 24 cm (id 3) | +Rp 260.000 | +Rp 300.000 | **+Rp 260.000** |

Total per ukuran (bentuk Bulat, rasa Vanilla, krim Buttercream — tambahan Rp 0):

| Ukuran | Sebelum | Sesudah |
|---|---|---|
| 16 cm (sebelumnya 15 cm) | Rp 450.000 | **Rp 275.000** |
| 20 cm | Rp 600.000 | **Rp 395.000** |
| 24 cm | Rp 750.000 | **Rp 535.000** |

## 3. Struktur harga baru

Rumus tetap SPEC §5: **harga custom cake = harga dasar + Σ extra_price opsi terpilih**.

| Kelompok | Opsi | Tambahan |
|---|---|---|
| Harga dasar | — | Rp 275.000 |
| Ukuran | Diameter 16 cm (6–8 porsi) · 20 cm (10–14 porsi) · 24 cm (16–20 porsi) | Rp 0 · Rp 120.000 · Rp 260.000 |
| Bentuk | Bulat · Kotak · Hati | **Tidak berubah**: Rp 0 · Rp 25.000 · Rp 50.000 |
| Rasa | Vanilla · Cokelat · Red Velvet | **Tidak berubah**: Rp 0 · Rp 25.000 · Rp 40.000 |
| Krim & topping | Buttercream · Whipped cream & buah segar · Ganache cokelat | **Tidak berubah**: Rp 0 · Rp 60.000 · Rp 50.000 |

Rentang total sesudah CR-06: 16 cm Rp 275.000 – 425.000 · 20 cm Rp 395.000 – 545.000 · 24 cm Rp 535.000 – 685.000.
Harga opsi bentuk, rasa, dan krim/topping hanya boleh diubah dengan persetujuan tambahan Pemilik Project.

## 4. Dampak terhadap BRD dan PRD

| Dokumen | Ketentuan | Dampak |
|---|---|---|
| BRD — produk Custom Cake | "Mulai Rp 450.000" | **Digantikan** oleh CR-06: mulai Rp 275.000 |
| PRD — katalog | "Custom Celebration Cake · Mulai Rp 450.000" | **Digantikan** oleh CR-06: mulai Rp 275.000 |
| PRD — builder, ukuran | 16 cm / 20 cm +120.000 / 24 cm +260.000 | **Sekarang sesuai** (sebelumnya 15 cm / +150.000 / +300.000) |
| PRD — builder, porsi 20 cm | 10–12 orang | Tidak diubah (tetap "10–14 porsi"; di luar CR-06) |
| PRD — opsi Dua Tingkat, Pandan, Edible Flowers | Ada di PRD | Tidak diubah (belum diimplementasikan; di luar CR-06) |

## 5. Dampak sistem

- **Tanpa** perubahan schema, migrasi, endpoint, atau layar. Harga dikelola lewat AD-06 yang sudah ada.
- Database development (`127.0.0.1:3308/oven_and_co`): diperbarui lewat AD-06 (Owner) agar tercatat di audit log; tanpa
  `UPDATE` SQL langsung, tanpa seed ulang.
- `server/prisma/seed/catalog.js` dan `client/src/services/mock/seed/catalog.js`: nilai seed baru (instalasi baru).
- Mode mock perangkat lama: `client/src/services/mock/catalogPatches.js` menerapkan perubahan satu kali, hanya pada nilai
  yang masih sama dengan seed lama (perubahan admin lewat AD-06 tidak ditimpa); pesanan, desain, dan riwayat tidak disentuh.
- **Transaksi historis tidak berubah**: harga tersimpan sebagai snapshot di `custom_cake_designs.price` dan
  `order_items.unit_price`. Laporan AD-08 (termasuk CR-05) untuk periode lama tidak berubah.
- **Label ukuran pada pesanan historis dapat berubah**: nama opsi tidak disimpan sebagai snapshot, tetapi dibaca dari katalog
  terbaru (`custom_options.name`). Pesanan lama yang memakai opsi "Diameter 15 cm" (id 1) berpotensi tampil sebagai "Diameter
  16 cm". Hanya label yang terpengaruh; **snapshot harga transaksi historis tetap tidak berubah**. Pada pemeriksaan DB
  development 30 Des 2026, kedua pesanan lama (AC-06.4) memakai ukuran 20 cm dan 24 cm sehingga tidak terdampak.
- Produk lain (termasuk Premium Birthday Cake Rp 385.000) tidak berubah.
- Uji e2e yang bergantung pada nilai seed disesuaikan: `client/tests/step-5.2/func.e2e.mjs`, `client/tests/step-5.2/README.md`,
  `client/tests/step-5.7/func.e2e.mjs`. Uji baru: `client/tests/unit/catalogPatchesMock.test.mjs`.

## 6. Catatan biaya produksi (HPP)

Harga jual CR-06 disetujui Pemilik Project, tetapi **margin keuntungan belum terverifikasi**. Data biaya yang tersedia belum
lengkap: tidak ada harga PO di sistem; resep buttercream, filling, topping, Red Velvet, dan dekorasi belum ada; ukuran
standar resep (BR-16), jumlah layer, dan tinggi kue belum ditetapkan; biaya cake board, tenaga kerja, overhead, dan susut
belum ada. Evaluasi HPP dilakukan di luar aplikasi (AGENTS.md: tanpa fitur HPP) dan perlu dilengkapi Pemilik Project.

## 7. Acceptance criteria

| ID | Kriteria |
|---|---|
| AC-06.1 | Builder C-11 dan katalog menampilkan harga dasar Rp 275.000; opsi ukuran "Diameter 16 cm / 20 cm / 24 cm" dengan tambahan Rp 0 / Rp 120.000 / Rp 260.000. |
| AC-06.2 | Total builder (Bulat, Vanilla, Buttercream): 16 cm = Rp 275.000, 20 cm = Rp 395.000, 24 cm = Rp 535.000 — mode API dan mock. |
| AC-06.3 | Harga opsi bentuk, rasa, krim/topping dan harga produk lain tidak berubah. |
| AC-06.4 | Desain & pesanan lama mempertahankan harganya (DB development: OVC-261015-009 Rp 625.000, OVC-261208-001 Rp 875.000). |
| AC-06.5 | Perubahan harga di DB development dilakukan lewat AD-06 dan tercatat di audit log; tanpa `UPDATE` SQL langsung, seed ulang, schema, atau migrasi. |
| AC-06.6 | Nilai seed server = seed mock = DB development. |
| AC-06.7 | Perangkat mock lama menerima harga baru tanpa kehilangan pesanan/desain; nilai yang sudah diubah admin tidak ditimpa. |
| AC-06.8 | Server `npm test`, client `test:unit`, Vitest, lint, build, dan e2e Step 5.2 lulus. |

## 8. Persetujuan Pemilik Project

> Rekaman administratif berdasarkan persetujuan melalui percakapan dengan asisten implementasi; bukan tanda tangan digital.

| Tanggal | Keputusan |
|---|---|
| 29 Des 2026 | Pemilik Project menyetujui harga jual: 16 cm Rp 275.000 · 20 cm Rp 395.000 · 24 cm Rp 535.000, dengan struktur harga dasar Rp 275.000 dan tambahan ukuran Rp 0 / Rp 120.000 / Rp 260.000. Harga opsi bentuk, rasa, krim/topping tidak diubah tanpa persetujuan tambahan. Margin keuntungan dinyatakan belum terverifikasi. |
| 30 Des 2026 | Implementasi **selesai**; review akhir (dibantu asisten implementasi) tidak menemukan penghalang commit. Hasil uji: server 827/827, client `test:unit` 349/349, Vitest 72/72, lint tanpa error, build berhasil, e2e mode mock Step 5.2 56/56 dan Step 5.7 91/91. Belum diuji pada review ini: builder di browser mode API dan uji integrasi MySQL. |
| 30 Des 2026 | Pemilik Project menyetujui penambahan catatan label ukuran pesanan historis (bagian 5). |
| — | Persetujuan Pemilik Project untuk commit/push: **menunggu**. |
