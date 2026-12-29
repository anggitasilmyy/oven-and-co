# CR-05 — Rekaman Persetujuan Pemilik Project

> **Sifat dokumen:** rekaman administratif berdasarkan persetujuan melalui percakapan dengan asisten implementasi. Dokumen
> ini **bukan** tanda tangan digital dan tidak menggantikan dokumen CR-05 itu sendiri.

## 1. Identitas change request

| Butir | Isi |
|---|---|
| Kode | CR-05 |
| Judul | Laporan Penjualan Owner & Estimasi Biaya Bahan Harian |
| Dokumen | `docs/change-requests/CR-05_Laporan_Owner_Biaya_Bahan.md` (versi 1.2) |
| Versi rekaman | 1.2 |
| Ringkasan perubahan requirement | `docs/SPEC.md` bagian 16 |
| Rencana & status implementasi | `docs/ROADMAP.md` Step 6.11 (CP0 – CP5) |
| Branch kerja | `feat/cr-05-owner-reports-material-costs` |

## 2. Urutan persetujuan

Langkah audit s.d. keputusan final: 18 Des 2026. Tanggal langkah berikutnya dicatat per baris; tanggal yang tidak ada dalam
catatan yang tersedia ditandai **tidak tercatat** (tidak diperkirakan).

| Langkah | Isi | Hasil |
|---|---|---|
| Audit (hanya baca) | Laporan audit CR-05; tanpa perubahan file atau database | — |
| Keputusan awal & izin CP0 | Keputusan D-01 – D-07; hanya dokumentasi diizinkan | Dokumen v1.0 |
| Koreksi lingkup | Empat kebutuhan dosen: laporan penjualan (filter jenis cake pilih & ketik, best seller, persentase metode bayar termasuk OVO, pickup/delivery); dataset memakai MySQL yang ada; kebutuhan & biaya bahan harian dari resep, Work Order, harga pembelian yang ada; filter manual = mengetik kriteria. Batasan: tanpa HPP/margin, akuntansi, supplier/pembelian baru, peramalan, filter tambahan, pengelolaan harga, ekspor tambahan, perubahan CR-03/CR-04 | Dokumen v1.1 (lima pertanyaan terbuka) |
| Keputusan final | F-01 – F-08 menjawab seluruh pertanyaan terbuka (bagian 3); hanya penyelarasan dokumentasi diizinkan | Dokumen v1.2 |
| Izin CP1 (tanggal izin tidak tercatat) | Backend & mock laporan penjualan | Selesai, commit `64eb3ca` |
| Izin CP2 (tanggal izin tidak tercatat) | UI tab Penjualan | Selesai, commit `59dc553` |
| Audit & klarifikasi CP3 (18 Des 2026) | Audit hanya-baca + implementation plan; klarifikasi kontrak JSON, PO dibatalkan, tanggal, tanpa WO; tanpa perubahan file atau database | Keputusan K3-01 – K3-05 (bagian 3a) |
| Izin CP3 (18 Des 2026) | Izin bertahap: tahap pertama hanya dokumentasi (`docs/ROADMAP.md` & rekaman ini); coding setelah dokumentasi diperiksa Pemilik Project | CP3 diizinkan |

## 3. Keputusan final

| Kode | Ringkas | Menjawab |
|---|---|---|
| F-01 | Satu fungsi filter jenis cake: pilih kategori (dropdown) atau ketik nama produk/jenis cake; dapat bersama; data kategori & produk yang ada | Pertanyaan v1.1 no. 2 |
| F-02 | Persentase metode pembayaran berdasarkan jumlah transaksi; OVO & metode lain yang tersedia tampil; **tanpa persentase nominal** | No. 3 |
| F-03 | Pickup & delivery: jumlah & persentase dari seluruh pesanan periode, memakai `fulfillment_type` | — |
| F-04 | Filter hanya untuk analisis produk & best seller; pembayaran, OVO, pickup/delivery tetap seluruh transaksi; keterangan cakupan wajib | No. 1 |
| F-05 | MySQL yang ada; tanpa tabel/kolom/migrasi/seed/penyimpanan baru; tanpa CSV; ekspor Excel/PDF dipertahankan tanpa pengembangan | No. 4 |
| F-06 | Resep & WO yang ada; harga PO valid (bukan Draft/Dibatalkan); satu hari; tanpa harga → belum dapat dihitung; tanpa harga dummy, HPP, margin, biaya aktual, mingguan/bulanan | — |
| F-07 | Tampil di AD-08 sebagai tambahan pada tab Operasional; tanpa halaman/menu baru | No. 5 |
| F-08 | Manual = mengetik kriteria filter; bukan input transaksi, edit angka, input harga, atau pengelolaan data manual | — |

Status keputusan sebelumnya: D-01 diganti F-04; D-02 diganti F-02/F-03; D-03 diganti F-06; **D-04 (tabel & input harga) dicabut**;
D-05 diganti F-05 (**CSV dicabut**); D-06 diganti F-08; D-07 (index) tidak diusulkan.

## 3a. Keputusan implementasi CP3 (18 Des 2026)

