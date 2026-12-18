# CR-05 — Laporan Penjualan Owner & Estimasi Biaya Bahan Harian

| Butir | Isi |
|---|---|
| Kode | CR-05 |
| Judul | Filter jenis cake (pilih & ketik), best seller, persentase metode pembayaran & pickup/delivery, kebutuhan bahan & estimasi biaya bahan harian |
| Versi | 1.2 (CP0 — keputusan final; menggantikan versi 1.0 dan 1.1 tanggal yang sama) |
| Tanggal | 18 Desember 2026 |
| Dasar | Arahan dosen sebagaimana dijelaskan Pemilik Project (konteks; **tanpa klaim** bahwa dosen menyetujui rincian dokumen ini), audit project hanya-baca, dan keputusan final Pemilik Project F-01 – F-08 (bagian 3) |
| Status | **Disetujui Pemilik Project (S)** — keputusan final. Implementasi hanya per CP yang diizinkan (bagian 10); saat ini hanya **CP0 (dokumentasi)** |
| Ringkasan di SPEC | `docs/SPEC.md` bagian 16 |
| Rencana implementasi | `docs/ROADMAP.md` Step 6.11 |
| Rekaman persetujuan | `docs/change-requests/CR-05_Persetujuan_Pemilik_Project.md` |
| Dokumen PDF BRD/PRD/Analisis | Tidak diubah |

## 1. Kebutuhan (arahan dosen) — lingkup penuh CR-05

| No | Kebutuhan | Fitur CR-05 |
|---|---|---|
| K-1 | Laporan penjualan Owner: filter jenis cake (pilih & ketik), best seller, persentase metode pembayaran termasuk OVO, persentase pickup & delivery | FR-48, FR-49 — tab Penjualan AD-08 |
| K-2 | Dataset: MySQL & struktur yang ada, data laporan dari sumber yang benar, tanpa penyimpanan baru | BR-40 — tanpa perubahan database (bagian 4) |
| K-3 | Kebutuhan bahan dari resep & Work Order; estimasi biaya bahan per hari dari harga pembelian yang ada | FR-50 — tambahan pada tab Operasional AD-08 |
| K-4 | Filter manual = mengetik sendiri kriteria filter | FR-48, BR-37 |

Riwayat revisi: versi 1.0 (tabel `material_prices`, input harga, CSV, produk terendah, filter tipe, laporan mingguan/bulanan,
pembandingan aktual) **dicabut**. Versi 1.1 memuat lima pertanyaan terbuka yang kini **dijawab** oleh keputusan F-01 – F-08.

## 2. Di luar lingkup

HPP dan margin; biaya aktual / pembandingan pemakaian aktual; laporan biaya mingguan atau bulanan; modul akuntansi/keuangan;
modul supplier atau pembelian baru (data CR-04a hanya **dibaca**); peramalan; filter selain jenis cake (termasuk filter tipe
Ready/Pre-order/Custom); produk penjualan terendah sebagai fitur khusus; persentase nominal pembayaran; tabel, input, atau
pengelolaan harga bahan; harga dummy atau asumsi harga; ekspor CSV dan pengembangan ekspor Excel/PDF; input transaksi manual,
edit angka laporan, pengelolaan data manual; tabel/kolom/migrasi/seed/penyimpanan laporan baru; halaman atau menu baru;
perubahan fitur CR-03, CR-04a, CR-04b, CR-04c yang sudah ada (bagian Operasional yang ada, `/reports/operations`, AD-07,
AD-12, AD-13, FR-40); perubahan Dashboard AD-02, web pelanggan, checkout, pembatalan.

## 3. Keputusan final Pemilik Project (18 Des 2026)

| Kode | Keputusan |
|---|---|
| F-01 | **Filter jenis cake:** satu fungsi filter, dua cara penggunaan — otomatis (pilih kategori dari dropdown) dan manual (ketik nama produk atau jenis cake); keduanya dapat dipakai bersama; memakai data kategori & produk yang sudah ada |
| F-02 | **Persentase pembayaran:** berdasarkan jumlah transaksi; OVO terlihat sebagai metode tersendiri; metode lain yang tersedia di sistem juga tampil; **tanpa** persentase nominal |
| F-03 | **Delivery & pickup:** jumlah dan persentase pesanan, dihitung dari seluruh pesanan dalam periode laporan, memakai `fulfillment_type` yang ada |
| F-04 | **Cakupan filter:** filter jenis cake hanya berlaku untuk analisis penjualan produk & best seller; persentase pembayaran (termasuk OVO), delivery, dan pickup — serta bagian laporan lain — tetap menghitung seluruh transaksi periode; keterangan cakupan wajib tampil |
| F-05 | **Dataset:** MySQL yang ada; tanpa tabel, kolom, migrasi, seed, atau penyimpanan laporan baru; tanpa CSV; ekspor Excel/PDF yang ada dipertahankan **tanpa pengembangan** dalam CR-05 |
| F-06 | **Kebutuhan & biaya bahan:** resep & Work Order yang ada; harga dari PO valid yang ada — **PO Draft & Dibatalkan tidak dipakai**; estimasi untuk satu hari; tanpa harga → status **belum dapat dihitung**; tanpa harga dummy/asumsi; tanpa HPP, margin, biaya aktual, laporan mingguan/bulanan |
| F-07 | **Lokasi:** halaman laporan Owner AD-08 yang ada; kebutuhan & estimasi biaya bahan harian sebagai **tambahan pada tab Operasional**; tanpa halaman atau menu baru |
| F-08 | **Fitur manual:** pengguna mengetik sendiri kriteria filter; bukan input transaksi, edit angka laporan, input harga, atau pengelolaan data manual |

## 4. Dataset — tanpa perubahan database

Pemeriksaan `server/prisma/schema.prisma` (44 tabel): seluruh kebutuhan terpenuhi struktur yang ada. **Tanpa** perubahan
Prisma schema, migrasi, seed, tabel, kolom, atau index; Data Dictionary tetap 44 tabel. Laporan selalu dihitung dari sumber
saat dibaca (satu `runInReadSnapshot` per respons); tidak ada penyimpanan laporan.

| Kebutuhan | Tabel & kolom existing (hanya dibaca) |
|---|---|
| Transaksi periode | `orders` (`created_at`, `payment_status`, `order_status`, `fulfillment_type`, `payment_option`) |
| Produk terjual | `order_items` (`product_id`, `quantity`) |
| Jenis cake | `categories` (`category_id`, `name`), `products` (`name`, `category_id`) |
| Metode pembayaran | `payments` (`method_code`, terbaru per pesanan), `payment_methods` (`method_code`, `name`) — termasuk `ovo` |
| Rencana produksi | `work_orders` (`product_id`, `production_date`, `qty_planned`, `status`) |
| Resep | `work_order_recipes` (snapshot saat WO mulai), `product_materials` (`qty_per_unit`) |
| Bahan | `raw_materials` (`name`, `unit`) |
| Harga satuan bahan | `purchase_order_items` (`material_id`, `unit_price`), `purchase_orders` (`po_number`, `status`, `ordered_at`) |

Keterbatasan yang diterima (tanpa penyimpanan baru): (a) bahan yang belum pernah dibeli lewat PO valid tidak punya harga →
"belum dapat dihitung"; (b) kategori & nama produk dibaca dari data saat ini (tidak disalin ke `order_items`), sehingga
perubahan kategori/nama memengaruhi hasil filter periode lampau; (c) WO yang belum dimulai memakai resep saat ini.

## 5. Rancangan fitur

### 5.1 Filter jenis cake (FR-48, F-01, F-04, F-08)

| Cara | Pemakaian | Parameter | Kecocokan |
|---|---|---|---|
| Otomatis | Pilih kategori dari dropdown berisi kategori di tabel `categories` (Roti, Cake, Pastry, Cookies, Custom Cake pada data saat ini) | `category_id` | `products.category_id` = kategori terpilih |
| Manual | Ketik nama produk atau jenis cake, mis. "lava", "birthday", "cake" | `q` | Teks (trim, tanpa membedakan huruf besar/kecil) terkandung di nama produk **atau** nama kategori |

- Satu aturan filter yang sama (server & mock) untuk kedua cara; kriteria setara menghasilkan penyaringan yang sama; bila
  keduanya diisi, produk harus cocok dengan keduanya; kosong = tanpa filter; tombol Reset mengosongkan keduanya.