Keputusan Pemilik Project atas hal yang tidak dirinci dokumen CR-05 v1.2. Melengkapi F-06; tidak mengubah dokumen CR-05,
BR-39, atau AC-50.x.

| Kode | Keputusan |
|---|---|
| K3-01 | **Tanggal:** `date` kosong = hari ini WIB; tanggal lampau boleh tanpa batas bawah; maksimal hari ini + 29. Pesan 400 mengikuti FR-40: "Tanggal tidak valid." (format salah / tanggal tidak ada) dan "Tanggal di luar rentang." (> hari ini + 29) |
| K3-02 | **Struktur JSON** `GET /api/admin/reports/material-costs` disetujui sesuai tabel di bawah; tanpa field tambahan |
| K3-03 | **PO Dibatalkan:** mengikuti aturan tertulis CR-05 — status PO dibaca saat laporan dibuat; PO berstatus Dibatalkan tidak pernah menjadi sumber harga, juga bila sebelumnya Dipesan atau Diterima Sebagian. **Keterbatasan yang diterima:** laporan tanggal lampau dapat berubah bila PO sumber harganya kemudian dibatalkan. Tidak dibuat riwayat status PO; aturan CR-05 tidak diubah |
| K3-04 | **Tanggal tanpa Work Order:** `workOrders: []`, `materials: []`, `total_cost: 0`, `complete: true`, `materialsWithoutPrice: []`, `productsWithoutRecipe: []`; CP4 menampilkan empty state bahwa tidak ada Work Order pada tanggal tersebut |
| K3-05 | **Perhitungan:** harga dari baris PO berstatus PO `dipesan`, `diterima_sebagian`, `diterima` dengan `ordered_at` < awal hari D+1 WIB (Asia/Jakarta) — seluruh PO yang dipesan pada tanggal laporan D dapat dipakai, PO yang dipesan mulai tanggal D+1 tidak dapat dipakai; dipilih `ordered_at` terbaru lalu `po_id` terbesar; takaran snapshot WO bila `recipe_snapshot_at` terisi, selain itu resep saat ini; agregasi BigInt tanpa floating point; pembulatan setengah menjauhi nol ke sen satu kali per bahan (BR-22); seluruh pembacaan dalam satu snapshot; tanpa operasi tulis; mode mock = API |

Kontrak respons (K3-02). Pembungkus `{ "status": "success", "data": … }`. ID berupa string; kuantitas (≤ 3 desimal) dan
rupiah (≤ 2 desimal) berupa JSON number lewat fail-safe `milliToNumber` (gagal → 500 `MILLI_PRECISION_LOST`).

| Field | Tipe | Null? | Isi |
|---|---|---|---|
| `date` | string `YYYY-MM-DD` | tidak | Tanggal laporan D |
| `todayKey` | string `YYYY-MM-DD` | tidak | Hari ini WIB |
| `workOrders[]` | array (urut `wo_id`) | tidak | `wo_id` string, `wo_number` string, `product_id` string, `product_name` string, `status` (`draft`/`diproses`/`selesai`), `qty_planned` integer, `recipe_source` (`snapshot`/`current`), `has_recipe` boolean — semua tidak null |
| `materials[]` | array (urut `material_id`) | tidak | `material_id` string, `name` string, `unit` string, `quantity` number > 0, `unit_price` number **atau null**, `price_source` object **atau null**, `cost` number **atau null**, `cost_status` (`dihitung`/`belum_dapat_dihitung`); ketiga field nullable bernilai null bersamaan tepat bila `cost_status = belum_dapat_dihitung` |
| `materials[].price_source` | object | ya | `po_id` string, `po_number` string, `ordered_at` string ISO-8601 UTC — semua tidak null |
| `total_cost` | number | tidak | Σ `cost` tidak null; 0 bila tidak ada |
| `complete` | boolean | tidak | `true` ⇔ `materialsWithoutPrice` kosong |
| `materialsWithoutPrice[]` | array (urut `material_id`) | tidak | `material_id` string, `name` string, `unit` string |
| `productsWithoutRecipe[]` | array (urut `product_id`) | tidak | `product_id` string, `product_name` string, `wo_numbers` string[] (≥ 1, urut `wo_id`) — WO dengan resep efektif kosong |

Error: 400 (K3-01), 401/403 (middleware yang ada; Owner saja), 422 `REPORT_AGGREGATE_LIMIT` dengan pesan CR-04c apa adanya,
500 `MILLI_PRECISION_LOST`.

## 4. Status implementasi

| CP | Status |
|---|---|
| CP0 | Selesai — dokumen v1.2 (18 Des 2026), commit `345b0ab` |
| CP1 | Selesai — commit `64eb3ca` (tanggal izin tidak tercatat) |
| CP2 | Selesai — commit `59dc553` (tanggal izin tidak tercatat) |
| CP3 | Diizinkan 18 Des 2026 (bertahap: dokumentasi dahulu, coding setelah dokumentasi diperiksa); keputusan bagian 3a |
| CP4 – CP5 | Belum diizinkan |

## 5. Catatan

Arahan dosen dicatat sebagai konteks permintaan. Dokumen ini **tidak mengklaim** bahwa dosen menyetujui rincian CR-05.