- Kriteria disimpan di URL (`?kategori=`, `?cari=`); input ketik memakai `useDebounce`.
- **Cakupan (F-04):** hanya bagian **Produk Terlaris** (analisis penjualan produk & best seller). Bagian lain tab Penjualan
  — ringkasan KPI, grafik per hari, metode pembayaran & persentasenya, pickup/delivery, tabel transaksi — tetap seluruh
  transaksi periode. Keterangan wajib di panel filter: *"Filter jenis cake hanya menyaring Produk Terlaris. Ringkasan,
  metode pembayaran, pickup/delivery, dan transaksi tetap menghitung seluruh transaksi pada periode ini."*
- Komponen baru `ReportCakeFilter` mengikuti pola `components/admin/OrderFilters.jsx` (kotak cari + `<select>`), memakai
  `fieldClass`, `Button`, ikon `lucide-react`, label setiap input. Daftar kategori dari `GET /api/categories` (sudah ada).

### 5.2 Best seller (FR-48)

Aturan `bestSellers` AD-08 yang ada (Σ `order_items.quantity` pesanan lunas & tidak dibatalkan pada periode, urut jumlah turun
lalu `product_id`, 5 produk) dengan filter 5.1. Tanpa filter hasil identik dengan sebelumnya. Filter tanpa hasil → empty state
"Belum ada penjualan untuk jenis cake ini pada periode ini."

### 5.3 Persentase metode pembayaran (FR-49, F-02)

Jumlah transaksi per metode dan persentasenya terhadap seluruh transaksi periode (transaksi = pesanan lunas & tidak
dibatalkan, definisi AD-08). Metode transaksi = pembayaran terbaru, atau `payment_option` bila tidak ada baris `payments`
(aturan AD-08 apa adanya). Semua metode di `payment_methods` tampil, termasuk yang 0 transaksi, sehingga OVO selalu terlihat
sebagai metode tersendiri. **Tanpa persentase nominal**; nominal per metode yang sudah tampil tidak diubah.

### 5.4 Pickup & delivery (FR-49, F-03)

Jumlah pesanan per `orders.fulfillment_type` (pickup, delivery) dan persentasenya terhadap seluruh transaksi periode.
Pickup + delivery = jumlah transaksi pada ringkasan.

Persentase (5.3, 5.4): bagian ÷ total × 100 dari bilangan bulat, dibulatkan 1 desimal setengah menjauhi nol saat tampil;
total 0 → "–"; jumlah boleh tidak tepat 100,0 karena pembulatan (keterangan di layar).

### 5.5 Kebutuhan & estimasi biaya bahan harian (FR-50, F-06, F-07)

Untuk satu tanggal D (pemilih tanggal sendiri pada bagian ini; default hari ini WIB; D ≤ hari ini + 29):

1. Work Order dengan `production_date` = D berstatus Draft, Diproses, atau Selesai (Dibatalkan tidak dihitung).
2. Kebutuhan per bahan = Σ `qty_planned × qty_per_unit` — takaran dari `work_order_recipes` bila WO sudah dimulai, selain
   itu `product_materials` (label "resep saat ini"). Eksak dalam milli-satuan (BigInt; `recipeRules.decimalToMilli` /
   `milliToNumber`).
3. Harga satuan = `purchase_order_items.unit_price` dari PO valid terakhir yang memuat bahan itu: status Dipesan, Diterima
   Sebagian, atau Diterima, dengan `ordered_at` (tanggal WIB) ≤ D; seri: `ordered_at` lalu `po_id` terbesar. **PO Draft dan
   Dibatalkan tidak pernah dipakai.** Sumber (nomor PO, tanggal pesan) ditampilkan.
4. Estimasi biaya per bahan = round(kebutuhan × harga) setengah menjauhi nol ke sen (BR-22, `purchaseValueRules`); estimasi
   biaya harian = Σ biaya bahan yang punya harga.
5. Tanpa harga PO valid → biaya per bahan berstatus **"Belum dapat dihitung"** (tanpa angka pengganti), tidak ikut total;
   total ditandai **"Belum lengkap — ada bahan yang belum dapat dihitung"**. Produk WO tanpa komposisi ditampilkan terpisah.

Harga untuk tanggal lampau stabil: `unit_price` hanya dapat diubah saat PO Draft dan `ordered_at` diisi sekali saat dipesan.
Keterangan wajib: *"Estimasi kebutuhan dan biaya bahan untuk satu hari, dihitung dari Work Order tanggal ini (kecuali yang
dibatalkan) dikali resep, dan harga satuan dari purchase order terakhir yang sudah dipesan sebelum atau pada tanggal ini (PO
Draft dan Dibatalkan tidak dipakai). Bahan tanpa harga pembelian ditandai belum dapat dihitung. Angka ini estimasi, bukan
HPP, biaya aktual, atau catatan keuangan."*

## 6. API (Owner; Staf 403; tanpa token 401; hanya membaca)

| Endpoint | Perubahan |
|---|---|
| `GET /api/admin/reports/sales?period=&from=&to=&category_id=&q=` | Query baru opsional `category_id`, `q`. `bestSellers` menghormati filter. Field baru: `productFilter` (kriteria dipakai), `paymentMethodShares` (semua metode: `method_code`, `name`, `transactions`, `transaction_share`), `fulfillmentShares` (`pickup`, `delivery`: `transactions`, `transaction_share`). Field lama lain tidak berubah dan tidak dipengaruhi filter; tanpa filter respons lama identik (+ field baru) |
| `GET /api/admin/reports/material-costs?date=YYYY-MM-DD` (baru) | `date`, `todayKey`, `workOrders` (nomor, produk, status, rencana, sumber resep), `materials` (nama, satuan, kebutuhan, harga satuan, sumber harga, biaya atau status belum dapat dihitung), `total_cost`, `complete`, `materialsWithoutPrice`, `productsWithoutRecipe`. Satu snapshot; 422 `REPORT_AGGREGATE_LIMIT` & 500 `MILLI_PRECISION_LOST` seperti CR-04c |

`GET /api/admin/reports/operations` (CR-04c) **tidak berubah**; tab Operasional memuat bagian baru lewat endpoint terpisah di
atas. Tanpa endpoint tulis. Mode mock memakai aturan murni yang sama (`requireMockRole(ROLES.OWNER)`).

## 7. Layar (tanpa halaman atau menu baru)

- **AD-08 tab Penjualan:** panel filter jenis cake (dropdown kategori + kotak ketik + Reset + keterangan cakupan) pada panel
  Produk Terlaris; persentase transaksi di panel Metode Pembayaran (semua metode, OVO terlihat); kartu Pickup & Delivery
  (jumlah & persentase).
- **AD-08 tab Operasional:** bagian tambahan "Kebutuhan & Estimasi Biaya Bahan Harian" setelah bagian yang ada, dengan pemilih
  tanggal sendiri (tidak memakai periode tab), total estimasi, tabel per bahan (TableScroll), daftar WO, bahan belum dapat
  dihitung, produk tanpa komposisi, keterangan wajib. Bagian CR-04c yang ada tidak diubah.
- **Ekspor Excel/PDF (F-05):** tombol & isi file tab Penjualan dan Operasional **tetap seperti sekarang**. Bagian baru CR-05
  tidak dimasukkan ke file; prinsip "isi file = layar" (Step 5.8, AC-47.4) berlaku untuk bagian yang sudah ada.
- Pola AGENTS.md §5: komponen `components/layout/`, skeleton, empty state, toast, label input, area sentuh 44 px.

## 8. Validasi

| Fitur | Aturan | Perilaku |
|---|---|---|
| Filter jenis cake | `category_id` ID kategori yang ada; `q` 1 – 50 karakter setelah trim (kosong = tanpa filter); keduanya opsional | 400 |
| Biaya bahan harian | `date` `YYYY-MM-DD` valid, ≤ hari ini + 29 (WIB); kosong = hari ini | 400 |

## 9. Acceptance criteria & uji

- **AC-48.1** Memilih kategori dan mengetik teks memakai fungsi filter yang sama; kriteria setara → hasil sama; keduanya
  diisi = keduanya harus cocok; Reset → hasil tanpa filter.
- **AC-48.2** Filter hanya mengubah `bestSellers`; tanpa filter respons `/reports/sales` lama identik (IT-29 & regresi Step
  5.8 lulus); keterangan cakupan tampil.
- **AC-48.3** Pencocokan teks tanpa membedakan huruf besar/kecil, pada nama produk & nama kategori.
- **AC-49.1** Semua metode tampil termasuk OVO (walau 0); Σ transaksi metode = `kpi.transactions`; persentase 1 desimal; tanpa
  persentase nominal; tidak dipengaruhi filter.
- **AC-49.2** Pickup + delivery = `kpi.transactions`; persentase 1 desimal; tidak dipengaruhi filter.
- **AC-50.1** Kebutuhan bahan = Σ rencana WO non-batal tanggal D × takaran (snapshot/resep saat ini), eksak.
- **AC-50.2** Harga = PO valid terakhir dipesan ≤ D; PO Draft & Dibatalkan tidak pernah dipakai; biaya eksak ke sen.
- **AC-50.3** Bahan tanpa harga → "Belum dapat dihitung" tanpa angka pengganti; total ditandai belum lengkap.
- **AC-50.4** Bagian di tab Operasional; bagian CR-04c, `/reports/operations`, dan ekspor tidak berubah; Owner saja; hanya
  membaca.
- **AC-NF** Mode mock = API; 360 – 1920 px tanpa overflow; skeleton, empty state, toast; AD-02, AD-07, AD-12, AD-13 tidak
  berubah.

| ID | Skenario |
|---|---|
| IT-39 | Filter pilih vs ketik setara → hasil sama; filter tidak memengaruhi bagian lain (AC-48.1 – AC-48.3) |
| IT-40 | Persentase metode (termasuk OVO 0) & pickup/delivery cocok dengan ringkasan, dengan dan tanpa filter (AC-49.1, AC-49.2) |
| IT-41 | Biaya harian: WO batal diabaikan, snapshot vs resep saat ini, harga PO valid terakhir ≤ D, PO Draft/Dibatalkan diabaikan, tanpa harga → belum dapat dihitung, tanggal lampau stabil setelah PO baru (AC-50.1 – AC-50.3) |
| IT-42 | Staf 403; laporan hanya membaca; `/reports/operations` identik (AC-50.4) |

## 10. Tahapan (Step 6.11 di ROADMAP)

| CP | Isi | Ubah DB? |
|---|---|---|
| CP0 | Dokumen ini, rekaman persetujuan, SPEC, AGENTS.md, ROADMAP | Tidak |
| CP1 | Backend & mock laporan penjualan: aturan murni filter jenis cake, persentase metode & pickup/delivery; perluasan aditif `/reports/sales` + validator; unit test & paritas | Tidak |
| CP2 | UI tab Penjualan: `ReportCakeFilter` + keterangan cakupan, best seller terfilter, persentase metode (OVO), kartu pickup & delivery | Tidak |
| CP3 | Backend & mock biaya bahan harian: aturan murni & `GET /api/admin/reports/material-costs`; unit test & paritas | Tidak |
| CP4 | UI bagian Kebutuhan & Estimasi Biaya Bahan Harian di tab Operasional | Tidak |
| CP5 | Uji penuh & regresi (server, client, harness MySQL IT-39 – IT-42, paritas, e2e & visual 360 – 1920 px, Step 5.8 & 6.7 – 6.10 termasuk IT-29 & AC-47.x), `docs/TEST_CASES.md`, status AC di SPEC | Tidak (database uji saja) |

Setiap CP dimulai hanya setelah izin eksplisit Pemilik Project. Tidak ada pertanyaan terbuka yang menghambat CP1 – CP5.

## 11. Risiko & mitigasi

| Risiko | Mitigasi |
|---|---|
| Filter disangka menyaring seluruh laporan | Keterangan cakupan wajib (5.1); AC-48.2 |
| Pencarian teks luas ("cake" juga cocok "Custom Cake") | Sifat pencarian teks; dropdown untuk filter tepat |
| Kontrak `/reports/sales` atau tab Operasional rusak | Perluasan aditif; endpoint biaya terpisah; IT-29, AC-47.x, IT-42, regresi Step 5.8 & 6.10 |
| Bagian baru tidak ada di file ekspor | Keputusan F-05 (ekspor tanpa pengembangan); dicatat di bagian 7 |
| Bahan tanpa harga membuat total menyesatkan | Status "Belum dapat dihitung" + total belum lengkap |
| Biaya disangka HPP/biaya aktual | Keterangan wajib (5.5) |
| Paritas mock ≠ API | Aturan murni dipakai bersama; uji paritas |
