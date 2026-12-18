# ROADMAP — Oven & Co.

Kerjakan berurutan. Setiap step: salin prompt ke Agent Antigravity (Planning mode),
review implementation plan, setujui, lalu cek hasil sebelum lanjut. Commit ke Git setiap step selesai.

Prinsip urutan: fitur dibangun dulu dengan data mock (Step 1–5) agar UI cepat bisa dipresentasikan,
lalu disambungkan ke database (Step 6). Lapisan `services/` membuat pergantian ini tidak mengubah halaman.

---

## Prompt Pembuka (sekali, sebelum Step 1)

```
Baca AGENTS.md, docs/SPEC.md, dan docs/ROADMAP.md. Jangan menulis kode dulu.
Jelaskan ulang secara singkat: tujuan aplikasi, aktor, daftar layar, stack, dan aturan kerja.
Sebutkan jika ada bagian dokumen yang menurutmu bertentangan.
```

---

## Step 1 — Setup Project

**Tujuan:** monorepo `client/` dan `server/` siap jalan, design token terpasang.

**File:** `client/` (Vite + React, `tailwind.config.js`, `index.css` dengan font, `.env.example`),
`server/` (`package.json`, `src/app.js`, `src/server.js`, `.env.example`), `.gitignore`, `README.md`.

**Hasil:** `npm run dev` di client menampilkan halaman uji dengan warna & font brand;
`npm run dev` di server menjawab `GET /api/health`.

```
Kerjakan Step 1 dari docs/ROADMAP.md.
Buat client dengan Vite + React (JavaScript) + Tailwind + React Router + Zustand + lucide-react,
daftarkan semua warna, font, radius, dan ukuran dari AGENTS.md bagian 5 ke Tailwind config,
dan buat halaman uji yang menampilkan contoh warna, tipografi, dan tombol.
Buat server Express dengan endpoint GET /api/health, CORS, dan dotenv.
Buat README berisi cara install dan menjalankan keduanya.
```

---

## Step 2 — Layout Utama & Komponen Dasar

**Tujuan:** kerangka navigasi lengkap untuk 35 layar.

**File:** `layouts/CustomerLayout.jsx` (header + ikon keranjang + bottom nav 4 tab),
`layouts/FocusLayout.jsx` (header kembali + sticky bottom bar), `layouts/AdminLayout.jsx` (sidebar 9 menu + topbar),
`routes/` (semua rute dari SPEC bagian 7), `components/ui/` (Button, Input, Badge, Card, BottomSheet,
Toast, EmptyState, Skeleton, Stepper, Modal), `constants/` (orderStatus, roles, routes),
`utils/format.js` (formatRupiah, formatDate), halaman placeholder untuk semua C-xx dan AD-xx.

**Hasil:** semua rute bisa dibuka, bottom nav & sidebar berfungsi, belum ada data.

```
Kerjakan Step 2 dari docs/ROADMAP.md.
Buat tiga layout, seluruh rute dari docs/SPEC.md bagian 7 dengan halaman placeholder
(judul + kode layar), komponen UI dasar di components/ui, constants status pesanan dan peran,
serta utils format Rupiah dan tanggal Indonesia. Belum perlu proteksi login.
```

---

## Step 2.5 — Responsive foundation (PR A) dan penerapan halaman (PR B)

**Tujuan:** aplikasi pelanggan menjadi responsive web application (CR-01, lihat `docs/SPEC.md` bagian 11).
CSS tetap mobile-first; desktop memakai layout desktop sungguhan.

| Bagian | Cakupan |
|---|---|
| PR A — Foundation | Token `max-w-content/narrow/auth`, `.page-container`, `components/layout/` (PageContainer, PageHeader, ResponsiveGrid, SiteHeader, BottomNav, FocusPageGrid + ActionBar, AuthSplitLayout, TableScroll, AccountSidebar), `constants/breakpoints.js`, `hooks/useMediaQuery.js`, layout Customer/Focus/Admin responsif, `layouts/AccountLayout.jsx` (belum dipasang), overlay responsif (BottomSheet, Modal, Toast), badge keranjang, dokumentasi |
| PR B — Penerapan halaman | Auth C-02 – C-04 & AD-01 split-screen ≥ 1024 (AuthSplitLayout), onboarding hero dua kolom, semua halaman placeholder memakai PageContainer/PageHeader/FocusPageGrid + ActionBar dengan `PlaceholderPanel`, halaman `/akun` & `/akun/*` dibungkus AccountLayout (sidebar ≥ 1024), perbaikan logout dari halaman terproteksi (`hooks/useLogout.js`) |

**Hasil:** bottom nav hanya < 768 px, top nav ≥ 768 px, drawer admin < 1024 px, tanpa horizontal overflow
di semua rute pada 375–1920 px.

---

## Step 3 — Authentication

**Tujuan:** daftar, masuk, lupa sandi, login admin, dan proteksi rute berbasis peran (mode mock).

**File:** `services/apiClient.js`, `services/authService.js`, `services/mock/` (data user demo),
`stores/useAuthStore.js`, `stores/useCartStore.js` (keranjang tamu), `routes/ProtectedRoute.jsx`,
`routes/RoleRoute.jsx`, halaman C-01, C-02, C-03, C-04, AD-01.

**Hasil:** onboarding hanya tampil sekali; checkout & akun meminta login lalu kembali ke halaman asal;
Owner diarahkan ke Dashboard, Staf ke Pesanan; menu admin dibatasi sesuai peran.

```
Kerjakan Step 3 dari docs/ROADMAP.md dengan VITE_USE_MOCK=true.
Buat lapisan services (apiClient yang memilih mock atau API berdasarkan env),
authService, useAuthStore, useCartStore, ProtectedRoute, dan RoleRoute.
Buat layar C-01, C-02, C-03, C-04, AD-01 sesuai SPEC dan validation rules bagian 6.
Akun demo: 1 pelanggan, 1 staf, 1 owner. Keranjang tamu digabung ke akun saat login (FR-04, BR-04).
Jika ada export Stitch di docs/stitch untuk layar ini, ikuti tampilannya.
```

---

## Step 4 — Halaman Awal Setiap Role

**Tujuan:** layar pertama yang dilihat tiap peran sudah berisi data contoh.

**File:** C-05 Beranda (pelanggan & tamu), AD-02 Dashboard (Owner), AD-03 Daftar Pesanan (landing Staf),
`services/mock/` (produk, kategori, pesanan contoh), `services/productService.js`, `services/adminOrderService.js`,
komponen `ProductCard`, `MemberCard`, `KpiCard`, `DataTable`, `StatusBadge`.

**Hasil:** Beranda menampilkan sapaan, kartu poin (bila login), promo, kategori, Fresh from Oven Today,
Best Sellers, banner custom cake; Dashboard menampilkan KPI, grafik 7 hari, pesanan per status,
pesanan terbaru, produk terlaris, stok menipis; Pesanan admin punya tab status & filter.

```
Kerjakan Step 4 dari docs/ROADMAP.md.
Buat data mock sesuai docs/SPEC.md bagian 9, lalu layar C-05 (FR-05), AD-02 (FR-27), dan AD-03 (FR-28 bagian daftar).
Fresh from Oven Today hanya produk ready dengan stok tersedia hari ini.
Gunakan Recharts untuk grafik dashboard. Jangan menambah KPI selain yang ada di SPEC.
```

---

## Step 5 — Fitur Utama

Kerjakan per sub-step, satu prompt per sub-step. Logika bisnis ditulis di `utils/businessRules.js`.

| Sub-step | Cakupan | Layar |
|---|---|---|
| 5.1 | Katalog, filter, urutan, pencarian, detail produk, ulasan, toggle wishlist | C-06 – C-10 |
| 5.2 | Custom Cake Builder 6 langkah, preview, harga berjalan, tanggal ≥ H+3 | C-11 |
| 5.3 | Keranjang, checkout, metode bayar, halaman bayar 30 menit, pesanan berhasil | C-12 – C-16 |
| 5.4 | Riwayat, tracking, batal, Pesan Lagi, form ulasan | C-17 – C-19 |
| 5.5 | Akun, ubah profil, voucher & poin, alamat, wishlist, notifikasi | C-20 – C-24 |
| 5.6 | Detail & verifikasi pesanan, ubah status, tandai lunas, cetak struk, kalender produksi | AD-04, AD-05 |
| 5.7 | Produk & opsi custom cake, stok harian & bahan baku | AD-06, AD-07 |
| 5.8 | Laporan & ekspor, promo & loyalty, pelanggan & ulasan, pengaturan | AD-08 – AD-11 |

**Hasil akhir Step 5:** alur lengkap BFD-2 dan BFD-3 bisa didemokan dari pemesanan sampai Selesai dengan data mock.

Template prompt (ganti nomor sub-step):

```
Kerjakan Step 5.3 dari docs/ROADMAP.md.
Ikuti FR, business rules (SPEC bagian 5), dan validation rules (SPEC bagian 6) yang terkait layar tersebut.
Tulis logika perhitungan sebagai fungsi murni di utils/businessRules.js.
Jangan menambah elemen UI yang tidak disebut di SPEC atau export Stitch.
Di akhir, tunjukkan skenario uji manual untuk aturan bisnis yang tercakup.
```

Catatan khusus:
- 5.1: filter C-07 tetap BottomSheet di < 768 dan dialog di ≥ 768; di desktop (≥ 1024) tambahkan sidebar filter di kiri grid Katalog (ditunda dari Step 2.5 PR B karena isi filter baru dibuat di step ini). Grid produk memakai ResponsiveGrid (2 kolom HP, 3 tablet, 4 desktop) menggantikan PlaceholderPanel.
- 5.3: Bayar di Toko nonaktif bila ada item pre-order/custom atau delivery (BR-05); stok ready berkurang saat pesanan dibuat; tombol "Simulasikan Lunas" hanya muncul di mode development.
- 5.4: tombol Batalkan hanya sebelum `sedang_disiapkan`; batal mengembalikan stok & poin.
- 5.6: modal konfirmasi sebelum ubah status; pickup wajib verifikasi kode; Bayar di Toko wajib ditandai lunas sebelum Selesai.
  Status: selesai (AD-04 detail, ubah status, verifikasi kode pickup, tandai lunas, cetak struk; AD-05 kalender produksi).
  Keputusan: admin tidak mengubah Menunggu Pembayaran (dipicu sistem) dan belum bisa membatalkan pesanan (alasan & refund
  belum diatur dokumen); tandai lunas Bayar di Toko saat Siap Diambil; checkbox "Selesai diproduksi" (Stitch) tidak dibuat
  karena tidak ada kolomnya di SPEC §8. Uji: `client/tests/step-5.6/`.
- 5.7: Status: selesai (AD-06 produk + foto maks. 5 + varian + toggle aktif, tab Opsi Custom Cake; AD-07 rencana stok
  harian produk ready + bahan baku dengan Catat Stok Masuk). Keputusan: produk/varian/opsi tidak dihapus, hanya
  dinonaktifkan (A-05); kategori Custom Cake ↔ tipe custom dan hanya satu produk custom aktif (dasar builder C-11);
  setiap kelompok opsi wajib ≥ 1 opsi aktif; lead time maks. 12 hari (jendela tanggal 14 hari); stok harian hanya
  untuk hari ini, rencana ≥ terjual. Uji: `client/tests/step-5.7/`.
- 5.8: ekspor Excel/PDF boleh memakai library (sebutkan alasannya).
  Status: selesai (AD-08 laporan Harian/Mingguan/Bulanan/Rentang + KPI, grafik per hari, terlaris, metode bayar, transaksi,
  Export Excel/PDF; AD-09 voucher + aturan poin & ambang level; AD-10 pelanggan + balas/sembunyikan ulasan; AD-11 profil
  toko, jam operasional, batas pre-order, radius & ongkir, metode bayar, akun staf). Library: `write-excel-file` (xlsx,
  1 dependensi) dan `jspdf` + `jspdf-autotable` (PDF), dimuat dinamis saat tombol ekspor diklik. Keputusan: transaksi
  laporan = lunas & tidak dibatalkan (sama dengan Dashboard); voucher tidak dihapus, kuota = sisa pemakaian; minimal satu
  metode bayar online aktif (BR-05); Owner tidak bisa menonaktifkan akunnya sendiri & minimal satu Owner aktif; pengaturan,
  voucher, metode bayar, dan tabel `operating_hours` disimpan sebagai tabel admin (tidak ditimpa data contoh) dan langsung
  dipakai web pelanggan. Uji: `client/tests/step-5.8/`.

---

## Step 6 — Integrasi Database

| Sub-step | Isi | File utama |
|---|---|---|
| 6.1 | Prisma schema 29 tabel persis sesuai SPEC bagian 8, migrasi MySQL, seed | `server/prisma/schema.prisma`, `seed.js` |
| 6.2 | Auth API (register, login, OTP ke console, JWT), middleware `auth` & `requireRole`, errorHandler | `routes/customer/auth.routes.js`, `middlewares/` |
| 6.3 | API pelanggan: produk, kategori, opsi custom, keranjang, checkout, pesanan, ulasan, akun | `routes/customer/*`, `services/*` |
| 6.4 | API admin: pesanan & status, kalender, produk, stok, pelanggan, dashboard, laporan, promo, pengaturan | `routes/admin/*` |
| 6.5 | Payment simulasi + webhook, job `autoCancelOrders` (BR-06, BR-07), notifikasi, riwayat status, audit log | `services/paymentService.js`, `jobs/` |
| 6.6 | Ganti `VITE_USE_MOCK=false`, sesuaikan service frontend, uji semua layar | `client/src/services/*` |
| 6.7 | Komposisi bahan (resep ringan) & estimasi kebutuhan bahan — CR-03: FR-39 (AD-06), FR-40 (AD-07), tabel `product_materials` | lihat "Step 6.7 – 6.10" di bawah (CP0 – CP8 selesai) |
| 6.8 | Supplier & Purchasing Management — **CR-04a** (disetujui 12 Nov 2026): FR-41 – FR-44, AD-12, buku mutasi AD-07, 9 tabel | lihat "Step 6.8" di bawah (CP0 – CP7 + validasi akhir selesai; **di-merge** PR #26 – #34, terakhir `6bbb0e0` 16 Nov 2026; READY WITH NOTES: P-OPS-1 – P-OPS-4) |
| 6.9 | Manufacturing Management — **CR-04b** (izin mulai setelah CR-04a di-merge): FR-45, FR-46, AD-13, 5 tabel (39 → 44) | lihat "Step 6.9" di bawah (CP1 – CP6 selesai; **di-merge** PR #35, `c366f37` 16 Nov 2026) |
| 6.10 | Advanced Reporting — **CR-04c** (izin mulai setelah CR-04b di-merge): FR-47, AD-08 tab Operasional (Owner), tanpa migrasi; laporan penjualan AD-08 & KPI AD-02 tetap | lihat "Step 6.10" di bawah (**di-merge** PR #36, `8010438` 18 Nov 2026) |

**Hasil (target akhir Step 6):** aplikasi berjalan penuh dengan MySQL; data tersimpan setelah server restart; Prisma Studio
bisa dipakai saat presentasi. Setelah 6.7 (CR-03): komposisi bahan per produk dan estimasi kebutuhan bahan tersedia di
AD-06/AD-07 untuk Staf & Owner. Step 6.8 – 6.10 direncanakan di CR-04 dan dikerjakan bertahap (6.8 = CR-04a lebih dulu;
6.9 = CR-04b, lalu 6.10 = CR-04c); laporan penjualan AD-08 dan KPI AD-02 tetap berlaku.
**Sudah terverifikasi (per `5b74ba6`):** migrasi & seed pada MySQL 8.0.46 lewat harness `tests-mysql/run.sh`, integrasi
51/51 (lihat catatan 6.1). **Belum terverifikasi:** aplikasi penuh di mode API (6.6), data tetap ada setelah server
restart, dan pemeriksaan Prisma Studio. → **Ketiganya terverifikasi di 6.6 CP8** (lihat catatan 6.6 CP8).

Catatan khusus:
- 6.1: Status: skema & seed selesai; **harness migrasi & seed berhasil dijalankan pada MySQL 8.0.46** dengan hasil
  integrasi **51/51 pada commit `5b74ba6`** (sebelumnya 42/42 pada `b53296a`). Harness `server/tests-mysql/run.sh`
  dijalankan langsung lewat Git Bash (`bash tests-mysql/run.sh` dari folder `server/`): container MySQL 8 baru (tmpfs)
  → `prisma migrate deploy` (migrasi repo apa adanya) → `prisma db seed` pada database kosong → seluruh skenario
  integrasi. **Bukan** lewat npm script: `npm run test:mysql` dari PowerShell sebelumnya gagal karena Node.js tidak
  ditemukan di WSL, jadi keberhasilan npm script tersebut belum diverifikasi. Uji 6.3/6.4 sebelumnya juga memakai MySQL 8
  sementara dengan migrasi + seed. Belum tercatat: `npm run db:migrate` (`migrate dev`) di database lokal pengembang dan
  pemeriksaan Prisma Studio (dibutuhkan untuk presentasi, lihat "Hasil" Step 6). Prisma dipin 6.19.3
  (`prisma` & `@prisma/client`; Prisma 7+ butuh driver adapter & `prisma.config.ts`), bcrypt 6.0.0 untuk hash sandi demo.
  Migrasi awal `prisma/migrations/20261017000000_init` dibuat dengan `prisma migrate diff`; `npm run db:check-spec`
  membandingkannya dengan SPEC §8 (29 tabel, 206 kolom, 40 FK). Keputusan: `@default` hanya untuk id auto-increment,
  waktu dibuat (`now()`), dan flag boolean (bukan kolom baru); semua FK `ON DELETE RESTRICT` (relasi opsional juga, agar
  rujukan di pesanan lama tidak dikosongkan) kecuali tabel penghubung M:N & `cart_items` (`CASCADE`); tidak ada UNIQUE
  di luar SPEC (mis. `order_items.design_id`). Seed pilihan A: data master SPEC §9/§10 + 9 pesanan contoh (semua status,
  termasuk OVC-261012-018), id tetap, `upsert` tanpa menimpa (idempoten). `BigInt`/`Decimal` perlu serializer di 6.2+.
- 6.3: **selesai — masuk `main` lewat PR #18** (hotfix konkurensi lanjutan: PR #19 aksi pesanan, PR #20 nomor
  pesanan; catatan di bawah adalah isi & hasil uji saat pengerjaan). Cakupan: produk, kategori, opsi custom, simpan desain, `POST /api/cart`, `GET /api/checkout/context`,
  `GET /api/promos/active`, dan akun: wishlist (`/me/wishlist`), poin (`/me/points`, `/me/points/history`),
  voucher (`/me/vouchers`), alamat (`/me/addresses`), profil & kata sandi (`/me/profile`, `/me/password`),
  pesanan (`POST/GET /orders`, `GET /orders/:no`, `GET|PATCH /orders/:no/payment`, `PATCH /orders/:no/cancel`,
  `POST /orders/:no/reorder`), simulasi bayar (`POST /payments/:no/simulate-paid`, ditolak di production) dan
  `GET /payment-methods` (Staf/Owner, filter AD-03), ulasan (`GET|POST /orders/:no/reviews`,
  `GET /products/:id/reviews`), notifikasi (`GET /me/notifications`, `GET /me/notifications/unread-count`,
  `PATCH /me/notifications/:id/read`), keranjang akun tersimpan (`GET|PUT /cart/items`, `POST /cart/merge`).
  Penyambungan `useCartStore` ke API keranjang server menyusul di 6.6 → selesai di 6.6 CP3 (lihat catatan 6.6).
  - Keranjang akun (C-12, FR-04, BR-04): hanya pelanggan login (tamu 401, staf/owner 403), disimpan di
    `carts.user_id` + `cart_items`; keranjang tamu tetap di localStorage (`carts.session_token` tidak dipakai).
    `PUT` mengganti seluruh isi; `merge` menggabung item tamu dengan aturan identitas yang sama dengan client
    (`savedCartRules.service.js` ↔ `utils/rules/cart.js`). Satu transaksi; baris `users` dikunci `FOR UPDATE`.
    Harga tidak disimpan — tampilan & harga tetap dari `POST /api/cart` (kontrak tidak berubah).
    Baris dilewati (dikembalikan di `skipped`): produk tidak ada, varian bukan milik produk, desain bukan milik
    pelanggan setelah klaim. Produk/varian nonaktif, desain kedaluwarsa, jumlah > 99, > 50 baris tetap disimpan dan
    ditandai `POST /api/cart`. Ditolak 400: > 100 baris setelah digabung, jumlah > batas INT kolom.
    Desain tamu diklaim hanya bila `design_token` sah, belum pernah dipesan, dan `user_id` masih NULL
    (`selectClaimableGuestDesignIds()` + kunci desain + `updateMany` bersyarat). Mode mock: keranjang akun = key
    localStorage pelanggan, tanpa cek token (sama dengan catatan desain di bawah).
    Catatan untuk 6.6: `cart_item_id` dibuat ulang setiap simpan (hapus + buat), jadi store perlu memakai id dari
    respons terakhir. **Direvisi di 6.6 CP3 (disetujui): id lokal milik klien dan TIDAK diganti id hasil PUT.** Alasan:
    server tidak memakai `cart_item_id` untuk operasi apa pun (PUT mengganti seluruh isi; `POST /api/orders` hanya
    mewajibkan id unik), sedangkan mengganti id setelah setiap PUT membuat `removeOrderedItems` (pengurangan baris yang
    dipesan per `cart_item_id`) salah sasaran bila simpan selesai di tengah checkout (temuan G2). Id dari server hanya
    dipakai untuk baris yang baru muncul dari GET/merge. Diuji di MySQL 8 sementara (21 skenario, termasuk merge & klaim
    bersamaan) dan browser mode mock.
  - Notifikasi (C-24): hanya baca & tandai dibaca milik pelanggan login (staf/owner 403); milik pelanggan lain → 404
    (sama dengan tidak ada); tandai dibaca idempoten; respons `{ items, unread, today_key }` sesuai
    `client/src/services/notificationService.js`. Pembuatan notifikasi saat status berubah tetap Step 6.5.
    Diuji di MySQL 8 (container sementara, migrasi + seed) dan browser mode API.
  - **Ditunda ke Step 6.4** (hasil audit; frontend AD-04 sudah memanggil, server belum punya rute → 404
    "Endpoint tidak ditemukan"): `PATCH /api/admin/orders/:no/status` (ubah status, mis. Dikonfirmasi → Sedang
    Disiapkan), `POST /api/admin/orders/:no/verify-pickup`, `PATCH /api/admin/orders/:no/mark-paid`.
    → Selesai di Step 6.4.2 (lihat catatan 6.4).
  - Ulasan (C-10, C-19): hanya item pesanan Selesai milik pelanggan, satu ulasan per item (UNIQUE
    `reviews.order_item_id`; P2002 → 409), rating bulat 1–5, tag dari daftar client (ganda digabung), komentar ≤ kolom
    TEXT; bonus `review_bonus` = `store_settings.review_bonus_points` dengan `review_id`, satu transaksi. Foto: multipart
    `photos` (maks. 3) + JSON `review`, aturan sama dengan foto custom cake (JPG/PNG/WebP dari isi file, 5 MB, nama acak,
    `utils/photoStorage.js`), disimpan di `uploads/reviews/` dan disajikan `/uploads/reviews/…`; data URL di JSON ditolak.
    File ditulis di luar transaksi dan dihapus bila penyimpanan gagal. Diuji di MySQL 8 sementara lewat HTTP
    (49 skenario: validasi isian & file, ulasan ganda & bersamaan, gagal tulis disk, tanpa file yatim) dan browser
    mode API (form C-19 + 1 foto → multipart 201). Pesanan Selesai disiapkan langsung di DB karena ubah status admin
    baru ada di 6.4.
  - Pesanan: harga/diskon/ongkir/total dihitung ulang di server. Efek saat DIBUAT (TF-12, sama dengan mock): stok
    ready hari ini, klaim voucher + kuota −1, poin `redeem`, riwayat status; dikembalikan saat batal (poin `refund`,
    lunas → `refunded`, pembayaran belum lunas → `failed`). Satu transaksi; baris pengguna/desain/pesanan dikunci
    `FOR UPDATE`, stok & kuota memakai UPDATE bersyarat. Diuji di MySQL 8 sementara lewat HTTP (56 skenario: validasi,
    stok termasuk 3 pesanan bersamaan, total + ongkir + voucher + poin, Bayar di Toko, kepemilikan, desain sekali
    pakai, batal mengembalikan stok/voucher/poin) dan browser mode API (Keranjang → Checkout → QRIS → Bayar).
    Klaim voucher pelanggan (`user_vouchers`) belum punya endpoint maupun pemanggil di frontend; uji memakai data DB.
  - Belum ada job `autoCancelOrders` (6.5): pembayaran yang lewat `expired_at` ditolak (simulasi & ganti metode)
    tetapi pesanan tetap Menunggu Pembayaran sampai job dibuat. Ganti ke Bayar di Toko mempertahankan `expired_at`
    awal — job BR-07 perlu memakai jam tutup tanggal siap. Notifikasi status (SPEC §4) belum ditulis (6.5).
  - Profil (C-20): frontend memakai `PATCH` (PUT juga diterima); respons = `publicUser` (bentuk user sesi login).
    Aturan nama/email/HP/kata sandi sama dengan registrasi server. Ganti kata sandi wajib kata sandi saat ini;
    token yang sudah terbit tetap berlaku sampai kedaluwarsa (JWT tanpa pencabutan — tidak ada kolom di SPEC §8).
  - Alamat (C-22): tepat satu alamat utama per pelanggan (alamat pertama otomatis utama; utama dihapus → id terkecil
    yang tersisa). Alamat yang sudah dirujuk pesanan **tidak bisa dihapus** (409) karena FK `orders.address_id` RESTRICT
    (lihat catatan 6.1) — tetap bisa diubah; pesanan memakai `delivery_address_snapshot`.
  Uji server tanpa MySQL: `cd server && npm test` (Prisma dipalsukan).
  - Aturan eksplisit SPEC yang dipakai: custom cake ≥ H+3 dan pre-order ≥ H-1 dengan batas jam pesan (BR-02),
    catatan item ≤ 255 karakter (SPEC §8), batas jam pre-order 17.00 (SPEC §10, OI-04). "Hari ini" selalu WIB
    (Asia/Jakarta) di server (`server/src/utils/jakartaDate.js`).
  - **Asumsi prototype (bukan persyaratan dokumen)**, nilainya sama di client & server:

    | Batas | Nilai | Client | Server |
    |---|---|---|---|
    | Tanggal pre-order paling lambat | hari ini + 13 (jendela 14 hari) | `constants/productDetail.js` `PREORDER_DATE_WINDOW_DAYS` | `utils/businessConstants.js` — di luar jendela: `date_out_of_range` |
    | Tanggal custom cake paling lambat | hari ini + 29 (jendela 30 hari) | `constants/customCake.js` `CUSTOM_CAKE_DATE_WINDOW_DAYS` | ditolak 400 saat desain disimpan |
    | Jumlah per baris keranjang | 99 unit | `constants/cart.js` `CART_LINE_MAX_QUANTITY` | baris ditandai `quantity_exceeds_limit` (tidak dipotong, request tidak gagal) |
    | Baris keranjang | 50 item berbeda | `constants/cart.js` `CART_MAX_LINES` (tambah item ditolak dengan pesan) | `exceeds_line_limit: true`, checkout diblokir; request > 100 item ditolak 400 |

  - Desain custom cake: desain milik pelanggan hanya untuk pemiliknya; desain tamu (`user_id` kosong) hanya dengan
    `design_token` HMAC-SHA256 yang dikembalikan `POST /api/custom-cake-designs` (tanpa kolom baru; kunci
    `DESIGN_TOKEN_SECRET` atau turunan `JWT_SECRET`). Kebijakan sekali pakai: desain yang pernah masuk pesanan tidak
    bisa dipakai lagi, termasuk bila pesanan dibatalkan. Desain dengan tanggal siap < H+3 ditolak (`design_expired`).
  - Satu `design_id` hanya boleh ada di **satu baris** keranjang/pesanan; jumlah > 1 pada baris itu boleh (kue identik).
    Baris kedua dengan desain yang sama (mis. catatan berbeda) ditandai `design_duplicate_line` dan tidak masuk subtotal;
    frontend menggabungkan item berdesain sama ke satu baris. Pembuatan pesanan nanti WAJIB memakai
    `findDuplicateDesignLines()` (`server/src/services/designAccess.service.js`) selain cek token & sekali pakai.
  - Foto referensi custom cake: `POST /api/custom-cake-designs` menerima multipart (`referencePhoto` + JSON `design`);
    JPG/PNG/WebP maks. 5 MB, tipe dicek dari isi file, nama file acak, disimpan lokal di `server/uploads/custom-cakes/`
    (atau `UPLOAD_DIR`) dan disajikan di `/uploads/custom-cakes/…` (URL relatif terhadap server API). File adalah
    satu-satunya sumber foto: field JSON `referencePhoto` (URL/path/data URL) ditolak 400. File ditulis di luar
    transaksi Prisma dan dihapus bila validasi data server/penyimpanan gagal. Frontend menampilkan path unggahan lewat
    `toUploadUrl()` (`services/apiClient.js`, origin dari `VITE_API_URL`; API relatif `/api` → path tetap relatif).
    Validasi body cart & custom cake memakai zod (`server/src/validators/`).
  - Pembatas laju pembuatan desain, **in-memory per proses** (hilang saat restart, tidak dibagi antar-instance,
    tanpa `trust proxy` sehingga pengguna di balik NAT berbagi kuota) — asumsi prototype, bukan solusi produksi:
    pembatas awal sebelum autentikasi 120 request/IP/15 menit (melindungi verifikasi JWT & query users; request
    401/403 ikut dihitung di sini), lalu pembatas utama 20 desain/IP/15 menit setelah autentikasi & cek peran
    (401/403 tidak menghabiskan kuota ini).
  - Validitas desain berbeda dari validitas jumlah: baris pertama dengan desain sah tetap "pemilik" desain walau
    jumlahnya > 99 (`quantity_exceeds_limit`); baris berikutnya dengan desain yang sama tetap `design_duplicate_line`.
  - Mode mock memeriksa kepemilikan, sekali pakai, dan kedaluwarsa desain dengan urutan yang sama dengan server
    (`utils/rules/cart.js` `checkCartDesign`), tetapi **tidak** memeriksa `design_token` (data mock hanya di perangkat
    ini, tanpa kunci server); token hanya ditegakkan di mode API.
  - Keterbatasan yang belum ditangani: bila proses server berhenti mendadak setelah foto ditulis tetapi sebelum
    transaksi selesai (atau penghapusan file gagal dan hanya dicatat di log), file yatim bisa tertinggal di
    `uploads/custom-cakes/` tanpa baris database. Perlu job pembersihan berkala (file tanpa referensi & berumur > N jam).
  - **Ditunda ke Step 6.4:** API pesanan admin (`GET /api/admin/orders/:orderNumber`) harus mengembalikan
    `design_spec` termasuk `reference_photo_url` sesuai kontrak frontend AD-04 (`components/admin/AdminOrderItems.jsx`,
    sudah memakai `toUploadUrl()`), lalu tampilan foto diuji di mode API. Saat ini foto referensi pada pesanan admin
    **belum** berfungsi end-to-end di mode API (hanya mode mock).
  - Ditunda (tanpa bukti dampak nyata): race kecil Best Sellers bila produk dinonaktifkan di antara dua query, dan
    pemecahan `cart.service.js` (> ±150 baris).
  - Sesi kedaluwarsa: 401 dengan `code: SESSION_INVALID` menghapus sesi lokal dan menampilkan notifikasi global
    (`SessionExpiredNotice`); endpoint tamu (keranjang, desain) diulang maksimal sekali tanpa token. 403 dan 401
    login gagal tidak menghapus sesi. Id produk tidak valid → 400 `code: INVALID_ID` (ditampilkan "tidak ditemukan").
  - Untuk Phase berikutnya (gabung keranjang setelah login): `selectClaimableGuestDesignIds()` di
    `server/src/services/designAccess.service.js` memilih desain tamu yang aman diklaim (token valid, belum dipesan);
    penulisan `user_id` dilakukan dengan `updateMany` bersyarat `user_id IS NULL`.
- 6.4 (berjalan per kelompok): 6.4.1 daftar & detail pesanan admin (PR #17, diselaraskan di 6.3).
  **Kelompok 1 — 6.4.2 aksi pesanan & 6.4.3 kalender produksi: selesai & terverifikasi** (commit `83e82ec`; branch
  disinkronkan dengan `main` setelah hotfix konkurensi Step 6.3 PR #19 digabung).
  - Endpoint (Staf & Owner, `auth` + `requireRole`): `PATCH /api/admin/orders/:no/status`
    (`{from, to, pickup_code?, courier_name?}` → `{order_number, order_status, points_awarded}`),
    `POST /api/admin/orders/:no/verify-pickup` (`{pickup_code}` → `{valid: true}`, tanpa menulis data),
    `PATCH /api/admin/orders/:no/mark-paid` (→ `{order_number, payment_status, paid_at}`),
    `GET /api/admin/calendar?month=YYYY-MM&date=YYYY-MM-DD` (→ `{month_key, today_key, weeks, counts, selected}`).
    Kontrak & pesan = mock `adminOrderWrites.js` / `productionViews.js`; aturan diport ke
    `services/adminOrderRules.service.js` dan `services/productionRules.service.js`.
  - Aturan: status berurutan (pickup → Siap Diambil, delivery → Dalam Pengiriman); Menunggu Pembayaran & status final
    ditolak; `from` ≠ status terbaru → STALE; kurir wajib ≤ 100 karakter (disimpan di `courier_name` + catatan
    riwayat); Selesai wajib lunas (Bayar di Toko: tandai lunas dulu) dan pickup wajib kode cocok (dinormalisasi, cek
    ulang saat simpan); tandai lunas hanya Bayar di Toko belum lunas saat Siap Diambil (`orders.payment_status` +
    semua baris `payments`: `paid`, `paid_at`, `amount` = total). Setiap ubah status menulis `order_status_histories`
    (`changed_by` = admin). BR-09: poin `earn` = floor(total / `earn_amount_per_point`) saat Selesai, sekali per
    pesanan. Kode pickup tidak pernah dikirim (UC-21). HTTP: isian salah 400, status pesanan tidak memungkinkan 409,
    tidak ada 404, nomor tidak valid 400 `INVALID_ID`. Notifikasi status/poin **tidak** dibuat (Step 6.5).
  - Konsistensi: satu transaksi; kunci `SELECT … WHERE order_number = ? FOR UPDATE` **harus menjadi pembacaan pertama**
    transaksi. Di InnoDB REPEATABLE READ snapshot dibuat oleh SELECT biasa pertama; pola "baca → FOR UPDATE → baca ulang"
    tetap membaca data lama (uji MySQL: 9 dari 10 request Selesai bersamaan lolos sebelum diperbaiki).
  - Kalender: item pre-order & custom dari pesanan Dikonfirmasi s.d. Selesai, per `orders.ready_date` (BR-03), query
    dibatasi rentang grid; bulan/tanggal kosong → hari ini (WIB); tanggal di luar bulan → hari ini/tgl 1 (sama dengan
    mock). Berbeda dari mock: bulan/tanggal tidak sah → 400 (mock menghitung bulan apa pun); tahun dibatasi 1000–9999
    (rentang kolom DATE MySQL) dan grid Desember 9999 ditolak.
  - Uji: `server/tests/adminOrderActionRules.test.js`, `adminOrderActionsRoute.test.js`, `adminCalendarRoute.test.js`
    (Prisma dipalsukan; `tests/helpers/whereMatch.js` + operator `lte`). MySQL 8 sementara (Docker) lewat HTTP: 13
    skenario (auth/peran, alur pickup Bayar di Toko & delivery online, basi, 10 request bersamaan untuk Selesai,
    tandai lunas, dan Mulai Disiapkan, rollback dengan trigger gagal, 404/400, detail & daftar 6.4.1, poin `/me/points`,
    kalender). Sebelum hotfix: 12/13 (admin ubah status vs pelanggan batal gagal, lihat temuan di bawah). **Setelah
    sinkronisasi dengan `main` (hotfix PR #19): 13/13 lulus.** Uji konkurensi ulang 30 putaran per skenario di branch
    yang sama: admin "Mulai Disiapkan" vs pelanggan batal (urutan kirim bergantian) → selalu tepat satu 200, kedua
    pemenang terjadi (admin 16×, batal 14×), refund poin 0 bila admin menang dan 1 bila batal menang; batal bersamaan,
    simulasi lunas/ganti metode vs batal, dan rollback — 8/8 skenario lulus. Browser mode API (1440 & 390 px): AD-04
    ubah status → verifikasi kode → tandai lunas → Selesai (+102 poin) dan AD-05 kalender, tanpa error halaman.
  - **Temuan Step 6.3 — sudah diperbaiki (PR #19, `fix/step-6.3-order-concurrency`, digabung ke `main`):**
    `cancelMyOrder` (`services/orderActions.service.js`) dan `lockPendingOrder` (`services/payment.service.js`) membaca
    pesanan sebelum `FOR UPDATE`. Di MySQL 8: 3 batal bersamaan oleh pelanggan → 3 × 200 dan **3 transaksi refund poin**
    (10/10 putaran); admin "Mulai Disiapkan" + pelanggan batal bersamaan → keduanya 200, pesanan berakhir Dibatalkan
    dengan riwayat `sedang_disiapkan,dibatalkan`. Perbaikan: `order.service.js` `lockMyOrder` (kunci = pembacaan
    pertama transaksi) dipakai keduanya; audit transaksi lain tidak menemukan pola yang sama.
  - Belum diverifikasi: foto referensi custom cake di AD-04 mode API (seed tanpa foto); notifikasi (6.5).
  **Kelompok 2 — 6.4.4 AD-06 produk & opsi custom cake, 6.4.5 AD-07 stok harian & bahan baku: selesai & terverifikasi**
  (commit `00be46a` AD-06, `4f51200` AD-07; branch disinkronkan dengan `main` setelah hotfix nomor pesanan PR #20).
  Verifikasi setelah sinkronisasi: server 377/377, client 142/142, build & lint lulus; MySQL 8 lewat HTTP — AD-07 18/18
  dengan 8 checkout bersamaan, nomor pesanan 4/8/12 checkout bersamaan × 20 putaran semua 201 tanpa nomor ganda,
  AD-06 10/10, Kelompok 1 13/13, hotfix #19 8/8 (admin vs batal: admin 17×, batal 13×); tanpa deadlock, tanpa bentrok
  nomor pesanan, tanpa HTTP 500 di luar skenario rollback yang disengaja.
  - Endpoint (Staf & Owner): `GET|POST /api/admin/products`, `GET|PUT /api/admin/products/:id`,
    `PATCH /api/admin/products/:id/active`, `GET|POST /api/admin/custom-options`, `PUT /api/admin/custom-options/:id`,
    `PATCH /api/admin/custom-options/:id/active`, `GET|PUT /api/admin/stocks/today`, `GET|POST /api/admin/raw-materials`,
    `PUT /api/admin/raw-materials/:id`, `POST /api/admin/raw-materials/:id/stock-in`. POST 201; GET/PUT/PATCH 200; produk/
    opsi/bahan tidak ada 404 (mock produk mengembalikan `null` — penyesuaian frontend di 6.6); id tidak sah 400 `INVALID_ID`.
    Kontrak & pesan = mock `adminCatalogViews/Writes.js`, `stockAdmin.js`; aturan diport ke
    `services/adminCatalogRules.service.js` dan `services/stockRules.service.js`.
  - `fieldErrors`: 400 validasi form membawa `{ message, fieldErrors }` dengan kunci mock (produk: `name`, `category_id`,
    `price`, `lead_time_days`, `variants[i]`, `variantsGeneral`, `is_active`, `photos`; stok harian: `product_id`; bahan:
    `name`, `unit`, `stock`, `min_stock`). `errorHandler` hanya menambahkannya bila error membawanya.
  - Foto produk: JSON tanpa foto baru, atau multipart (`photos` maks. 5 + JSON `product`). `photos` =
    `[{ image_id } | { file_index }]`, urutan = `sort_order`; image_id wajib milik produk, tanpa ganda, setiap file
    dirujuk tepat sekali, total ≤ 5, data URL ditolak; PUT tanpa `photos` → foto lama tetap. Penyimpanan memakai ulang
    `utils/photoStorage.js` (JPG/PNG/WebP dari isi file, 5 MB, nama acak) di `uploads/products/`, disajikan
    `/uploads/products/…`; file baru dihapus bila gagal, file unggahan yang dilepas dihapus setelah commit; aset
    `/images/…` tidak disentuh.
  - Konkurensi tanpa ubah schema: semua transaksi master data (produk, opsi, bahan, rencana stok) mengunci baris
    `store_settings` (satu baris, PK) sebagai pembacaan pertama → nama opsi per kelompok & nama bahan unik, satu produk
    custom aktif, dan ≥ 1 opsi aktif per kelompok tetap benar walau bersamaan (kontrol negatif: tanpa kunci ketiganya gagal
    di putaran pertama). Rencana stok: baris hari ini dibuat/dikunci `INSERT … ON DUPLICATE KEY UPDATE` + `FOR UPDATE`
    urut product_id naik (sama dengan checkout), validasi rencana ≥ terjual memakai nilai terkunci. Stok masuk: baris bahan
    dikunci lalu `stock + qty` dihitung DECIMAL di MySQL. Batas stok masuk dihitung dalam sen (tepat di 99.999.999,99).
  - Uji: `server/tests/adminCatalogRules.test.js`, `adminProductRoute.test.js`, `adminCustomOptionRoute.test.js`,
    `stockRules.test.js`, `adminStockRoute.test.js` (Prisma dipalsukan, `tests/helpers/catalogDb.js`) — server 375/375.
    MySQL 8 sementara lewat HTTP, 30 putaran untuk konkurensi: AD-06 10/10 (auth, data seed, efek ke katalog & builder
    pelanggan, multipart & file tersaji, validasi, rollback trigger, aktivasi custom bersamaan, nama opsi ganda bersamaan,
    opsi aktif terakhir bersamaan); AD-07 18/18 dengan checkout sungguhan `POST /api/orders` (baris stok belum ada, admin
    turunkan rencana vs checkout — admin ditolak 16× / tersimpan 14×, terjual ≤ rencana, tanpa deadlock; dua admin membuat
    baris yang sama; nama bahan ganda; 10 stok masuk bersamaan tepat +1,00; batas & rollback). Jam server uji digeser ke
    pukul 09.00 WIB lewat preload khusus uji agar slot pickup hari ini tersedia. Regresi: Kelompok 1 13/13, hotfix 8/8.
    Browser mode API (1440 & 390 px): AD-06 daftar, ubah harga (PUT JSON), toggle aktif, tab opsi; AD-07 simpan rencana,
    validasi client rencana < terjual, catat stok masuk — tanpa error halaman.
  - Perbaikan hasil review akhir (dasar tipe kolom SPEC §8, tambahan server — mock belum memeriksanya): harga produk &
    harga tambahan varian/opsi maks. 2 angka desimal (DECIMAL(12,2) MySQL membulatkan diam-diam: 0,004 → 0,00 sehingga
    "harga > 0" bisa dilanggar) → 400 `Maksimal 2 angka desimal`; deskripsi & komposisi produk maks. 65.535 byte UTF-8
    (kolom TEXT; sebelumnya > batas → 500 "Data too long") → 400 `fieldErrors.description` / `ingredients`. Berlaku
    untuk JSON & multipart; kosong/null tetap sah.
  - Keterbatasan (menunggu 6.6): form AD-06 masih mengirim foto baru sebagai data URL (ditolak server) dan `ProductImage`
    belum memakai `toUploadUrl()`, jadi unggah/tampil foto `/uploads/products/…` di browser belum bisa diuji (file diverifikasi
    lewat URL server); `apiClient` belum meneruskan `fieldErrors` (halaman hanya menampilkan pesan pertama).
  - Bahan baku — perlindungan stok masuk (hasil audit): field stok form adalah "Stok saat ini — untuk koreksi hasil
    hitung stok" (FR-32 "menyimpan stok"), sehingga dengan kontrak awal PUT menulis stok absolut dan stok masuk yang
    commit setelah form dibuka tertimpa (MySQL: hilang di 29/30 putaran). Aturan final PUT `/api/admin/raw-materials/:id`:
    · edit informasi (nama, satuan, minimum) — `stock` tidak dikirim, sama dengan `expected_stock`, atau sama dengan stok
      database → kolom stock TIDAK ditulis (nilai terbaru dipakai);
    · koreksi stok absolut (`stock` berbeda) → `expected_stock` wajib: tanpa expected → 400, expected ≠ stok database →
      409, keduanya `fieldErrors.stock`; request tanpa expected tidak pernah mengubah stok secara absolut;
    · PUT mengunci baris bahan `FOR UPDATE` (setelah kunci master data) sebelum membaca, sama dengan stok masuk.
    MySQL 30 putaran: edit nama + 5 stok masuk dan edit satuan (tanpa `stock`) + 5 stok masuk → selalu 15,00; koreksi vs
    stok masuk → 9,00 (koreksi dulu) atau 409 + 11,00; form lama (stock tanpa expected) + stok masuk → 200 atau 400,
    stok tidak pernah tertimpa; 10 stok masuk + 3 edit informasi → tepat +5,00. **Step 6.6: form AD-07 mengirim
    `expected_stock` (stok saat form dibuka); edit tanpa koreksi boleh tidak mengirim `stock`.**
  - **Temuan Step 6.3 — sudah diperbaiki (PR #20, `fix/step-6.3-order-number`, digabung ke `main`):** ≥ 4 checkout bersamaan oleh pelanggan berbeda pada hari
    yang sama → sebagian 500 (`orders_order_number_key`, P2002): semua request menghitung nomor urut yang sama dan retry
    (3×) juga serempak. MySQL 8, 10 putaran: 2–3 bersamaan selalu 201; 4 → 1 × 500; 8 → 5 × 500. Uji AD-07 memakai
    3 checkout bersamaan sebelum hotfix digabung (setelah sinkronisasi diuji ulang dengan 8). Perbaikan: penomoran diserialkan dengan kunci baris `store_settings` di checkout
    (setelah kunci pengguna, sebelum desain & stok — urutan sama dengan transaksi admin); 4/8/12 bersamaan × 20 putaran
    → semua 201, nomor unik & berurutan. Diuji bersama Kelompok 2 (worktree sementara): AD-07 dengan 8 checkout 15/15,
    AD-06 10/10, hotfix #19 8/8, Kelompok 1 13/13, tanpa deadlock.
  **Kelompok 3 — 6.4.6 AD-02 Dashboard: selesai** (commit `5300bf9`, branch `feat/step-6.4-admin-api-groups-3-4`).
  **6.4.7 AD-08: selesai** (commit `e39b5be`). **6.4.8 AD-10: selesai** (commit `2532a10`). **Kelompok 4 — 6.4.9 AD-09:
  selesai** (commit `39d4081`; perbaikan klaim voucher basi hasil audit di commit `6890692`). 6.4.10 AD-11: butir di
  bawah. Promo pesanan besar (minimum quantity, diskon bertingkat — saran dosen "Mini ERP Bakery") **tidak ada di
  dokumen sumber** dan butuh kolom baru → diajukan sebagai CR-02 terpisah; schema & kontrak API tidak diubah sebelum
  CR-02 disetujui.
  - Endpoint: `GET /api/admin/dashboard` — **hanya Owner** (Staf 403, SPEC §2). Kontrak = mock
    `services/dashboardService.js`: `{todayKey, kpi{revenueToday, revenueChange, ordersToday, needsProcessing,
    rating{average,count}}, salesChart, statusCounts, totalOrders, recentOrders, bestSellers, lowStock}`. Tanpa input,
    jadi tanpa skema zod; "hari ini" = WIB.
  - Aturan murni `services/salesRules.service.js` (port `utils/rules/sales.js`, dipakai lagi AD-08): penjualan = lunas &
    tidak dibatalkan per tanggal WIB `created_at`, dijumlah dalam sen; 8 hari diambil (hari pertama hanya pembanding omzet
    kemarin). Pesanan hari ini = semua status (sama dengan mock). Perlu diproses & donut dari satu `groupBy`. Rating =
    SUM/COUNT ulasan tidak disembunyikan, 1 desimal. Pesanan terbaru = baris AD-03 (`toAdminOrderRow`).
  - **Snapshot baca (hasil audit konsistensi):** versi awal menjalankan 7 bagian paralel tanpa transaksi — ±21 statement
    autocommit di hingga 7 koneksi pool (relasi `include` & produk terlaris = SELECT terpisah), masing-masing dengan read
    view sendiri, sehingga satu respons bisa berisi angka dari waktu berbeda (mis. "Perlu Diproses" sudah naik, omzet
    belum). Kini `services/readSnapshot.service.js` `runInReadSnapshot()` = transaksi interaktif Prisma
    `isolationLevel: RepeatableRead` (maxWait 5 s, timeout 10 s); semua query Dashboard berjalan **berurutan lewat `tx`**,
    termasuk produk terlaris (`getBestSellers(query, now, db)`, `getSalesTotals(…, db)`, `getProductRatings(…, db)` —
    parameter `db` opsional, default Prisma global), dengan satu `now`. Consistent read InnoDB: satu read view untuk semua
    SELECT, tanpa kunci baris (tanpa FOR UPDATE/FOR SHARE), tidak menahan checkout/pembayaran. Bukan READ COMMITTED
    (read view per statement) dan bukan SERIALIZABLE (SELECT menjadi locking read). Helper dipakai lagi oleh AD-08.
  - **Keputusan 6.4.6 — produk terlaris** memakai aturan server `GET /api/products/best-sellers` (produk nonaktif
    dikecualikan, posisinya diisi produk berikutnya). Mock `computeBestSellers` masih ikut menghitung produk nonaktif —
    disesuaikan/diterima di Step 6.6.
  - **Keputusan 6.4.6 — stok menipis** = bahan baku `stock ≤ min_stock` (FR-32, sama dengan mock & AD-07). **Berbeda dari
    traceability BR-018** (PDF: AD-02 ↔ `orders, order_items, reviews, daily_stocks`): `daily_stocks` hanya punya
    `qty_planned`/`qty_sold` tanpa batas minimum, sehingga "stok menipis" tidak bisa didefinisikan dari tabel itu tanpa
    menambah kolom (dilarang SPEC §8); FR-27 & UI/UX Spec AD-02 ("peringatan stok menipis", aksi "membuka stok")
    dipenuhi oleh bahan baku dengan batas minimum.
  - Perubahan kecil pada fitur selesai (kompatibel, tanpa ubah perilaku): `adminOrder.service.js` mengekspor
    `ADMIN_ORDER_ROW_INCLUDE` & `toAdminOrderRow` (include diekstrak dari `getOrders`); `product.service.js`
    `getBestSellers(query, now = new Date(), db = prisma)`, `productView.service.js` `getSalesTotals(start, end, db)` &
    `getProductRatings(ids, db)` — parameter opsional; pemanggil lain (Beranda, katalog, wishlist, AD-06) tidak berubah.
  - **Koreksi klaim uji sebelumnya:** "5 checkout + 20 Dashboard bersamaan … tiap snapshot konsisten" tidak membuktikan
    konsistensi. Pemeriksaannya (`totalOrders = Σ statusCounts`, perlu diproses = dikonfirmasi + disiapkan) berasal dari
    satu `groupBy` sehingga tidak mungkin gagal, dan checkout belum lunas tidak menyentuh omzet; uji itu hanya
    membuktikan tanpa error/500/deadlock. Diganti uji konsistensi silang di bawah.
  - Uji: `server/tests/salesRules.test.js`, `adminDashboardRoute.test.js` (Prisma dipalsukan; `$transaction` palsu
    mencatat opsi, model Prisma global dipasang sebagai penjaga yang gagal bila dipakai, klien `tx` mendeteksi query
    tumpang tindih) — server 400/400 (baseline 382 + 18). Sensitivitas: service versi lama → 10 test gagal; varian `tx` +
    `Promise.all` → hanya test "berurutan" gagal.
  - MySQL 8 sementara (Docker, InnoDB untuk 30 tabel, default REPEATABLE-READ, migrasi + seed `SEED_ANCHOR_DATE` = hari
    ini) lewat HTTP:
    · General log satu request: baru = `SET TRANSACTION ISOLATION LEVEL REPEATABLE READ`, `BEGIN`, 21 SELECT di **satu**
      koneksi, `COMMIT`; lama = SELECT autocommit di 7 koneksi. Keduanya tanpa locking read.
    · **Konsistensi saat pelunasan bersamaan** (5 putaran × 30 pesanan pre-order identik dilunasi berurutan lewat
      `simulate-paid`, 8 pekerja Dashboard terus-menerus; invarian per respons dengan k = jumlah lunas dari omzet:
      dikonfirmasi, menunggu pembayaran, perlu diproses, transaksi grafik hari ini, total/pesanan hari ini, jumlah lunas
      di Pesanan Terbaru, terjual di Produk Terlaris). **Kontrol negatif (implementasi lama): 158 dari 1.244 respons
      melanggar** (dikonfirmasi/menunggu/perlu diproses 112, terlaris 97, pesanan terbaru 22). **Implementasi baru: 0 dari
      715.**
    · Latensi (bergantian, data sama, 4 vCPU): diam p50 35 ms / p95 46 ms (lama 23/30 — query kini berurutan); 8 request
      paralel p50 96 / p95 117 ms (lama 87/103). Pool: satu request memakai 1 koneksi selama ±35 ms (lama hingga 7
      koneksi bersamaan, pool default Prisma = 2 × CPU + 1).
    · Skenario fungsional 10/10 (setiap angka = SQL independen): auth/peran, data seed, checkout sungguhan, simulasi
      lunas, batal oleh pelanggan, ulasan disembunyikan, stok bahan = minimum lalu stok masuk AD-07, produk terlaris
      dinonaktifkan lewat AD-06, batas hari WIB 23.59/00.00, 5 checkout + 20 Dashboard bersamaan (hanya bukti tanpa 500).
    · Regresi: 22 endpoint (best sellers berbagai `limit` termasuk 400, fresh-today, katalog, detail & ulasan produk,
      kategori, wishlist, daftar & detail AD-03/AD-04, produk AD-06, kalender) **identik dengan `main`** (server `HEAD`
      dan versi ini pada data yang sama); best sellers Beranda = Dashboard; 5 baris pertama AD-03 = Pesanan Terbaru.
  - Browser mode API (1440 & 390 px): login Owner → Dashboard tanpa error halaman/konsol, semua panel terisi; Staf yang
    membuka `/admin/dashboard` diarahkan ke Pesanan.
  **6.4.7 AD-08 Laporan Penjualan (FR-33 · UC-27 · UC-28 · A-08 · BR-019)**
  - Endpoint: `GET /api/admin/reports/sales?period=harian|mingguan|bulanan|rentang&from=YYYY-MM-DD&to=YYYY-MM-DD` —
    **hanya Owner** (SPEC §2 "laporan & ekspor"; Staf 403). Kontrak = mock `services/reportService.js` /
    `mock/reportViews.js`: `{todayKey, store_name, period, from, to, kpi{revenue, transactions, average, itemsSold}, daily,
    bestSellers, paymentMethods, transactions}`. **Tidak ada endpoint ekspor**: Export Excel/PDF (UC-28, A-08) dibuat di
    peramban dari respons yang sama (`client/utils/reportExport.js`), jadi isi file = isi layar.
  - Periode (asumsi prototype dari client `constants/report.js`, dipindah ke `utils/businessConstants.js`): harian = hari
    ini, mingguan = 7 hari terakhir (default bila `period` kosong), bulanan = bulan berjalan s.d. hari ini, rentang = maks.
    92 hari dan tidak melewati hari ini; tanggal = WIB `created_at`. Validasi: zod `validators/adminReport.validator.js`
    (periode tidak dikenal/ganda → 400 "Periode laporan tidak valid." — **berbeda dari mock** yang diam-diam memakai
    mingguan), aturan rentang di `services/reportRules.service.js` dengan pesan mock (tanggal tidak sah termasuk
    2026-02-30, mulai > selesai, melewati hari ini, > 92 hari → 400). Validasi dilakukan sebelum transaksi dibuka;
    `from`/`to` diabaikan untuk periode selain rentang (sama dengan mock).
  - Aturan murni `services/reportRules.service.js` (port `utils/rules/report.js`, memakai `isSalesOrder` &
    `aggregateDailySales` dari `salesRules.service.js`): transaksi = lunas & tidak dibatalkan; rupiah dijumlah dalam sen;
    rata-rata dibulatkan ke rupiah; metode = pembayaran terbaru (cadangan `payment_option` bila tidak ada baris payments),
    nama/kelompok dari `payment_methods`; terlaris urut jumlah lalu id numerik (5); transaksi terbaru dulu (seri waktu →
    id terbesar). **Keputusan 6.4.7 — produk terlaris laporan menyertakan produk yang kini nonaktif** (penjualan
    historis, sama dengan mock, dan jumlahnya tetap cocok dengan "Produk Terjual"), berbeda dari Dashboard/Beranda.
  - Snapshot: `services/salesReport.service.js` memakai `runInReadSnapshot` (REPEATABLE READ); urutan query lewat `tx`:
    nama toko, metode bayar, pesanan penjualan (+ relasi user, pembayaran terbaru, item), nama produk. Semua bagian
    laporan dihitung dari SATU hasil query pesanan, jadi omzet = Σ per hari = Σ metode = Σ tabel. Tanpa locking read.
  - Keterbatasan (tanpa ubah schema): `orders.created_at` tidak ber-index → filter rentang memindai tabel `orders`
    (sama dengan AD-02/AD-03); tabel transaksi dikirim lengkap (paginasi di client, sama dengan mock). Jam di kolom
    "Tanggal" diformat client dengan zona waktu peramban (uji browser UTC menampilkan 03.43 untuk 10.43 WIB) — Step 6.6.
  - Uji: `server/tests/reportRules.test.js` (7), `adminReportRoute.test.js` (8; penjaga Prisma global, `$transaction`
    palsu mencatat isolation level, deteksi query tumpang tindih) — server 415/415. Sensitivitas: nama produk lewat
    Prisma global → 6 test gagal; `Promise.all` di dalam transaksi → test "berurutan" gagal.
  - MySQL 8 sementara (Docker, InnoDB 30 tabel) lewat HTTP:
    · General log satu request: `SET TRANSACTION ISOLATION LEVEL REPEATABLE READ`, `BEGIN`, 7 SELECT (termasuk relasi users,
      payments, order_items) di satu koneksi, `COMMIT`; tanpa locking read.
    · Fungsional 10/10, setiap bagian (KPI, per hari, terlaris, metode, transaksi) = SQL independen untuk 5 periode
      (harian, mingguan, bulanan, rentang 92 hari, rentang lampau): hak akses (tamu 401, pelanggan/Staf 403), default &
      400 dengan pesan mock, rentang kosong, batas 23.59.59/00.00 WIB, Bayar di Toko lewat alur AD-04 (disiapkan → siap
      diambil → tandai lunas → metode "Bayar di Toko"), online simulasi lunas lalu batal pelanggan (keluar), produk
      dinonaktifkan via AD-06 (tetap di laporan, hilang dari Dashboard), omzet harian & 7 hari = Dashboard AD-02.
    · Konsistensi saat pelunasan bersamaan (5 putaran × 30 pelunasan, 8 pekerja laporan harian; 10 invarian: KPI = Σ per
      hari = Σ metode = Σ tabel, omzet = baseline + k·T, produk terjual, k pesanan terlama di tabel, QRIS, terlaris):
      **implementasi 0 dari 1.185 respons**. Kontrol negatif buatan (KPI dari `order.aggregate` terpisah di luar snapshot;
      identik saat diam) **1.084 dari 1.087 respons melanggar** — uji mampu mendeteksi angka antarbagian yang tidak cocok.
    · Latensi diam (311 pesanan, 4 vCPU): harian p50 37 ms, mingguan 38 ms, rentang 92 hari 40 ms (p95 ≤ 50 ms).
    · Regresi: 30 endpoint (termasuk Dashboard Owner/Staf/tamu, Beranda, katalog, AD-03/04/05/06/07, checkout context
      dengan `now` dinormalisasi) **identik dengan commit `5300bf9`** pada data yang sama; AD-02 fungsional 10/10 dan
      konsistensi AD-02 0 dari 411 respons.
  - Browser mode API (1440 & 390 px): Owner → Laporan harian/mingguan/bulanan/rentang (semua dari API, 200), Export Excel
    (.xlsx, omzet di file = layar) & Export PDF terunduh, tanpa error halaman/konsol; Staf yang membuka `/admin/laporan`
    diarahkan ke Pesanan.
  **6.4.8 AD-10 Pelanggan & Ulasan (FR-35 · UC-25 · A-10 · BR-021 · BR-11)**
  - Endpoint (Staf & Owner, SPEC §2; pelanggan 403, tamu 401): `GET /api/admin/customers`, `GET /api/admin/reviews?rating=
    semua|1..5`, `PUT /api/admin/reviews/:id/reply {admin_reply}`, `PATCH /api/admin/reviews/:id/hidden {is_hidden}`.
    Kontrak = mock `services/adminCustomerService.js` / `mock/customerAdmin.js`; aturan diport ke
    `services/adminCustomerRules.service.js`, validasi zod `validators/adminCustomer.validator.js` (id via
    `validateIdParam` yang kini diekspor `adminCatalog.validator.js` → 400 `INVALID_ID`).
  - Pelanggan: hanya role customer (termasuk akun nonaktif); total pesanan = tidak dibatalkan; total belanja = lunas &
    tidak dibatalkan (sama dengan AD-02/AD-08); level = poin earn + review_bonus positif tahun kalender WIB berjalan
    (TF-11) dengan ambang `store_settings` (memakai ulang `loyaltyRules.service.js`); pesanan terakhir = pesanan terbaru
    apa pun statusnya; urut pesanan terakhir ↓, nama, id. Agregat dihitung MySQL (`groupBy`), tanpa memuat semua
    pesanan; kata sandi/google_id tidak pernah dikirim; pencarian di client (sama dengan mock).
  - Ulasan: admin melihat semua (termasuk tersembunyi), terbaru lalu id ↓, ringkasan `{total, hidden, unreplied}` dari
    semua ulasan; foto = path unggahan (sama dengan endpoint ulasan pelanggan). Balasan di-trim, wajib, maks. 500
    karakter (asumsi client `ADMIN_REPLY_MAX`); `is_hidden` = nilai tujuan (idempoten). Efek ke web pelanggan memakai
    kode 6.3 yang sudah ada: balasan tampil di C-09/C-10; ulasan tersembunyi tidak tampil & tidak dihitung di rating
    produk maupun rating Dashboard. Ulasan tidak dihapus; bonus poin ulasan tidak berubah. Berbeda dari mock (lebih
    ketat): rating tidak dikenal → 400, `is_hidden` wajib boolean, `admin_reply` wajib teks.
  - Konsistensi: daftar pelanggan & daftar ulasan memakai `runInReadSnapshot` (REPEATABLE READ, query berurutan lewat
    `tx`); balas/sembunyikan = `updateMany` satu baris (tidak ada → 404) lalu baca ulang dalam satu transaksi, tanpa
    locking read. Balasan bersamaan → yang terakhir menang (sama dengan mock; form tidak membawa nilai awal).
  - Uji: `server/tests/adminCustomerRules.test.js` (4), `adminCustomerRoute.test.js` (5), `adminReviewRoute.test.js` (7)
    — server 431/431. Sensitivitas: satu `groupBy` lewat Prisma global → 5 test gagal; tanpa batas 500 karakter → 2 gagal.
  - MySQL 8 sementara lewat HTTP: fungsional 9/9 — ulasan dibuat lewat API pelanggan C-19 (+1 disisipkan SQL dengan
    foto), hak akses 4 endpoint, daftar pelanggan & ulasan (+ filter tiap rating) = SQL independen, balasan tampil di
    `/products/:id/reviews`, sembunyikan menghapus dari ulasan & ringkasan produk serta rating Dashboard lalu kembali,
    validasi/404/INVALID_ID tanpa menulis, alur checkout → lunas → AD-04 Selesai (+1.300 poin, Gold → Platinum) → batal
    sesuai SQL, 10 balasan + 10 sembunyikan serentak (semua 200, nilai akhir salah satu yang dikirim). Konsistensi daftar
    pelanggan saat 5 × 20 pembatalan pesanan lunas bersamaan (invarian: selisih total pesanan × T = selisih total
    belanja): **implementasi 0 dari 948 respons; kontrol negatif (query sama tanpa snapshot) 93 dari 1.165**. General
    log: satu koneksi, `REPEATABLE READ` untuk daftar, tanpa locking read. Regresi: 32 endpoint identik dengan commit
    `e39b5be` (termasuk Dashboard & Laporan), AD-02 10/10, AD-08 10/10.
  - Browser mode API (Staf 1440 px, Owner 390 px): tab Pelanggan & Ulasan, balas (modal), sembunyikan (konfirmasi) &
    tampilkan, filter 2 ★ — semua request 200, tanpa error konsol, DB berubah sesuai.
  - Keterbatasan (Step 6.6): `AdminReviewCard` menampilkan path foto `/uploads/reviews/…` tanpa `toUploadUrl()` sehingga
    di mode API gambar dicari di origin frontend (sama dengan foto produk AD-06).
  **6.4.9 AD-09 Promo & Loyalty (FR-34 · UC-29 · A-09 · BR-020 · BR-09 · BR-10) — sesuai SPEC saat ini, tanpa CR-02**
  - Endpoint — **hanya Owner** (SPEC §2: promo & loyalty hak Owner; Staf & pelanggan 403, tamu 401): `GET|POST
    /api/admin/vouchers`, `PUT /api/admin/vouchers/:id`, `PATCH /api/admin/vouchers/:id/active`, `GET|PUT
    /api/admin/loyalty`. POST 201, lainnya 200; voucher tidak ada 404; id tidak sah 400 `INVALID_ID`. Kontrak = mock
    `services/adminPromoService.js` / `mock/promoAdmin.js`; aturan diport ke `services/adminPromoRules.service.js`
    (pesan & `fieldErrors` sama: code, title, discount_type, discount_value, product_id, quota, valid_from, valid_to;
    loyalty: 5 field). Validasi bentuk zod `validators/adminPromo.validator.js` (salah bentuk → 400 tanpa fieldErrors).
    Voucher tidak dihapus (dirujuk pesanan & user_vouchers); papan = voucher + nama produk + terpakai (pesanan tidak
    dibatalkan) + status hari ini WIB (nonaktif → berakhir → kuota habis → terjadwal → aktif) + daftar produk, dalam satu
    snapshot REPEATABLE READ. Tidak ada minimum quantity/diskon bertingkat/promo grosir (CR-02 terpisah); schema tidak
    berubah; checkout 6.3 hanya disesuaikan lewat perbaikan klaim voucher terpisah (lihat butir "Perbaikan checkout").
  - **Kuota & `expected_quota`** (`vouchers.quota` = sisa, diubah checkout `quota − 1` & pembatalan `quota + 1` secara
    atomik): PUT mengunci baris voucher `SELECT … FOR UPDATE` sebagai pembacaan pertama transaksi, lalu — kuota form =
    `expected_quota` atau = kuota terkunci → kuota TIDAK ditulis (edit informasi tidak menimpa pemakaian); kuota berbeda →
    `expected_quota` wajib (tanpa → 400) dan harus = kuota terkunci (basi → 409), keduanya `fieldErrors.quota`. Transaksi
    voucher hanya mengunci baris voucher (checkout: users → store_settings → … → vouchers) → tanpa urutan silang. Kode
    unik: pengecekan + UNIQUE(code); P2002 bersamaan → 400 `fieldErrors.code` yang sama. Aktif/nonaktif hanya menulis
    `is_active`. Loyalty: validasi (bilangan bulat > 0, batas atas, Platinum > Gold) sebelum transaksi, lalu kunci
    `store_settings` + UPDATE 5 kolom saja (profil toko & review_bonus_points tidak tersentuh).
  - Uji: `server/tests/adminPromoRules.test.js` (7), `adminPromoRoute.test.js` (10; urutan operasi: kunci = pembacaan
    pertama, rollback, P2002) — server 446/446 saat AD-09 selesai. Sensitivitas: tanpa kunci baris → 1 gagal; kuota ditulis
    absolut → 2 gagal.
  - **`product_id` BIGINT (hasil final review):** sebelumnya regex `^[1-9]\d{0,18}$` menerima 19 digit di atas batas
    BIGINT signed → di MySQL `9223372036854775808` menghasilkan **500** (`PrismaClientUnknownRequestError`). Kini
    `isBigIntIdString` (`adminPromoRules.service.js`) memeriksa format string lalu `BigInt(value) ≤ 9223372036854775807`
    (tanpa Number); angka JSON di luar safe integer dianggap tidak sah (presisi hilang saat parse). ID tidak sah tidak pernah
    dikirim ke query → 400 `fieldErrors.product_id` "Produk tidak ditemukan" (pesan mock). Uji: valid, tepat batas
    (produk ada → 201), batas + 1, 20 digit, format tidak sah, angka JSON tidak aman, PUT; terhadap service sebelumnya test
    route gagal (ID batas + 1 sampai ke query). MySQL: lama 500 → baru 400; tepat batas dengan produk ada → 201.
  - MySQL 8 sementara lewat HTTP: fungsional 9/9 (hak akses 6 endpoint; papan = SQL; tambah + fieldErrors + 10 POST kode
    sama serentak → tepat 1 × 201; voucher baru diklaim lalu dipakai checkout & dibatalkan — kuota/terpakai benar;
    nonaktif → checkout ditolak, hilang dari `/promos/active`, C-21 `expired`; skenario form basi `expected_quota`; kuota 0
    → kuota habis; aturan loyalty → checkout context, `/me/points`, level AD-10, poin Selesai AD-04 = floor(total/2000);
    400/404/INVALID_ID). **Konkurensi kuota** (10 putaran × [20 checkout + 10 simpan judul] dan [20 batal + 10 simpan
    judul], 20 pelanggan berbeda): **implementasi 0 putaran kehilangan kuota, semua PUT 200, tanpa 5xx; kontrol negatif
    (tanpa kunci, kuota ditulis absolut) kehilangan kuota di 10/10 putaran (288 unit)**. Ubah kuota bersamaan dengan 20
    checkout (30 putaran, jeda acak): admin 200 → kuota = baru − checkout (1×), admin 409 → kuota = lama − checkout (29×),
    0 hasil tidak sah. General log: `BEGIN` → `SELECT … FROM vouchers … FOR UPDATE` → … → `COMMIT`; loyalty mengunci
    `store_settings`. Regresi: 37 endpoint identik dengan commit `2532a10` (termasuk `/me/vouchers`, `/promos/active`,
    `/checkout/context`, AD-10), AD-02 10/10, AD-08 10/10, AD-10 9/9, tulis AD-06/AD-07 & checkout voucher 6.3
    (WEEKEND15 = SQL, voucher salah produk/kode tak dikenal ditolak) 3/3.
  - Browser mode API (Owner 1440 & 390 px): buat voucher, ubah judul (tanpa checkout di antaranya), sakelar nonaktif,
    simpan & kembalikan aturan loyalty — DB berubah sesuai, tanpa error halaman (satu log jaringan 400 dari uji ubah kuota
    yang disengaja, lihat koreksi kontrak form di bawah).
  - **Koreksi hasil audit AD-09 — kontrak form (`expected_quota`), Step 6.6:** `VoucherFormModal` (Step 5.8) mengirim body
    yang sama untuk POST & PUT (`code, title, discount_type, discount_value, product_id, quota, valid_from, valid_to,
    is_active`; angka sebagai teks, `quota` = kuota saat halaman dimuat) dan **tidak mengirim `expected_quota`**. Akibatnya
    (dibuktikan lewat HTTP dengan body form yang sama): edit tanpa perubahan kuota hanya berhasil bila kuota di database belum
    berubah sejak form dibuka; **edit informasi saja (mis. judul) ditolak 400** ("…wajib menyertakan kuota awal form
    (expected_quota)…") bila sejak form dibuka ada checkout/pembatalan yang mengubah kuota — data tetap aman (judul tidak
    tersimpan, kuota tidak tertimpa), tetapi pesannya membingungkan. Mengubah kuota dari UI selalu 400. Step 6.6: form mode
    ubah mengirim `expected_quota` = kuota saat form dibuka (tidak saat membuat); 409 → tampilkan pesan & muat ulang papan
    (`apiClient` belum meneruskan `fieldErrors`); **mock `saveAdminVoucher` disesuaikan dengan aturan yang sama** agar
    kontrak mock = API. Dengan expected_quota: edit informasi berhasil & kuota terbaru utuh; ubah kuota basi → 409.
  - **Open issue — distribusi voucher (menunggu keputusan bisnis kelompok/dosen; kandidat CR terpisah):** tidak ada kode
    yang membuat baris `user_vouchers` — server hanya membaca, menandai terpakai saat checkout, dan mengosongkan `used_at`
    saat batal; klaim hanya dibuat seed (pelanggan demo) dan seed mock. Dokumen hanya menyebut `user_vouchers` "voucher milik
    pelanggan", `claimed_at` "waktu diterima", FR-23, dan validasi "milik pelanggan" — tanpa FR/UC/layar cara menerima
    voucher. Akibatnya voucher baru buatan Owner (dan kode di banner Beranda) tidak bisa dipakai pelanggan tanpa klaim
    (checkout: "Voucher tidak berlaku untuk pesanan ini"). Bukan bug AD-09/6.3; **tidak** diasumsikan semua voucher otomatis
    dimiliki pelanggan; endpoint klaim tidak dibuat.
  - **Perbaikan checkout terpisah (hasil audit AD-09, disetujui) — klaim voucher bersyarat** (`orderCreate.service.js`
    `claimVoucher`; perubahan logis terpisah dari API AD-09): sebelumnya checkout menilai voucher dari SELECT biasa
    (snapshot) lalu `UPDATE vouchers … WHERE quota > 0` saja, sehingga perubahan Owner yang commit di antaranya terlewat —
    direproduksi di MySQL: voucher dinonaktifkan tetap terpakai, diskon 10.000 → 1.000 tetap memotong 10.000. Kini UPDATE
    kuota bersyarat **pada versi terbaru setelah menunggu kunci baris** (current read): `is_active`, `valid_from ≤ hari ini
    (WIB) ≤ valid_to`, `quota > 0`, dan `code`/`discount_type`/`discount_value`/`product_id` = nilai mentah yang dievaluasi
    checkout (kuota tidak dibandingkan dengan angka lama). Gagal → 409 "Voucher tidak berlaku untuk pesanan ini" dan seluruh
    transaksi checkout di-rollback. Tanpa FOR UPDATE baru; urutan kunci tetap users → store_settings → desain → daily_stocks →
    user_vouchers → vouchers (sama dengan pembatalan: orders → daily_stocks → user_vouchers → vouchers; transaksi Owner hanya
    baris voucher). Perubahan yang tidak memengaruhi diskon (judul, kuota naik, periode diperpanjang) tidak menolak checkout.
    Uji: `server/tests/orderVoucherClaim.test.js` (16) — server 464/464 (termasuk uji BIGINT AD-09); terhadap kode
    sebelum perbaikan 9 test gagal. `assertRolledBack` memeriksa orders, order_items, payments, riwayat status, poin,
    `daily_stocks.qty_sold`, `user_vouchers.used_at`, dan `vouchers.quota` = nilai sebelum checkout (fake memulihkan seluruh
    tabel termasuk perubahan Owner; commit Owner terpisah dibuktikan di MySQL). Dua uji **checkout lebih dahulu** (hook
    setelah klaim): pesanan 201 dengan diskon yang diklaim (10.000, bukan 1.000), perubahan Owner (diskon, nonaktif, judul /
    periode) tetap tersimpan, kuota tepat −1 dan tidak tertimpa, satu klaim & satu pesanan bervoucher, checkout berikutnya
    ditolak tanpa sisa data; kedua uji ini juga lulus pada kode lama (perilaku checkout lebih dahulu memang tidak berubah).
    MySQL 8: **Owner lebih dahulu** (sesi SQL mengunci → ubah → commit saat checkout berjalan) untuk nonaktif, nilai & jenis
    diskon, produk, kode, periode berakhir/mulai, kuota 0 → **8/8 checkout 409 tanpa sisa** (orders, order_items, payments,
    riwayat, poin, stok, klaim, kuota tidak berubah); **checkout lebih dahulu** (checkout memegang kunci voucher, tertahan di
    INSERT pesanan) → checkout 201 dengan aturan lama, lalu `PATCH …/active` / `PUT` diskon (+ expected_quota) Owner 200
    sesudahnya, pemakaian tidak tertimpa, pembatalan tetap mengembalikan kuota & klaim — 2/2; server sebelum perbaikan: 7
    skenario Owner-lebih-dahulu lolos 201. 10 putaran × 20 checkout serentak + nonaktif di tengah: 108 berhasil, 92 ditolak
    409/400, 0 status lain/5xx/deadlock, kuota = klaim terpakai = pesanan aktif, checkout setelah PATCH selalu ditolak;
    108 pembatalan bersamaan dengan aktifkan ulang semua 200. Regresi setelah perbaikan: AD-09 9/9, konkurensi kuota 0
    hilang, ubah kuota vs checkout 0 tidak sah, checkout/batal 6.3 + AD-06/AD-07 3/3, AD-02 10/10, AD-08 10/10, AD-10 9/9,
    37 endpoint identik dengan `2532a10`.
  **6.4.10 AD-11 Pengaturan (FR-36 · UC-30 · A-11 · BR-022 · BR-02 · BR-05 · BR-12 · TF-10) — bertahap per checkpoint:**
  **C1 selesai** (commit `ba72b83`: aturan, validator, GET); **C2 selesai** (commit `628d04f`: PUT profil, PUT jam
  operasional, PATCH metode bayar); **C3 akun staf selesai** (commit `10f4bb5`: C3a GET, C3b POST, C3c PATCH
  aktif/nonaktif — butir C3 di bawah). **Integrasi MySQL 8 — Validasi AD-11 (C3), dengan smoke test C2: selesai**
  (commit `b53296a`; butir di bawah; termasuk perbaikan F-1 & F-2). **C4 perbaikan checkout (T1 pengaturan basi saat
  checkout → 409 + rollback; T2 metode bayar diperiksa ulang di dalam transaksi checkout & ganti metode): selesai**
  (commit `5b74ba6`) — final review tanpa temuan Critical/High; butir "C4" di bawah. Integrasi MySQL untuk C4 selesai
  (`tests-mysql/09`, `10`); C2 di MySQL: PUT profil & PATCH metode bayar asli teruji bersamaan dengan checkout (T1-c,
  T2-d, T2-e), PUT jam operasional asli baru diuji di unit test (T1-a meniru penulisannya lewat SQL).
  - Endpoint — **hanya Owner** (SPEC §2: pengaturan toko & akun staf hak Owner; Staf & pelanggan 403, tamu 401). Kontrak =
    client `services/settingsService.js` / mock `settingsAdmin.js`: `GET /api/admin/settings` → `{profile, hours,
    paymentMethods}`; `PUT /api/admin/settings` (6 field profil) → profil; `PUT /api/admin/settings/operating-hours
    {hours}` → 7 baris urut hari; `PATCH /api/admin/payment-methods/:code/active {is_active}` → `{method_code, is_active}`
    (berbeda dari `GET /api/payment-methods` filter AD-03 yang tidak diubah). Akun staf `/api/admin/staff` = C3 (butir C3).
  - File: aturan murni `services/adminSettingsRules.service.js` (profil, jam, sakelar metode) & `adminStaffRules.service.js`
    (akun, dipakai C3); pemetaan baris ⇄ respons/data tulis `services/adminSettingsView.service.js` (dipisah di C2 —
    temuan review C1 L-1; rules tetap mengekspor ulang mapper); `services/adminSettings.service.js`; validasi bentuk zod
    `validators/adminSettings.validator.js` (field di luar kontrak dibuang); rute `routes/admin/settings.routes.js` &
    `paymentMethodAdmin.routes.js`; konstanta di `utils/businessConstants.js`.
  - Lingkup (keputusan audit, disetujui): profil = 6 field mock (nama, alamat, WhatsApp, batas pre-order, radius, tarif).
    **Koordinat toko tidak diubah AD-11 (open issue OI-01)** — alamat bisa diganti tanpa menggeser titik hitung ongkir.
    `payment_timeout_minutes` & `review_bonus_points` tidak diatur AD-11 (bukan isi A-11); aturan loyalty milik AD-09.
  - Validasi (pesan & `fieldErrors` = mock): WhatsApp toko = kontrak mock (+62, 9–13 digit termasuk 62, maks. 20 karakter —
    huruf/simbol di antara digit ikut diterima seperti mock); jam operasional **tepat 7 hari unik 1–7**, hari buka jam buka
    < jam tutup, hari tutup disimpan jam null, minimal satu hari buka; minimal satu metode online aktif (BR-05) → 409;
    metode tidak ada → 404; status sama dengan tujuan → 200 tanpa UPDATE. Berbeda dari mock (lebih ketat/tepat):
    angka teks hanya desimal biasa (hex, eksponen, tanda, `.5`, `5.` ditolak — pesan sama dengan mock untuk teks bukan
    angka: "Radius harus lebih dari 0 km"); radius 1,15 diterima (mock menolak karena galat float `x * 100`).
  - **Tanpa pembulatan diam-diam (hasil final review C1, M1):** radius & tarif dinormalisasi menjadi teks desimal kanonik
    (`toDecimalText`, tanpa `Number()`), presisi dicek dari teks (radius ≤ 2 desimal, tarif bulat; nol di belakang koma
    boleh: `"1.150"` → `"1.15"`, `"2500.00"` → `"2500"`), lalu teks itu ditulis apa adanya ke kolom DECIMAL. Sebelumnya
    `"10.0000000000000001"` / `"2500.0000000000000001"` lolos karena `Number()` membulatkannya. Keterbatasan: presisi angka
    JSON (bukan teks) yang hilang saat `JSON.parse` tidak terdeteksi (sama dengan AD-09). Hasil normalisasi bisa NaN —
    penulisan hanya terjadi setelah validasi lolos.
  - **Hari tutup = jam null di respons (L1):** GET/PUT mengirim jam null untuk `is_open = false` walau data lama masih
    menyimpan jam; data DB tidak diubah oleh GET.
  - Transaksi: GET = `runInReadSnapshot` (REPEATABLE READ, 3 query berurutan lewat `tx`, tanpa locking read; `select` 6
    kolom profil). Tulis C2: validasi bentuk & isi **sebelum** transaksi (input tidak sah tidak membuka transaksi);
    di dalam transaksi `lockAdminMasterData` (`store_settings FOR UPDATE`) = operasi pertama, lalu baca kondisi terbaru
    (read view InnoDB dibuat setelah kunci), validasi bisnis (metode bayar; konflik hour_id jam operasional), UPDATE/INSERT
    berurutan tanpa `Promise.all`, lalu respons dibaca ulang lewat `tx`: profil (`findFirst`), jam (`findMany`), metode
    bayar (`findUnique` setelah UPDATE; jalur idempoten tanpa UPDATE memakai baris yang dibaca setelah kunci). Semua penulis pengaturan (profil, jam, metode, loyalty AD-09) memakai kunci yang sama →
    diserialkan: dua Owner menonaktifkan dua metode online terakhir bersamaan → satu 200, satu 409. Urutan kunci
    store_settings → operating_hours / payment_methods; checkout users → store_settings → … (kunci bersama FK
    payment_methods setelahnya) → tanpa urutan silang. Pesanan lama tidak berubah (ongkir, slot, metode tersalin).
  - Uji: `server/tests/adminSettingsRules.test.js`, `adminStaffRules.test.js`, `adminSettingsRoute.test.js` (GET, C1);
    `adminSettingsWriteRoute.test.js` & `adminPaymentMethodRoute.test.js` (C2) dengan fake `tests/helpers/settingsDb.js`
    yang meniru kunci baris (antrian FOR UPDATE), read view pada pembacaan biasa pertama, commit/rollback, serta mendeteksi
    Prisma global, query tumpang tindih, dan baca/tulis sebelum kunci. Rangkaian HTTP → zod → normalisasi → validasi →
    Prisma: nilai tertulis `"1.15"`/`"2500"` dari `"1.150"`/`"2500.00"`; `"10.0000000000000001"`, `"2500.0000000000000001"`,
    `"1.149"`, `"2500.01"` → 400 tanpa transaksi; rollback hari ke-5 jam operasional tanpa perubahan parsial; 10 putaran
    dua PATCH bersamaan → [200, 409]. Sensitivitas (mutasi): baca metode sebelum kunci → 6 gagal; tanpa kunci → 6; baca
    lewat Prisma global → 7; `Promise.all` upsert → 3; radius/tarif ditulis Number → 3; tanpa validasi isi → 2; hari tutup
    menulis jam → 1 (angka mutasi ini diukur sebelum perbaikan review C2; jam kini UPDATE/INSERT, bukan upsert).
  - **Perbaikan hasil final review C2 (L-1, L-2, L-3):**
    · L-1 PATCH metode bayar: `updateMany` wajib `count === 1` dan hasil baca ulang (`findUnique` lewat `tx`) wajib = status
      tujuan; selain itu 409 "Metode bayar gagal diperbarui karena data berubah. Muat ulang halaman lalu coba lagi." +
      rollback (tanpa sukses palsu). Respons dari baris tersimpan (`method_code` = nilai DB — collation `_ci` MySQL bisa
      menyimpan bentuk lain dari input). Urutan: kunci → baca → UPDATE → baca ulang.
    · L-2 konflik `hour_id` data lama: `hour_id` = PK TINYINT tanpa AUTO_INCREMENT. Setelah kunci, SEMUA baris
      `operating_hours` (termasuk di luar 1–7) dibaca; hari yang ada → UPDATE berdasarkan `day_of_week` (hour_id tetap),
      hari yang belum ada → INSERT `hour_id = day_of_week` — bila hour_id itu sudah dipakai baris hari lain → **409 sebelum
      menulis** dengan pesan yang menyebut hari & baris penyebab ("…Perbaiki tabel operating_hours (hour_id = day_of_week
      untuk hari 1–7), lalu simpan ulang."). ID tidak diganti otomatis. P2002 lain dari database TIDAK dipetakan ke 409
      (tetap 500 umum, rollback penuh).
    · L-3 hari di luar 1–7: GET & PUT hanya mengirim hari 1–7 (`onlyValidDays`); baris lama di luar rentang tidak dikirim,
      tidak dihapus, dan tidak diubah (PUT hanya menulis 7 hari sah). Sebelumnya baris hari ke-8 ikut terkirim sehingga form
      AD-11 mengirim 8 baris dan selalu ditolak.
    · Uji tambahan (route): count 1/0, baca ulang tidak sesuai/hilang → 409 tanpa commit, `method_code` dari DB, jalur
      idempoten tanpa tulis; konflik hour_id (termasuk baris di luar 1–7, beberapa konflik sekaligus) → 409 tanpa tulis &
      data utuh; P2002 lain → 500 & rollback; GET/PUT dengan baris hari 8 & 0 → 7 hari, baris lama utuh. Sensitivitas
      (mutasi): tanpa cek count → 1 gagal; baca ulang tidak dibandingkan → 1; respons dari input → 1; tanpa baca ulang → 3;
      baca ulang lewat Prisma global → 7; tanpa deteksi konflik → 2; deteksi mengabaikan baris di luar 1–7 → 1; baca jam
      sebelum transaksi → 9; tanpa filter hari (GET & PUT) → 2, GET saja → 1, PUT saja → 1. Server 527/527 (C2 sebelum
      perbaikan 517, baseline C1 494).
  - Keterbatasan & catatan Step 6.6: urutan metode dalam satu kelompok mengikuti `GET /api/payment-methods` (kelompok lalu
    nama), berbeda dari urutan tabel mock; `apiClient` belum meneruskan `fieldErrors`; respons PUT profil berupa number
    (dibaca ulang dari DB) walau normalisasi server memakai teks. MySQL 8 (kunci sungguhan, DECIMAL/TIME) diuji setelah
    C2–C4 selesai.
  - **C3 Akun staf (FR-36 · FR-26 · UC-30; UI/UX AD-11 "menambah atau menonaktifkan akun staf"; PRD "staff accounts with
    roles (Owner, Staf)") — selesai (commit `10f4bb5`).** Endpoint **hanya Owner aktif** (tamu 401, Staf & pelanggan 403,
    Owner nonaktif 401 `SESSION_INVALID`); kontrak = client `settingsService.js` getAdminAccounts / addAdminAccount /
    setAdminAccountStatus (mock `settingsAdmin.js`). Akun = `{user_id (string), name, email, phone, role, is_active,
    created_at}` (`toAdminAccount`). File: `services/adminStaff.service.js` (GET, POST), `adminStaffStatus.service.js`
    (PATCH; dipisah agar ±150 baris), `adminStaffRules.service.js` (aturan murni, C1 + cek ulang pelaku),
    `routes/admin/staff.routes.js`; validasi bentuk `validateStaffBody` / `validateStaffId` / `validateActiveBody` (C1).
    Tidak ada hapus akun, ubah peran, maupun ubah data akun (keputusan audit no. 7; rute itu 404). Schema tidak berubah.
    · **C3a `GET /api/admin/staff`** → akun Owner & Staf **termasuk nonaktif**, urut peran (Owner dulu) → nama → id
      numerik; pelanggan disaring di query (`role in [staf, owner]`); satu `findMany` dengan **select whitelist 7 kolom**
      tanpa transaksi (keputusan C3 D3) — `password_hash` & `google_id` tidak pernah dibaca, apalagi dikirim.
    · **C3b `POST /api/admin/staff` `{name, email, phone, password, role}` → 201.** Aturan registrasi server: nama ≤ 100,
      email valid & huruf kecil, HP dinormalisasi seperti login (spasi ( ) - dibuang) lalu `^\+62\d{8,13}$`, sandi ≥ 8
      karakter & ≤ 72 byte, peran Owner/Staf (Owner boleh membuat Owner). Urutan: validasi isi (gagal → 400 fieldErrors
      mock, tanpa query/hash/tulis) → cek unik email/HP terhadap **seluruh** tabel users (pelanggan & akun nonaktif juga;
      email tanpa beda huruf) → **bcrypt cost 12 di luar transaksi** → INSERT tunggal **tanpa kunci store_settings**
      (keputusan C3 D1: pembuatan akun hanya menambah akun aktif, jadi tidak bisa melanggar invariant Owner) → dibaca
      balik lewat select whitelist. **UNIQUE(users.email/phone) = otoritas terakhir**: dua request bersamaan yang lolos
      cek awal → yang kalah P2002 → 400 `fieldErrors.email/phone` (keputusan C3 D4) **hanya** bila `meta.target` persis
      `users_email_key`/`users_phone_key` (atau nama field `email`/`phone`); P2002 lain (google_id, PRIMARY, tak dikenal)
      tetap 500. Field di luar kontrak (`is_active`, `google_id`, `user_id`, `password_hash`, …) dibuang zod; akun baru
      selalu aktif tanpa google_id. Kata sandi asli tidak disimpan, tidak dikirim, dan tidak diteruskan ke Prisma.
    · **C3c `PATCH /api/admin/staff/:id/active` `{is_active}` → 200 akun (dibaca ulang).** Satu transaksi:
      `lockAdminMasterData` (`store_settings FOR UPDATE`, operasi pertama — kunci yang sama dengan C2 & AD-06/07/09) →
      **cek ulang pelaku setelah kunci** (nonaktif → 401 `SESSION_INVALID`, keputusan C3 D2; bukan Owner → 403) → baca
      target (select whitelist; bukan Owner/Staf / tidak ada → 404 **sebelum** UPDATE, jadi baris pelanggan tidak pernah
      dikunci) → bila menonaktifkan Owner lain: hitung ulang Owner aktif → akun sendiri 400, **Owner aktif terakhir 409**
      → status sudah sama dengan tujuan → 200 tanpa UPDATE (idempoten) → `updateMany` bersyarat `{userId, role in [staf,
      owner], isActive: !tujuan}` hanya `data: {isActive}`, `count` wajib 1 → baca ulang wajib = tujuan; selain itu 409
      "Status akun gagal diperbarui karena data berubah…" + rollback. ID tidak sah 400 `INVALID_ID`. Tanpa `FOR UPDATE`
      pada users (satu-satunya penulis `users.is_active` = endpoint ini, sudah diserialkan kunci store_settings). Urutan
      kunci: checkout users(pelanggan) → store_settings; PATCH store_settings → users(admin); transaksi lain yang menyentuh
      baris users admin (riwayat status AD-04 = kunci S lewat FK `changed_by`, reset sandi) tidak pernah menunggu
      store_settings → tanpa siklus. Penonaktifan langsung berlaku: middleware auth membaca `is_active` setiap request
      (token lama → 401), login menolak akun nonaktif.
    · **Invariant minimal satu Owner aktif** dijaga dua pengaman yang saling menutup — cek ulang pelaku (pelaku selalu
      Owner aktif, ikut terhitung) + larangan menonaktifkan akun sendiri — sehingga cabang 409 "Owner aktif terakhir"
      tidak tercapai lewat urutan normal; cek 409 dipertahankan sebagai lapis ketiga (diuji dengan hitungan yang
      dipalsukan). **Dua Owner saling menonaktifkan bersamaan:** yang pertama memegang kunci berhasil; yang kedua menunggu,
      lalu cek ulang pelaku menemukan dirinya sudah nonaktif → 401 `SESSION_INVALID` → tepat satu Owner aktif tersisa.
      Pelaku yang dinonaktifkan selagi menunggu kunci tidak bisa melanjutkan permintaan apa pun (termasuk menonaktifkan
      Owner ketiga atau dirinya sendiri).
    · Uji (Prisma dipalsukan): `adminStaffRoute.test.js` (7, GET), `adminStaffCreateRoute.test.js` (12, POST),
      `adminStaffStatusRoute.test.js` (16, PATCH), `adminStaffRules.test.js` (+1 cek pelaku). Fake
      `tests/helpers/settingsDb.js` diperluas secara kompatibel (opsi `userRows`): auth membaca data committed terbaru,
      `user.create` menegakkan UNIQUE seperti MySQL (email tanpa beda huruf, phone, google_id, PK) dengan P2002 +
      `meta.target`, `tx.user.updateMany` dievaluasi ulang pada data terbaru saat commit. Skenario: hak akses tanpa
      query/transaksi; kontrak & urutan; tanpa data sensitif (seed berisi hash & google_id); normalisasi; hash bcrypt
      (`getRounds` = 12, `compare`); duplikat terhadap Staf/Owner/pelanggan; dua POST bersamaan (keduanya lolos cek awal →
      satu 201, satu 400 dari UNIQUE); P2002 lain → 500 dan log tanpa kata sandi; login `/api/auth/login` dengan akun baru;
      PATCH Staf/Owner aktif↔nonaktif, 404 pelanggan, `INVALID_ID`, akun sendiri, idempoten, `count` 0 / baca ulang tidak
      sesuai → 409, hanya kolom `is_active` berubah (semua kolom semua pengguna dibandingkan); konkurensi 10 putaran dua
      Owner saling menonaktifkan → selalu [200, 401], tepat satu Owner aktif; skenario pelaku dinonaktifkan selagi menunggu
      kunci (deterministik: request pertama ditahan memegang kunci, request kedua lolos auth lalu menunggu) → 401, tanpa
      efek. Sensitivitas (mutasi): GET 8/8 terdeteksi (tanpa select, filter setelah baca, Staf diizinkan, …); POST 13/13
      (cek unik hanya akun admin, P2002 membabi buta / substring, cost 10, teks asli, field sisipan, kunci store_settings,
      kata sandi di log, …); PATCH 15/15 (tanpa kunci → 11 gagal; cek pelaku sebelum kunci → 11; tanpa cek pelaku → 11;
      tanpa cek pelaku + tanpa cek Owner terakhir → 12; Owner aktif dihitung sebelum kunci → 2; tanpa cek count → 1; tanpa
      baca ulang → 5; UPDATE menyentuh kolom lain → 3; `FOR UPDATE` users sebelum cek peran → 13; …). Server 563/563 (C2
      527).
    · **Batas bukti:** fake membuktikan LOGIKA transaksi (urutan, kunci sebagai operasi pertama, baca setelah kunci,
      serialisasi lewat antrian kunci tiruan, rollback). **Belum terbukti — MySQL 8 (tahap C4):** kunci baris InnoDB &
      read view setelah `BEGIN` Prisma, tidak adanya deadlock nyata dengan checkout & AD-04, bentuk `meta.target` P2002
      di Prisma 6.19.3 + MySQL, collation `_ci` email, timeout transaksi Prisma (default maxWait 2 s / timeout 5 s) saat
      antre di belakang checkout. → Kini dibuktikan di butir "Integrasi MySQL 8 — Validasi AD-11 (C3)" di bawah (dua
      temuan nyata F-1 & F-2 diperbaiki).
    · Catatan & temuan terbuka: (1) Step 6.6 — `PengaturanPage` membaca `user.user_id`, sesi API memakai `userId`, jadi
      label "Akun Anda" tidak muncul di mode API (server tetap menolak 400); `AdminAccountFormModal` mengecek email/HP ganda
      hanya terhadap akun admin (server memeriksa semua pengguna); `apiClient` belum meneruskan `fieldErrors`. (2) Regex HP
      registrasi & konstanta bcrypt 12 kini ada di `auth.service`, `profile.validator`, `profile.service`, dan
      `adminStaffRules`/`adminStaff` — pola yang sudah ada; penyatuan menyentuh fitur auth/profil di luar AD-11 (belum
      dilakukan). (3) Pesan "Email sudah terdaftar" memungkinkan Owner mengetahui email pelanggan terdaftar (Owner memang
      melihat email pelanggan di AD-10). (4) Error 500 Prisma dicatat `errorHandler`; argumen create tidak memuat kata sandi
      asli (hanya hash). (5) Audit log aksi admin (FR-37, Could) tetap Step 6.5.
  - **Integrasi MySQL 8 — Validasi AD-11 (C3), dengan smoke test C2 — selesai (commit `b53296a`).** Harness terpisah dari
    unit test: `server/tests-mysql/` (`npm run test:mysql` → `run.sh`: container MySQL 8 sementara di tmpfs, port lokal
    33306, database `ovenco_c4_test`, akun aplikasi `c4app` hanya pada database uji; guard menolak port 3306 / nama
    database tanpa `_test`; container dihapus di akhir; log & hasil di `/tmp/c4`, tidak di repo). Hasil akhir (container
    baru, MySQL 8.0.46, Prisma 6.19.3): **42/42 skenario lulus** (35 skenario C3/C2/timeout/sesi + 7 skenario I1–I7),
    **`lock_deadlocks` = 0**, unit test server **588/588**. Schema, migrasi, dan frontend tidak berubah.
    · Terbukti di MySQL nyata: read view REPEATABLE READ dibuat pada SELECT biasa pertama (bukan BEGIN / FOR UPDATE);
      invariant minimal satu Owner aktif dengan 2/3/4 Owner saling menonaktifkan (30 putaran, selalu tepat 1 tersisa);
      P2002 `meta.target` = string nama indeks (`users_email_key`, `users_phone_key`, `users_google_id_key`), sesuai
      asumsi C3b; POST bersamaan 2/5/10 → tepat satu 201; collation `utf8mb4_unicode_ci` (PAD SPACE) menyamakan huruf
      besar/kecil, `ß`=`ss`, `é`=`e` (cek awal JS meloloskan, UNIQUE + P2002 tetap → 400). Smoke C2: PUT profil
      menunggu kunci, DECIMAL/TIME tersimpan tepat, dua metode online terakhir → [200, 409].
    · **F-1 (deadlock tiga arah, diperbaiki):** urutan lama PATCH (store_settings X → UPDATE baris admin) membentuk siklus
      dengan AD-04 Selesai (S baris admin lewat FK `changed_by` → S baris pelanggan lewat FK poin) dan checkout (baris
      pelanggan X → store_settings X). Urutan baru `adminStaffStatus.service.js`: validasi target di luar transaksi
      (pelanggan / tidak ada → 404 tanpa kunci) → kunci baris target → kunci store_settings → cek ulang pelaku →
      invariant → UPDATE bersyarat → baca ulang. Siklus deterministik D2b & beban campuran D3 (3 × 50 putaran) → 0
      deadlock; `performance_schema.data_locks` membuktikan baris pelanggan tidak pernah dikunci.
    · **Deadlock checkout × pembatalan pelanggan yang sama (diperbaiki):** pembatalan memegang `daily_stocks` lalu
      menunggu kunci S baris pelanggan (INSERT riwayat/poin) sementara checkout memegang baris pelanggan lalu menunggu
      `daily_stocks` (terbukti 6/6). `cancelMyOrder` kini menulis refund poin & riwayat SEBELUM mengembalikan stok &
      voucher (isi & atomicity tetap). I6: 20/20 tanpa deadlock, data stok/kuota/klaim/pesanan/riwayat konsisten.
    · **F-2 (timeout transaksi Prisma, diperbaiki):** `timeout` Prisma tidak menghentikan pernyataan yang menunggu kunci;
      setelah P2028 dengan pernyataan masih berjalan, koneksi pool rusak (401 `SESSION_INVALID` palsu, P1017, panic
      engine, atau respons bergeser permanen). Perbaikan di `server/src/lib/`:
      `transactionLockWait.js` — setiap transaksi interaktif memasang `innodb_lock_wait_timeout` 2 s (1205 sebelum
      timeout Prisma) lalu memulihkan nilai sesi asli saat commit, rollback, dan error (global MySQL tidak diubah);
      `prismaClients.js` + `prisma.js` — dua client: utama `connection_limit` 5 (query biasa & auth) dan transaksi 4
      (`timeout` 15 s, `maxWait` 2 s; opsi per panggilan seperti `runInReadSnapshot` 10 s tetap berlaku), semua
      `prisma.$transaction` dialihkan tanpa mengubah 33 titik transaksi; `$disconnect` menutup kedua pool (SIGTERM/SIGINT
      di `server.js`); `transactionProbe.js` — `SELECT <nonce>, CONNECTION_ID()` sebagai pernyataan pertama, mismatch →
      tepat satu `SELECT` read-only tambahan (memicu Prisma membuang koneksi rusak) → retry maks. 2 kali sebelum callback
      bisnis; error bisnis tidak di-retry, callback tidak pernah dijalankan dua kali. Terbukti: I3 20/20 (koneksi rusak
      hilang dari PROCESSLIST, retry di CONNECTION_ID lain, 4 transaksi berikutnya benar, tanpa panic/P1017, koneksi sehat
      tidak terganggu); 7 lock wait berturut-turut commit (13,6 s), 8 → P2028 dengan rollback bersih lalu pulih; checkout
      10 produk yang terkena P2028 → 500 tanpa perubahan stok/pesanan, checkout berikutnya 201; auth tetap cepat saat
      pool transaksi penuh.
    · **Keterbatasan:** (1) pemulihan koneksi bergantung pada perilaku internal **Prisma 6.19.3** yang tidak
      terdokumentasi (pernyataan tambahan setelah mismatch membuat Prisma membuang koneksi; probe satu kolom terbukti
      gagal) — versi dipin persis; **setiap upgrade Prisma wajib mengulang I3–I5** (`tests-mysql/08`); (2) lebih dari 7
      lock wait berturut-turut dalam satu transaksi tetap P2028 (500), kini pulih bersih; (3) lock wait > 2 s kini 500,
      bukan sukses lambat (pemetaan error tidak diubah); (4) setelah P2028 nilai sesi 2 s bisa tertinggal di koneksi pool
      transaksi sampai transaksi berikutnya memulihkannya (query biasa tidak terdampak — pool terpisah); (5)
      `connection_limit` di `DATABASE_URL` ditimpa 5/4; (6) shutdown tanpa batas waktu paksa; (7) endpoint snapshot
      AD-02/AD-08/AD-09/AD-10 belum diuji di MySQL pada tahap ini (kode tidak berubah; hanya wrapper transaksi).
  - **C4 Perbaikan checkout T1/T2 (FR-12 – FR-16 · BR-05 · BR-06 · BR-09 · BR-12 · C-14 · C-15 · AD-11) — selesai
    (commit `5b74ba6`).** Hasil uji: unit test server **609/609**, integrasi MySQL 8 **51/51** (42 sebelumnya + 4 skenario `09` + 5
    skenario `10`), `lock_deadlocks` = 0. Schema, migrasi, kontrak API sukses, dan frontend tidak berubah.
    · **T1 pengaturan basi saat checkout → 409 + rollback.** `loadAndValidate` membaca pengaturan di luar transaksi; setelah
      `lockRows` (users X → store_settings X) checkout membaca ulang `store_settings` & `operating_hours` (SELECT biasa
      pertama → read view dibuat setelah kunci, jadi melihat commit Owner terakhir) lalu membandingkan field yang dipakai
      pesanan: selalu batas pre-order & jam operasional; pembayaran online → `payment_timeout_minutes`; delivery →
      koordinat, radius, tarif; tukar poin → `redeem_points_unit`, `redeem_value`. Berbeda → 409 "Pengaturan toko baru saja
      diperbarui. Muat ulang halaman checkout lalu coba lagi." sebelum ada tulisan apa pun. Perubahan yang tidak dipakai
      (nama, WhatsApp, poin perolehan) tetap 201. Semua penulis pengaturan (AD-11 profil/jam/metode, AD-09 loyalty)
      mengunci store_settings lebih dulu, jadi nilai yang dibaca final sampai commit.
    · **T2 metode bayar masih aktif di dalam transaksi → 409 + rollback** (pesan `PAYMENT_METHOD_UNAVAILABLE_TEXT`).
      Checkout: metode terpilih dibaca ulang setelah kunci store_settings (AD-11 satu-satunya penulis `payment_methods`
      dan mengunci store_settings lebih dulu). Ganti metode (`PATCH /api/orders/:no/payment`): baris metode tujuan dikunci
      `FOR SHARE` (locking read → nilai terbaru) sebelum UPDATE pembayaran. Urutan kunci: pesanan X → [Bayar di Toko:
      UPDATE pesanan + INSERT riwayat — S baris pelanggan lewat FK] → metode S → pembayaran X. Riwayat ditulis SEBELUM kunci
      metode agar transaksi tidak menunggu baris pelanggan sambil memegang kunci metode (InnoDB mengantrekan S di belakang
      X AD-11 yang menunggu → siklus tiga arah dengan checkout pelanggan yang sama); dibuktikan T2-d. Metode yang sudah
      nonaktif sebelum request tetap 400 "Pilih metode pembayaran." (perilaku lama).
    · File: `server/src/services/checkoutSettingsRules.service.js` (baru, aturan murni `changedCheckoutSettings`);
      `orderCreate.service.js` (`assertSettingsUnchanged`, `assertMethodStillActive`); `payment.service.js`
      (`lockActiveMethod`, urutan tulis ganti metode); `utils/businessConstants.js` (`PAYMENT_METHOD_UNAVAILABLE_TEXT`).
      Uji unit: `server/tests/orderSettingsStale.test.js` (T1), `paymentMethodStale.test.js` (T2), helper
      `tests/helpers/orderDb.js` (kait `whileWaitingSettingsLock` / `whileWaitingMethodLock`, `findUnique` metode, commit
      transaksi lain bertahan setelah rollback), `paymentRoute.test.js` (asersi kunci pesanan disesuaikan). Integrasi:
      `server/tests-mysql/09-checkout-settings.it.test.js` (T1-a batas pre-order & jam operasional berubah selagi checkout
      menunggu kunci → 409 tanpa data parsial; T1-b perubahan tidak relevan → 201; T1-c PUT profil asli × checkout asli,
      hanya 201/409, 0 deadlock) dan `10-payment-method-active.it.test.js` (T2-a checkout; T2-b/T2-c ganti metode online &
      ke Bayar di Toko → 409 + rollback pesanan/riwayat; T2-d urutan kunci tanpa deadlock; T2-e PATCH metode asli ×
      checkout × ganti metode, tanpa 5xx/deadlock/data parsial).
    · **Keterbatasan & pekerjaan lanjutan (hasil final review, implementasi tidak diubah):**
      (L1) `getCartView` membaca `preorder_cutoff_time` dalam query terpisah yang paralel dengan pembacaan pengaturan
      `loadAndValidate`; bila Owner commit tepat di antara keduanya, tanggal siap divalidasi dengan batas lama tanpa 409
      (jendela sangat sempit) — lanjutan: pakai satu pembacaan pengaturan untuk keranjang & checkout.
      (L2) Jam operasional dibandingkan untuk ketujuh hari, bukan hanya hari tanggal siap: perubahan jam hari lain juga
      menolak checkout yang sedang berjalan (aman, 409 lalu coba lagi; konservatif).
      (L3) Uji beban T1-c dan T2-e tidak mewajibkan minimal satu 409, jadi bisa lulus tanpa race benar-benar terjadi;
      bukti race ada di skenario deterministik T1-a, T2-a – T2-d.
      (L4) Judul uji "pengaturan sama → 201; ongkir … dibaca ulang setelah kunci" (`orderSettingsStale.test.js`) kurang
      tepat: quote memakai pengaturan dari `loadAndValidate` (identik dengan hasil baca ulang bila lolos T1).
      (L5) T2-d memakai asersi waktu `patch.ms < 1500` — berpotensi flaky di mesin lambat.
      (L6) Di MySQL nyata T1 baru diuji untuk batas pre-order & jam operasional; ongkir, radius, koordinat, poin, dan
      batas pembayaran online hanya diuji di unit test (jalur perbandingan sama). PUT jam operasional asli belum diuji
      bersamaan dengan checkout di MySQL.
      Catatan: lock wait > 2 s (F-2) tetap 500 — checkout yang menunggu kunci store_settings lebih lama dari itu tidak
      menjadi 409.
- 6.5 (C1–C5 selesai, di-commit & di-push; branch `feat/step-6.5-payment-notification-jobs` dari `origin/main`
  `54d5532`; **di-merge ke `main` lewat PR #23, commit `cbab4cf`, 6 Nov 2026**):
  C1 Notification System → C2 Auto-cancel Online Payment (BR-06) → C3 Auto-cancel Bayar di Toko (BR-07) → C4 Payment
  Webhook (fungsi internal, bukan endpoint HTTP) → C5 Audit Log (FR-37). Pengujian & dokumentasi lintas checkpoint.
  **C1 — Notification System (FR-18 · BR-007 · SPEC §4 · C-24) + perbaikan F-C1-1: selesai, di-commit & di-push
  `a0c3c17`.**
  - Aturan: setiap perubahan status = tepat 1 baris `order_status_histories` + 1 notifikasi `order_status` untuk PEMILIK
    pesanan; transaksi poin `earn` (Selesai), `review_bonus`, `refund` (batal) = 1 notifikasi `points`; `redeem` tidak
    dinotifikasi (sama dengan mock). Teks, tanda (+/−), format angka, dan pemotongan 100/255 karakter = client
    `constants/notification.js` & `utils/rules/notification.js`. Notifikasi promo tidak dibuat (tidak ada pemicu di
    SPEC/mock — keputusan D3).
  - Transaksi: `recordOrderStatus(tx, …)` dan `recordPointsNotice(tx, …)` selalu di transaksi yang sama dengan perubahan
    bisnisnya; hanya `logNotificationEmails` (salinan email ke console `[DEV EMAIL]`, TF-14 · SPEC §10) yang berjalan
    setelah commit lewat `emailAfterCommit`. Rollback → tanpa riwayat, notifikasi, maupun email. Satu-satunya penulis
    `order_status_histories` kini `orderStatusRecorder.service.js` (nested create di checkout diganti; jumlah riwayat per
    transisi tidak berubah).
  - Urutan kunci: INSERT notifikasi ditaruh di kelompok INSERT ber-FK `users` (setelah kunci `orders`, sebelum
    `daily_stocks` / voucher / kunci S metode). Kunci baru: simulasi lunas & AD-04 status non-Selesai kini mengambil kunci S
    baris pelanggan (FK notifikasi) setelah `orders` X — pola pembatalan pelanggan Step 6.3; bonus ulasan menambah kunci S
    baris `orders` di akhir transaksi. Terbukti tanpa deadlock di N5/N6.
  - **Perbaikan F-C1-1 (deadlock lama sejak Step 6.3, disetujui sebagai bagian C1):** batal pelanggan × checkout pelanggan
    yang SAMA. Urutan lama `cancelMyOrder`: `orders` X → UPDATE `orders` → `payment.updateMany WHERE order_id` (next-key
    lock indeks `payments_order_id_fkey`, sampai supremum bila pesanan ini entri terakhir) → INSERT poin/riwayat
    (FK → `users` S, menunggu checkout) — sementara checkout (`users` X) INSERT `payments` pesanan baru menunggu gap itu →
    siklus. Urutan baru: `orders` X → INSERT poin refund, riwayat, notifikasi (`users` S) → UPDATE `orders` → UPDATE
    `payments` → `daily_stocks` → voucher. Satu transaksi; kontrak API & efek pembatalan tidak berubah.
  - File baru: `server/src/services/notificationRules.service.js` (fungsi murni), `orderStatusRecorder.service.js`;
    uji `server/tests/notificationRules.test.js`, `orderStatusRecorder.test.js`, `notificationPathsRoute.test.js`,
    `server/tests-mysql/11-notifications.it.test.js` (N1–N6), `12-cancel-checkout-lock-order.it.test.js` (X1–X2). Diubah:
    `utils/businessConstants.js` (tipe, teks, alasan poin, prefix email), `orderCreate.service.js`, `payment.service.js`,
    `orderActions.service.js` (notifikasi + urutan F-C1-1), `adminOrderActions.service.js`, `review.service.js` (select
    `orderId` untuk tautan notifikasi), helper uji `tests/helpers/orderDb.js` (tabel `notifications`, `user.findMany`, op
    `payment.updateMany`), `tests/adminOrderActionsRoute.test.js` (+4 uji C1). `notification.service.js` tidak diubah.
    Tanpa perubahan schema/migrasi, frontend, atau dependensi.
  - **Terverifikasi:**
    · `npm test` 638/638 (sebelum C1 609/609; +29 uji; uji batal kini juga memeriksa urutan pernyataan riwayat/notifikasi
      → `payment.updateMany` → stok — urutan saja, bukan bukti locking). Mutasi: riwayat ganda → 19 uji gagal; email
      dicetak sebelum commit → 5 uji gagal.
    · MySQL 8.0.46, `npm run test:mysql` penuh pada container baru: **59/59 lulus, `lock_deadlocks` 0** (01–10 lama tetap
      lulus; 11 N1–N6; 12 X1–X2).
    · X1 deterministik × 5 (checkout memegang `users` X lalu INSERT orders + payments selagi batal asli menunggu `users`):
      0 deadlock; batal tidak memegang kunci `payments` saat menunggu; stok ready kembali tepat, kuota voucher +1, klaim
      bisa dipakai lagi, poin kembali tepat sekali, tepat 1 riwayat & 1 notifikasi Dibatalkan & 1 notifikasi poin.
      Kontrol negatif: X1 dijalankan pada urutan LAMA → gagal "Deadlock found when trying to get lock" (kode dikembalikan
      ke versi perbaikan sesudahnya). Reproduksi awal: 3/3 deadlock pada `54d5532` tanpa C1, 3/3 dengan C1 sebelum
      perbaikan.
    · X2 HTTP asli × 20 (checkout + batal pesanan terbaru pelanggan yang sama bersamaan): 20× 201 + 20× 200, 0 deadlock,
      stok/voucher/poin konsisten.
    · N6 beban campuran 3 rangkaian × 15 putaran setelah perbaikan: 0 deadlock tiap rangkaian, tanpa 5xx, jumlah riwayat =
      notifikasi status untuk setiap pesanan (sebelum perbaikan: `cancel 500` pada 2 dari 3 rangkaian).
    · N1 rollback (riwayat & notifikasi sudah di-INSERT — kunci IX `notifications` terlihat — lalu di-rollback, tanpa
      email); N2 10× Selesai bersamaan → tepat 1 riwayat/notifikasi status/notifikasi poin/earn; N3 10× simulasi lunas →
      1; N4 5× batal dengan poin → 1 refund & 1 notifikasi poin; N5 AD-04 menunggu kunci S pelanggan yang dipegang
      checkout → 0 deadlock.
  **C2 — Auto-cancel Online Payment (FR-38 · BR-06 · NFR-05): selesai, di-commit & di-push `0be9319`.**
  - Aturan: kandidat = `menunggu_pembayaran` + `online` + `unpaid` + payment terbaru `pending` + `expired_at < now`
    (batas ketat = komplemen penolakan pembayaran di `payment.service`). Efek: Dibatalkan + alasan
    `Tidak dibayar dalam 30 menit (BR-06)` (teks mock & seed; K3: `payment_timeout_minutes` tidak bisa diubah lewat
    AD-11 — validator membuangnya — dan SPEC BR-06 = 30 menit), `orders.payment_status` tetap `unpaid`, `payments.status`
    `expired` (K2; batal pelanggan tetap `failed`), stok ready kembali (TF-12), klaim voucher dibuka & kuota +1, refund
    poin, riwayat `changed_by` NULL (sistem) + catatan alasan, notifikasi status (+ poin) lewat recorder C1, email setelah
    commit.
  - Desain: `orderCancellation.service.js` `cancelOrderTx` = efek pembatalan bersama, diekstrak dari `cancelMyOrder`
    TANPA mengubah urutan/perilaku (pelanggan: `changedBy` pelanggan, `failed`; job: NULL, `expired`). Job
    `jobs/autoCancelOrders.js`: kandidat dibaca tanpa kunci (batch 100, urut `order_id`), lalu SATU transaksi per
    pesanan: `lockMyOrder` (FOR UPDATE, pembacaan pertama) → `isOverdueOnlinePayment` diperiksa ULANG → `cancelOrderTx`.
    Tidak memenuhi (sudah lunas / dibatalkan pelanggan / proses job lain / ganti ke Bayar di Toko) → dilewati tanpa
    menulis. Error per pesanan dicatat (`describeError`: kode + pesan MySQL) dan pesanan lain tetap diproses; pesanan
    itu dicoba lagi putaran berikutnya.
  - Urutan kunci (sama dengan pembatalan pelanggan setelah F-C1-1): `orders` X → INSERT refund poin, riwayat,
    notifikasi (`users` S) → UPDATE `orders` → UPDATE `payments` → `daily_stocks` X → `user_vouchers` / `vouchers`.
    Tanpa kunci baru (`changed_by` NULL → tanpa kunci baris admin).
  - Penjadwal (K1): `node-cron@4.6.0` (versi dipin, tanpa dependensi turunan) — SATU penjadwal `* * * * *` untuk semua
    pembatalan otomatis; BR-07 (C3) ditambahkan ke `runAutoCancel` yang sama. Putaran pertama saat server start, flag
    `inFlight` mencegah tumpang tindih dalam satu proses, antarproses dijamin kunci baris + pemeriksaan ulang. Nonaktif
    bila `NODE_ENV=test` atau `AUTO_CANCEL_ENABLED=false`.
  - Graceful shutdown (pemeriksaan tambahan sebelum persetujuan): versi awal menunggu putaran maks. 10 s lalu tetap
    `prisma.$disconnect` dan terus memproses kandidat berikutnya → transaksi job bisa terputus. Kini
    `stopAutoCancelJob`: hentikan cron → pasang flag `stopping` (tick tidak memulai putaran; `runAutoCancel` berhenti
    SEBELUM kandidat berikutnya, `summary.stopped`) → tunggu putaran berjalan SAMPAI SELESAI (pesanan yang sedang
    diproses commit/rollback + email) tanpa timeout pemotong (setelah 10 s hanya peringatan log). Penantian pasti
    berakhir karena setiap transaksi dibatasi Prisma (timeout 15 s, maxWait 2 s, lock wait 2 s). `server.js` baru
    memanggil `prisma.$disconnect` setelah itu.
  - Query kandidat (pemeriksaan tambahan kedua): berada di LUAR transaksi interaktif, jadi timeout transaksi 15 s tidak
    berlaku — consistent read tidak menunggu row lock, tetapi bisa menunggu metadata lock (LOCK TABLES / DDL pada
    `orders`, `lock_wait_timeout` bawaan 1 tahun) atau memindai lama. Diganti dari `findMany` ke SELECT ber-parameter
    dengan optimizer hint `/*+ MAX_EXECUTION_TIME(5000) */` (konstanta `AUTO_CANCEL_JOB.CANDIDATE_QUERY_TIMEOUT_MS`;
    filter & hasil sama, tetap tanpa kunci). Dibuktikan di MySQL 8.0.46: hint menghentikan tunggu metadata lock (1,58 s
    untuk batas 1,5 s, ER 3024) dan eksekusi lambat; `SET_VAR(lock_wait_timeout)` hanya menutup tunggu lock, jadi tidak
    dipakai. Batas ditegakkan server (statement benar-benar berhenti), bukan `Promise.race` JS yang meninggalkan query
    berjalan. Query gagal/timeout → `summary.queryError` + log `Query kandidat BR-06 gagal … P2010 (MySQL 3024): …`,
    tanpa transaksi, dicoba lagi putaran berikutnya (`describeError` kini menyertakan `meta.code` MySQL).
  - File baru: `server/src/jobs/autoCancelOrders.js`, `services/orderCancellation.service.js`,
    `services/autoCancelRules.service.js`; uji `server/tests/autoCancelRules.test.js`, `autoCancelOrders.test.js`,
    `server/tests-mysql/13-auto-cancel-online.it.test.js`. Diubah: `server.js`, `orderActions.service.js` (memanggil
    `cancelOrderTx`), `utils/businessConstants.js` (`PAYMENT_TIMEOUT_CANCEL_REASON`, `AUTO_CANCEL_PAYMENT_STATUS`,
    `AUTO_CANCEL_JOB`), `payment.service.js` (komentar), `package.json` & `package-lock.json` (`node-cron`),
    `tests/helpers/orderDb.js` (`order.findMany` menilai `payments: { some }` & `take`). Tanpa perubahan schema/migrasi,
    frontend, atau kontrak API.
  - **Terverifikasi:** `npm test` 661/661 (C1 638; +23 uji: batas sebelum/tepat/sesudah `expired_at`, pesanan
    lunas/dibatalkan/Bayar di Toko dilewati, efek lengkap, idempotensi, pemeriksaan ulang setelah kunci × 4, rollback per
    pesanan & retry, batch, penjadwal, `describeError`, shutdown: menunggu melewati batas log, tanpa query bila sudah
    berhenti, shutdown di tengah transaksi commit / rollback → urutan `tx:end` sebelum disconnect & kandidat berikutnya
    tidak diproses; query kandidat: hint & parameter, gagal/ER 3024 dicatat tanpa transaksi, shutdown saat query berjalan
    lalu selesai / timeout → disconnect setelah query berhenti & tanpa transaksi kandidat). MySQL 8.0.46 harness penuh
    01–13 pada container baru: **74/74 lulus, `lock_deadlocks` 0** (`lock_timeouts` 10 = 9 skenario 1205 disengaja G/H/I
    seperti run C1 + 1 disengaja di M9b). Run sebelumnya: 69/69 (sebelum perbaikan shutdown), 71/71 (sebelum batas query
    kandidat); run 13 dengan M7 × 30: 10/10, 0 deadlock.
    · M1 job normal (tepat pada `expired_at` belum dibatalkan; efek lengkap; idempoten). M2 job × simulate-paid dua
      urutan antre kunci → yang antre pertama menang, yang lain 409 / dilewati (tidak pernah keduanya). M3 job × batal
      pelanggan dua urutan → satu pembatalan (`expired` vs `failed`), refund sekali. M4 dua PROSES job: antre kunci yang
      sama → 1 batal + 1 lewati; 10 pesanan bersamaan → masing-masing tepat sekali, stok/kuota/poin tepat. M5 job ×
      checkout pelanggan yang sama (F-C1-1) × 3 → job menunggu `users` tanpa kunci `payments`, 0 deadlock. M6 rollback
      (trigger MySQL menolak notifikasi poin satu pesanan) → pesanan itu utuh, pesanan lain dibatalkan, log
      `MysqlError 1644`, putaran berikutnya berhasil. M7 beban × 15 (2 pelari job + simulasi lunas + batal + checkout):
      tanpa 5xx, 0 pelanggaran (lunas XOR batal, riwayat = notifikasi, stok = jumlah item pesanan aktif), 0 deadlock.
      M8 server asli `NODE_ENV=development`: putaran saat start membatalkan pesanan, email tercetak, SIGTERM exit 0.
      M9a SIGTERM saat job memegang kunci `orders` X & transaksinya berjalan → proses & transaksi tetap hidup setelah
      SIGTERM, pesanan itu commit utuh, 2 kandidat berikutnya tidak disentuh, exit 0. M9b sama tetapi kunci ditahan > 2 s →
      rollback 1205 utuh (tanpa email), kandidat berikutnya tidak disentuh, exit 0. Kontrol negatif (kode dikembalikan
      sesudahnya): tanpa pemeriksaan `stopping` → M9a gagal (kandidat berikutnya diproses); stop tanpa menunggu putaran →
      M9a gagal (proses keluar saat transaksi job masih terbuka; MySQL me-rollback pesanan itu, hasil job hilang).
      M10 metadata lock nyata (sesi mysql lain `LOCK TABLES orders WRITE`): M10a query kandidat berhenti 5006 ms (ER 3024)
      selagi lock masih dipegang, dicatat, tanpa transaksi, putaran berikutnya normal. M10b SIGTERM saat query tertahan →
      proses & query tetap hidup, query berhenti oleh MAX_EXECUTION_TIME, disconnect & exit 0 (5004 ms setelah SIGTERM,
      SEBELUM pemegang lock melepas), pesanan tidak berubah. M10c SIGTERM lalu lock dilepas sebelum batas → query selesai,
      kandidat tidak diproses (`Shutdown diminta — 1 kandidat tersisa`), exit 0. Kontrol negatif: tanpa hint → M10b gagal,
      shutdown menunggu 11,7 s sampai pemegang lock melepas (di produksi bisa sampai `lock_wait_timeout`).
  - Keterbatasan: (1) jeda hingga ±1 menit antara `expired_at` dan pembatalan (pembayaran sudah ditolak 409 sejak
    batas lewat); (2) query kandidat memindai `orders` (tidak ada indeks status/`expired_at` di SPEC §8) — dibatasi
    5 s per putaran; bila data tumbuh sampai pemindaian > 5 s, setiap putaran gagal ER 3024 (tercatat jelas) dan perlu
    indeks lewat perubahan skema yang disetujui; (3) teks
    alasan menyebut 30 menit — bila `payment_timeout_minutes` diubah langsung di database, teks tidak ikut berubah;
    (4) pesanan contoh seed `menunggu_pembayaran` ikut dibatalkan saat server dev pertama berjalan; (5) shutdown
    menunggu pesanan yang sedang diproses (maks. ±17 s per batas Prisma) — pengelola proses yang memaksa SIGKILL lebih
    cepat tetap memutus transaksi itu (MySQL me-rollback utuh); kandidat yang tidak diproses dibatalkan putaran pertama
    setelah server start lagi; gangguan jaringan pada tingkat soket (koneksi menggantung tanpa balasan server) tidak
    tertutup MAX_EXECUTION_TIME — perolehan koneksi dari pool dibatasi `pool_timeout` Prisma (bawaan 10 s), tetapi
    batas soket memerlukan parameter `socket_timeout` pada `DATABASE_URL` (konfigurasi deploy, belum diatur);
    (6) di M4b proses pertama membatalkan kesepuluh pesanan dan proses kedua melewati semuanya (bukti antre per pesanan
    ada di M4a deterministik).
  **C3 — Auto-cancel Bayar di Toko (FR-38 · BR-07 · NFR-05) + perbaikan F-C3-1: selesai, di-commit & di-push
  `f8085b3`.**
  - Aturan (keputusan D1, H1–H6): kandidat = `pay_at_store` + `orders.payment_status = unpaid` + payment `pending` + status
    Dikonfirmasi / Sedang Disiapkan / Siap Diambil + batas pengambilan pada `ready_date` (WIB) sudah lewat. Batas = jam
    tutup dari `operating_hours` TERBARU (H4; bukan `payments.expired_at`, yang salah untuk pesanan hasil ganti metode —
    sama dengan `pay_before_time` C-18), ketat `now > jam tutup`; hari tutup / `close_time` NULL (H1) → 00.00.00 WIB hari
    berikutnya, eksklusif (`now >=`), dicatat di log; baris hari tidak ada → asumsi TF-10 07.00–20.00. Efek lewat
    `cancelOrderTx` yang sama: alasan `Tidak diambil sampai jam tutup (BR-07)` (H3), `payments.status` `expired` (H2),
    `orders.payment_status` tetap `unpaid`, stok ready (termasuk Sedang Disiapkan/Siap Diambil — H5, TF-12), klaim &
    kuota voucher, refund poin, riwayat `changed_by` NULL, notifikasi status & poin (recorder C1), email setelah commit.
  - Desain: job C2 diperluas jadi daftar aturan (BR-06 lalu BR-07) dalam SATU putaran & SATU penjadwal; `stopping`
    diperiksa sebelum setiap aturan & pesanan; query kandidat gagal → putaran dihentikan, aturan berikutnya tidak di-query
    (H6); entri `failed` membawa `rule`; log per aturan. Preseleksi BR-07: snapshot jam (SELECT dengan
    `MAX_EXECUTION_TIME(5000)`) + SQL kandidat `ready_date < hari ini OR (ready_date = hari ini AND batas hari ini lewat)`
    (jam tutup tidak pernah melewati tengah malam — validasi AD-11). Keputusan final di transaksi per pesanan dengan
    urutan kunci K1: `orders` X (`lockMyOrder`) → syarat status/pembayaran → `users` S pelanggan (`FOR SHARE`) →
    `operating_hours` S hari `ready_date` (`FOR SHARE`, versi commit terbaru; baris tidak ada → gap lock S) → keputusan →
    `cancelOrderTx`. `users` S HARUS sebelum jam: urutan sebaliknya membentuk siklus job → checkout pelanggan yang sama
    (`users` X → `store_settings` X) → AD-11 (`store_settings` X → jam X) → job. Job tidak mengunci `store_settings`
    (siklus dengan checkout). Snapshot hanya preseleksi: diperpanjang → kandidat dilewati di transaksi; dimajukan →
    dibatalkan putaran berikutnya (≤ 1 menit, tidak pernah terlalu awal).
  - **Temuan F-C3-1 (ada sejak Step 6.3, terbukti, diperbaiki dengan persetujuan K2):** deadlock pembatalan × checkout
    pelanggan LAIN yang memakai produk ready yang sama. `cancelOrderTx` `UPDATE payments WHERE order_id` memegang
    next-key lock indeks `payments_order_id_fkey` sampai supremum (pesanan terbaru) lalu menunggu `daily_stocks` X; checkout
    pelanggan lain memegang `daily_stocks` X lalu INSERT `payments` → siklus (kunci `users` tidak menyerialkan pelanggan
    berbeda). Bukti pada kode lama (`0be9319`): Q1 (batal pelanggan) & Q2a (job BR-06) masing-masing 1 deadlock 1213,
    checkout pelanggan lain menjadi korban; pembatalan memegang `payments_order_id_fkey` X pada `(10,10)` & supremum.
    Perbaikan: id pembayaran dibaca tanpa kunci lalu `UPDATE … WHERE payment_id IN (…)` (PRIMARY KEY, `X,REC_NOT_GAP`
    saja); urutan F-C1-1 tetap. Sesudah perbaikan Q1/Q2a/Q2b lulus (3 run berturut-turut + harness penuh), pembatalan hanya
    memegang `payments:PRIMARY:X,REC_NOT_GAP`.
  - File baru: `server/tests/autoCancelPickup.test.js`, `server/tests-mysql/14-auto-cancel-pay-at-store.it.test.js`,
    `server/tests-mysql/helpers/autoCancelFixtures.js`. Diubah: `server/src/jobs/autoCancelOrders.js` (daftar aturan, BR-07),
    `services/autoCancelRules.service.js` (`getPickupDeadline`, `isPickupDeadlinePassed`, `isUnpaidPayAtStorePending`,
    `isPastPickupClose`), `services/orderCancellation.service.js` (F-C3-1), `utils/businessConstants.js`
    (`PICKUP_CLOSE_CANCEL_REASON`, `PICKUP_AUTO_CANCEL_STATUSES`), `tests/autoCancelRules.test.js` (+4 uji BR-07),
    `tests/helpers/orderDb.js` (SQL BR-07, jam, kunci users/jam, `payment.findMany`). Tanpa perubahan schema/migrasi,
    frontend, kontrak API, atau dependensi; uji C1/C2 tidak diubah.
  - **Terverifikasi:** `npm test` 679/679 (C2 661; +18 uji BR-07: batas sebelum/tepat/sesudah, hari & jam berbeda,
    tanggal siap kemarin/hari ini/besok, WIB pergantian hari, fallback H1, status D1 vs lunas/Selesai/Dibatalkan/online,
    efek & idempotensi, jam diperpanjang/dimajukan antara snapshot & kunci, urutan kunci orders → users S → jam S,
    pemeriksaan ulang setelah kunci, BR-06 + BR-07 satu putaran, H6, shutdown di antara aturan, rollback per pesanan, SQL
    ber-hint). MySQL 8.0.46 harness penuh 01–14 pada container baru: **100/100 lulus, `lock_deadlocks` 0**
    (`lock_timeouts` 10 — sama dengan run C2; C3 tidak menambah). Tambahan run 14 dengan P8 & H4-h × 30: 26/26, 0 deadlock.
    · P1 (tepat jam tutup belum; sesudahnya ketiga status dibatalkan; lunas/Selesai/tanggal siap mendatang tidak;
      `payments.expired_at` sudah lewat tetapi tidak dipakai; idempoten), P1b (baris jam tidak ada → 20.00; hari ditutup →
      23.59.59,999 belum, 00.00 berikutnya dibatalkan). P2 × tandai lunas, P3 × ubah status admin, P4 × batal pelanggan,
      masing-masing dua urutan antre → satu hasil bisnis, refund sekali (P3: admin ke Sedang Disiapkan lebih dulu → tetap
      dibatalkan sesuai D1). P5 dua proses job (antre kunci yang sama 1 batal + 1 lewati; 10 pesanan tepat sekali). P6 × checkout
      pelanggan yang sama × 3 → job memegang `orders` X, belum `payments`/jam, 0 deadlock. P7 rollback trigger → utuh, lalu
      pulih. P8 beban × 15 (BR-06 + BR-07 + tandai lunas + ubah status + batal + checkout): 0 pelanggaran (lunas XOR batal,
      riwayat = notifikasi, stok = item pesanan aktif + penambahan peniru), 0 deadlock. P9 SIGTERM saat transaksi BR-07
      memegang kunci → proses hidup, commit utuh, 2 kandidat berikutnya tidak disentuh, exit 0.
    · H4-a jam diperpanjang (AD-11 asli) setelah snapshot → dilewati, dibatalkan setelah 22.00. H4-b AD-11 belum commit →
      job (memegang `orders` X & `users` S) menunggu `operating_hours` S lalu membaca 22.00 → dilewati; H4-c rollback →
      20.00 → dibatalkan; H4-b2 baris jam tidak ada & AD-11 INSERT → job menunggu → 22.00 → dilewati. H4-d job lebih dulu
      memegang jam S → AD-11 asli menunggu (`X,REC_NOT_GAP ← S`) → job commit pembatalan → AD-11 200; H4-d2 baris jam tidak
      ada → job gap S, AD-11 menunggu `X,INSERT_INTENTION ← S` → 200. H4-e jam dimajukan → tidak terlalu awal, dibatalkan
      tepat setelah 20.00; dimajukan ke 19.00 selagi job menunggu → dibatalkan. H4-f hari ditutup lewat AD-11 → fallback.
      H4-g siklus tiga pihak (job × checkout × AD-11) → semua commit, 0 deadlock, job membaca 22.00. H4-h beban × 15
      (AD-11 bolak-balik): AD-11 200 semua, 0 pelanggaran, 0 deadlock; checkout 409 = aturan T1 Step 6.4.10 (jam berubah
      selagi checkout), bukan 5xx.
    · Kontrol negatif (kode dikembalikan & diverifikasi identik): `UPDATE payments WHERE order_id` → Q1/Q2a/Q2b gagal;
      keputusan dari snapshot per putaran → H4-a & H4-b gagal; jam dibaca tanpa kunci di transaksi → H4-b & H4-d gagal
      (H4-a lulus — membuktikan locking read yang menentukan); kunci jam sebelum `users` → H4-g deadlock nyata (AD-11
      menjadi korban, job membatalkan dengan jam lama 20.00).
  - Keterbatasan: (1) AD-11 menyimpan jam bisa menunggu selama sisa transaksi job setelah kunci jam (K3; tertahan > 2 s →
    1205/500 sesuai F-2 — tidak terjadi pada uji normal/beban); (2) pesanan Bayar di Toko yang tanggal siapnya hari ini
    baru diperiksa setelah batas menurut snapshot lewat → bila jam dimajukan, pembatalan paling lambat satu putaran (± 1
    menit) setelah batas baru; (3) `now` keputusan = waktu mulai putaran (tidak pernah lebih awal dari waktu nyata);
    (4) stok dikembalikan ke tanggal pesanan dibuat (TF-12) walau tanggal siap berbeda; (5) pesanan contoh seed Bayar di
    Toko (id 8) dibatalkan setelah jam tutup hari seed; (6) `jobs/autoCancelOrders.js` kini 321 baris (> batas lunak ±150,
    sudah 219 setelah C2) — pemecahan menunggu persetujuan karena menyentuh kode C2.
  **C4 — Payment Webhook sebagai FUNGSI INTERNAL (FR-14 · NFR-05 · SPEC §10): selesai, di-commit & di-push
  `5d6a5f0`.** Bukan webhook HTTP: SPEC §10 mensimulasikan gateway (tombol "Simulasikan
  Lunas", hanya development) dan tidak ada dokumen yang mewajibkan URL callback — TIDAK ada endpoint publik baru.
  - Desain (keputusan W1–W3): `services/paymentGateway.service.js` `applyGatewayPayment(tx, order, { gatewayRef, amount,
    now })` — pemanggil sudah mengunci `orders` X; hasil terstruktur `{ applied: true, notices }` /
    `{ applied: false, reason }` dengan `reason` = `NOT_PENDING` / `EXPIRED` / `INVALID_NOTIFICATION` (konstanta
    `GATEWAY_PAYMENT_REASON`), bukan respons HTTP. Urutan evaluasi: status (masih menunggu) → keabsahan notifikasi
    (`gateway_ref` = `payments.gateway_ref`, nominal = `payments.amount` dengan `Prisma.Decimal` — presisi DECIMAL, bukan
    float; metode kelompok gateway QRIS/e-wallet/VA & opsi online) → batas `expired_at < now` (ketat, sama dengan BR-06).
    Berlaku → UPDATE `payments` (PRIMARY KEY) → UPDATE `orders` → riwayat & notifikasi lewat recorder C1 (sistem).
    `simulatePaid` kini hanya urusan pelanggan: production 403 (sebelum transaksi), `lockMyOrder` (kepemilikan → 404 &
    kunci), panggil fungsi gateway dengan `gateway_ref`/nominal dari baris pembayaran sendiri (bukan dari klien), lalu
    terjemahkan: `NOT_PENDING`/`EXPIRED` → 409 dengan pesan LAMA, `INVALID_NOTIFICATION` → 409 "Notifikasi pembayaran
    tidak valid." Email setelah commit (emailAfterCommit). Rute, respons, dan frontend tidak berubah.
  - Urutan kunci TIDAK berubah dari C1–C3: `orders` X → `payments` (PK, `X,REC_NOT_GAP`) → `orders` → INSERT riwayat &
    notifikasi (`users` S pelanggan; `changed_by` NULL → tanpa kunci admin). Interaksi: BR-06 (lunas XOR batal, kunci
    `orders` sama), BR-07 (tidak beririsan — Bayar di Toko bukan jalur gateway), batal pelanggan & ganti metode
    (berurutan di `orders` X), checkout pelanggan yang sama (tanpa kunci indeks `payments_order_id_fkey`).
  - File baru: `server/src/services/paymentGateway.service.js`, `server/tests/paymentGateway.test.js`,
    `server/tests-mysql/15-payment-gateway.it.test.js`. Diubah: `services/payment.service.js` (`simulatePaid`),
    `utils/businessConstants.js` (`GATEWAY_PAYMENT_REASON`, `GATEWAY_PAYMENT_GROUPS`), `tests/helpers/orderDb.js` (op
    `payment.update`). Tanpa perubahan rute, frontend, schema/migrasi, atau dependensi; uji lama (`paymentRoute`,
    `paymentMethodStale`, C1–C3) lulus tanpa diubah.
  - **Terverifikasi:** `npm test` 691/691 (C3 679; +12 uji: batas sebelum/tepat/sesudah `expired_at`, NOT_PENDING (lunas,
    dibatalkan, Bayar di Toko, payment paid/expired/failed/refunded), INVALID_NOTIFICATION (`gateway_ref`, nominal,
    nominal bukan angka/NaN, metode Bayar di Toko, opsi bukan online), presisi DECIMAL (56500 = 56500.00; nilai yang sama
    menurut `Number` ditolak), tanpa penulisan saat tidak berlaku, urutan orders → payments (PK) → orders → riwayat →
    notifikasi, idempoten (409 pesan lama), 409 EXPIRED, production 403 tanpa transaksi, 404 pelanggan lain, nominal dari
    klien diabaikan, rollback, status berubah selagi menunggu kunci). Kontrol negatif unit: perbandingan `Number` → 1
    gagal; tanpa cek `expired_at` → 4 gagal; tanpa cek `gateway_ref` → 1 gagal; tanpa cek metode → 2 gagal.
    MySQL 8.0.46 harness penuh 01–15 pada container baru: **113/113 lulus, `lock_deadlocks` 0** (`lock_timeouts` 10 — sama
    dengan run C3).
    · G1 normal (1 riwayat sistem, 1 notifikasi, email setelah commit) & EXPIRED 409 tanpa perubahan. G2 × job BR-06 dua
      urutan antre → yang pertama menang, lunas XOR batal. G3 × batal pelanggan dua urutan (lunas lalu batal → `refunded`;
      batal lalu 409), refund poin sekali. G4 × ganti metode dua urutan: ke VA (gateway_ref tetap → lunas) & ke Bayar di
      Toko (→ simulasi 409). G5 10 simulasi lewat 2 proses server → 200 × 1 + 409 × 9, satu riwayat Dikonfirmasi. G6a ×
      checkout pelanggan yang sama × 3 → simulasi memegang `orders` X tanpa kunci `payments_order_id_fkey`, 0 deadlock; G6b
      simulasi + 2 checkout × 10 → semua 200/201, 0 deadlock. G7 rollback trigger → 500, payment tetap `pending`, lalu
      pulih. G8 server `NODE_ENV=production` → 403 tanpa perubahan. G9 beban × 15 (simulasi + job BR-06/BR-07 + batal +
      ganti metode + checkout, 2 server): tanpa 5xx, 0 pelanggaran, 0 deadlock.
    · Kontrol negatif MySQL (kode dikembalikan & diverifikasi identik): tanpa kunci pesanan → G5 200 × 8, riwayat &
      notifikasi 9 (ganda); `UPDATE payments WHERE order_id` → G6a deadlock nyata (memegang `payments_order_id_fkey` X);
      tanpa penolakan production → G8 gagal; tanpa cek `expired_at` → G1 gagal.
  - Keterbatasan: (1) notifikasi yang diproses setelah `expired_at` ditolak (W3) — bila gateway sungguhan melunasi tepat
    sebelum batas tetapi notifikasinya terlambat, pesanan tetap dibatalkan BR-06 dan dana perlu dikembalikan manual
    (SPEC §10: refund hanya dicatat; tidak ada refund otomatis); (2) belum ada callback HTTP sungguhan — rancangan bila
    kelak diperlukan: rute terpisah tanpa auth pelanggan, verifikasi tanda tangan HMAC dengan secret gateway, kunci pesanan
    berdasarkan `gateway_ref`, lalu `applyGatewayPayment` (idempoten lewat hasil `NOT_PENDING`); (3) metode yang
    dinonaktifkan AD-11 setelah pesanan dibuat tetap dianggap sah untuk notifikasi (sah = kelompok gateway, bukan
    `is_active`), karena pelanggan sudah menerima kode bayarnya.
  **C5 — Audit Log (FR-37): selesai, di-commit & di-push `773a476`** (keputusan K1–K5 & B1–B5 saat audit).
  - Tabel `audit_logs` apa adanya (tanpa perubahan schema/migrasi): `user_id` = admin pelaku, `action` (≤ 50 karakter,
    konstanta `AUDIT_ACTION`), `entity` = nama tabel (`AUDIT_ENTITY`), `entity_id` = primary key, `created_at` = `now`
    dibulatkan KE BAWAH ke detik penuh (`toAuditTime`; kolom DATETIME(0) — MySQL sendiri membulatkan ke detik terdekat,
    terbukti di A0: `…30.987` mentah tersimpan `…31`). Tanpa nilai lama/baru, tanpa data sensitif, tanpa endpoint/layar baca.
  - Service baru `services/auditLog.service.js`: `lockAuditActor(tx, actorId)` (`SELECT user_id, is_active FROM users …
    FOR SHARE`; tidak ada / nonaktif → 401 `SESSION_INVALID` "Akun tidak ditemukan atau tidak aktif." tanpa menulis apa
    pun), `recordAudit(tx, …)` di transaksi bisnis yang sama (rollback = tanpa audit; INSERT audit gagal = perubahan
    bisnis ikut batal), `decimalChanged` (Prisma.Decimal, 56500 = 56500.00).
  - Titik audit: AD-04 ubah status (`update_order_status`, `orders`/order_id), tandai lunas (`mark_order_paid`,
    `orders`/order_id), harga produk (`update_product_price`, `products`), harga varian yang sudah ada
    (`update_variant_price`, `product_variants`; dibandingkan dengan nilai tersimpan SEBELUM penulisan), harga opsi custom
    cake (`update_custom_option_price`, `custom_options`), rencana stok harian (`update_daily_stock_plan`,
    `daily_stocks`/stock_id; per baris yang `qty_planned`-nya benar-benar berubah), koreksi stok bahan
    (`correct_raw_material_stock`, `raw_materials`; hanya bila kolom `stock` ditulis), stok masuk (`raw_material_stock_in`,
    `raw_materials`/material_id). Tidak dicatat: nilai sama, data baru, edit nama/satuan/minimum bahan, 400/404/409/403/401,
    job sistem & aksi pelanggan.
  - Urutan kunci (K4/K5): master data → `users` pelaku S SEBELUM `store_settings` X; stok masuk → pelaku S → baris bahan X;
    AD-04 & tandai lunas → `orders` X → pelaku S → validasi → tulis → audit; `markOrderPaid(adminId, …)` membaca id
    pembayaran tanpa kunci lalu UPDATE `payments` berdasarkan PRIMARY KEY. `actorId` dari `req.user.userId`; rute, respons,
    dan frontend tidak berubah.
  - File baru: `server/src/services/auditLog.service.js`, `server/tests/auditLog.test.js`,
    `server/tests-mysql/16-audit-log.it.test.js`. Diubah: `utils/businessConstants.js`, `services/adminOrderActions.service.js`,
    `adminProductSave.service.js`, `adminCustomOption.service.js`, `adminDailyStock.service.js`,
    `adminRawMaterial.service.js`, rute admin `order`, `product`, `customOption`, `stock`, `rawMaterial` (meneruskan
    `req.user.userId`), uji `tests/helpers/catalogDb.js`, `adminOrderActionsRoute`, `adminCustomOptionRoute`,
    `adminProductRoute`, `adminStockRoute` (urutan kunci yang diharapkan kini diawali kunci pelaku), dan
    `tests-mysql/04-staff-deadlock.it.test.js` (lihat perubahan perilaku di bawah).
  - **Perubahan perilaku yang disengaja (B2), tercatat di uji lama:** di `04` D2-kontrol & D2a, PATCH menonaktifkan Staf
    commit lebih dulu lalu AD-04 Staf yang sama memperoleh FOR SHARE → kini 401 `SESSION_INVALID` tanpa perubahan pesanan
    (sebelum C5: 200 dengan `changed_by` admin yang sudah nonaktif). Asersi 0 deadlock & tanpa kunci tertinggal tetap.
  - **Terverifikasi:** `npm test` 707/707 (C4 691; +16: `auditLog.test.js` 10, `adminOrderActionsRoute` +6). Kontrol
    negatif unit (kode dikembalikan & diverifikasi identik): `is_active` diabaikan → 3 gagal; `created_at` tanpa pembulatan
    → 8 gagal; tanpa audit tandai lunas → 3 gagal; kunci pelaku sesudah `store_settings` → 2 gagal; entity stok masuk salah
    → 1 gagal. MySQL 8.0.46 harness penuh 01–16 pada container baru: **125/125 lulus, `lock_deadlocks` 0**
    (`lock_timeouts` 10 — sama dengan run C3/C4, semuanya skenario timeout yang disengaja).
    · A0 `created_at` = detik ke bawah. A1 8 titik audit (Staf & Owner) dengan isi baris tepat; nilai sama / data baru /
      400 / 409 → 0 audit. A2 trigger menolak INSERT `audit_logs` → 7 jenis operasi 500, data bisnis & riwayat tidak
      berubah. A3 dua admin bersamaan dengan nilai BERBEDA (harga 41000/42000, rencana 90061/90062, stok masuk 1.25/2.75) →
      2 audit per pasangan dengan pelaku masing-masing, nilai akhir = audit terakhir, stok = jumlah, 0 deadlock. A4 10×
      Selesai (Staf & Owner) → 200 × 1 + 409 × 9, tepat 1 audit dengan pelaku = `changed_by` pemenang.
    · A5 (deterministik): harness memegang `users` X pelaku + `UPDATE is_active = 0`; request admin menunggu kunci
      `S,REC_NOT_GAP` baris pelaku — commit → 401 `SESSION_INVALID` tanpa perubahan/audit; rollback → 200 + 1 audit
      (harga produk, AD-04, tandai lunas). A6 (deterministik): transaksi admin sudah memegang S pelaku (ditahan di
      `store_settings` / baris pelanggan) → PATCH nonaktif ASLI menunggu `X` baris pelaku → transaksi admin commit + audit →
      PATCH 200 → request berikutnya 401 (master data & AD-04).
    · A7 master data × ubah status akun (`users` X → `store_settings` X) × 3 → semua commit, 0 deadlock. A8 tiga pihak
      tandai lunas × ubah status akun × checkout pelanggan lain × 3 → semua commit, 0 deadlock; saat menunggu pelaku,
      tandai lunas belum memegang kunci `payments`. A9 pelanggan 403, tanpa token 401, admin nonaktif 401 → 0 audit. A10
      beban × 15 (harga ×2, rencana & tandai lunas oleh admin yang dinonaktifkan/diaktifkan bergantian lewat PATCH asli,
      stok masuk, AD-04, checkout, simulasi C4, job C2/C3): 401 hanya untuk admin yang sedang nonaktif (7 + 7), tanpa 5xx,
      audit = perubahan berhasil, 0 deadlock, tanpa kunci tertinggal.
    · Kontrol negatif MySQL (dijalankan terpisah per skenario, kode dikembalikan & diverifikasi identik): kunci pelaku
      SESUDAH `store_settings` → A7 deadlock nyata (`lock_deadlocks` 1: simpan produk memegang `store_settings` X & menunggu
      S pelaku; ubah status akun memegang X pelaku & menunggu `store_settings`); tanpa kunci pelaku di awal + `UPDATE
      payments WHERE order_id` → A8 deadlock nyata tiga pihak (`lock_deadlocks` 1: tandai lunas memegang next-key
      `payments_order_id_fkey` X & menunggu S pelaku saat INSERT audit; ubah status akun memegang X pelaku & menunggu
      `store_settings`; checkout memegang `store_settings` & menunggu insert intention `payments_order_id_fkey`).
  - Keterbatasan: (1) audit tidak menyimpan nilai lama/baru (kolom tidak ada di SPEC §8); (2) admin yang dinonaktifkan
    setelah transaksinya memperoleh kunci pelaku tetap menyelesaikan transaksi itu (A6) — penonaktifan berlaku untuk
    request berikutnya; (3) tidak ada layar/endpoint baca audit (FR-37 tanpa layar).
- 6.6 (**selesai — CP0 – CP8**; branch `feat/step-6.6-frontend-api-integration` dari `origin/main` `cbab4cf`). Urutan
  disetujui: CP0 lingkungan & baseline → CP1 error API → CP2 identitas & autentikasi → CP3 sinkron keranjang akun →
  CP4 checkout & pembayaran → CP5 foto & upload → CP6 kontrak form admin → CP7 "tidak ditemukan" & zona waktu → CP8
  verifikasi seluruh layar. Gap audit G1 – G16 (lihat laporan audit 6.6); butir di bawah hanya yang sudah dikerjakan.
  **CP0 — lingkungan & baseline: selesai (tanpa perubahan kode).** `npm ci` client & server dari lockfile (tanpa
  ketidaksesuaian), MySQL 8.0.46 di container terpisah (tmpfs) + `migrate deploy` + seed, `/api/health` ok, CORS dari
  `localhost:5173` ok. Baseline: client unit 142/142, server 707/707, build ok, lint 0 error/2 warning (`Toast.jsx`),
  smoke API 55/55, harness MySQL 01–16 **124/125**. Pengecualian baseline: `14-auto-cancel-pay-at-store` P1b gagal bila
  dijalankan setelah 17.00 WIB — fixture (`helpers/autoCancelFixtures.js`) mengasumsikan tanggal siap pre-order = besok,
  padahal setelah batas jam pre-order menjadi H+2 = hari `D()` yang ditutup uji; bukan bug BR-07 (tidak diubah). Seed
  default `SEED_ANCHOR_DATE` 2026-10-16 membuat job membatalkan pesanan contoh lama saat server start; uji layar penuh
  (CP8) memakai database baru dengan `SEED_ANCHOR_DATE` = hari uji.
  **CP1 — penanganan error API (G3, G4): selesai, commit `b9e7390`.** `apiClient` meneruskan `fieldErrors` 4xx
  (`createApiError(message, status, code, { fieldErrors, cause })`); gagal tanpa respons HTTP → status 0, kode
  `CLIENT_NETWORK_ERROR`, pesan "Tidak dapat terhubung ke server. Periksa koneksi internet Anda dan coba kembali.";
  respons tak terbaca → `CLIENT_INVALID_RESPONSE` dengan status HTTP asli; `AbortError` diteruskan apa adanya. Kode baru
  di `CLIENT_REQUEST_ERROR_CODE` (bukan `CLIENT_ERROR_CODE`) agar gangguan jaringan tidak membuang data yang tampil.
  Diuji: unit 156/156; browser mode API — AD-06 harga 3 desimal → `fieldErrors.price` tampil di field; API dimatikan →
  pesan koneksi di Dashboard & C-02.
  **CP2 — identitas & autentikasi (FR-01 – FR-03 · FR-26 · BR-04 · SPEC §2/§6/§7/§10): selesai.** Tanpa perubahan
  backend, schema, kontrak API, atau dependensi.
  - CP2a guard rute (`utils/routeAccess.js`, satu tabel peran per halaman untuk `AppRoutes`, `ProtectedRoute`,
    `RoleRoute`, dan validasi return path): tamu & sesi berakhir di `/admin/*` → `/admin/login` (sebelumnya `/masuk`);
    halaman khusus pelanggan (checkout, bayar, pesanan, akun, notifikasi) hanya peran customer — Staf/Owner dialihkan ke
    halaman awal perannya SEBELUM halaman memanggil API (dulu 403 tampil di layar); halaman publik tetap terbuka.
    Return path setelah login (C-02 & AD-01) hanya path internal yang boleh dibuka peran tersebut: URL absolut, `//host`,
    backslash, karakter kontrol, path admin tak dikenal, dan halaman login ditolak; path dinormalisasi dulu (traversal
    `/katalog/../admin/laporan` ditolak untuk Staf). Proteksi server (`auth` + `requireRole`) tidak berubah.
  - CP2b identitas: `PengaturanPage`/`AdminAccountsPanel` ("Akun Anda", temuan 6.4.10 (1)), `AkunPage`, `BerandaPage`,
    `useWishlist` memakai `getSessionUserId` / `isSameUserId` (mock `user_id` angka & API `userId` string).
  - CP2c: tombol Google tetap tampil (SPEC §10); di mode API hanya informasi "belum tersedia" tanpa request (dulu
    `POST /auth/google` → 404); mode mock tetap masuk sebagai pelanggan demo. Petunjuk OTP C-04 sesuai mode (console
    browser / console server) dengan kalimat netral "Jika … terdaftar".
  - CP2d: HP AKUN (daftar, ubah profil, akun staf) = aturan server `^\+62\d{8,13}$` setelah spasi/()/- dihapus
    (`validateAccountPhone`); dulu client menerima +62 + 7 digit (ditolak server) dan menolak +62 + 12–13 digit (sah di
    server). Temuan: server punya DUA aturan HP — HP penerima alamat & WhatsApp toko memakai 9–13 digit total
    (`address.validator`, `adminSettingsRules`), jadi `validatePhone` untuk keduanya TIDAK diubah. Pesan gagal
    autentikasi mode mock = server: login (akun tidak ada/sandi salah/nonaktif) "Email/HP atau kata sandi salah.",
    registrasi ganda "Email atau nomor HP sudah terdaftar.", lupa sandi selalu pesan yang sama (OTP hanya dibuat untuk
    akun yang ada), reset "OTP tidak valid, kedaluwarsa, atau sudah digunakan." Uji e2e lama `step-5.8` (akun nonaktif)
    disesuaikan.
  - Masa berlaku OTP mock = server (penyesuaian akhir CP2): server `auth.service` → `expiresAt` = permintaan + 10 menit,
    OTP sah hanya selama `expiresAt > now` (tepat di batas sudah ditolak), sekali pakai, dan permintaan baru menonaktifkan
    OTP aktif sebelumnya. Mock sebelumnya 5 menit dan masih menerima tepat di batas (`now > expires_at`); kini
    `OTP_VALID_MINUTES` = 10 (`constants/auth.js`) dan ditolak bila `now >= expires_at`. Permintaan baru tetap
    menggantikan OTP lama (satu record per email). Hitung mundur kirim ulang 60 detik hanya di UI (server tidak
    membatasi kirim ulang — lihat backlog keamanan). Backend tidak berubah.
  - Uji: client unit 186/186 (+30: `routeAccess` 9, `sessionUserId` 2, `authService` API 5 & mock 11 — termasuk 5 uji
    batas OTP: 10 menit, 1 ms sebelum batas sah, tepat di batas & sesudahnya ditolak, sekali pakai, permintaan baru
    menggantikan yang lama; sensitivitas: aturan lama 5 menit → 3 uji gagal, `>` di batas → 1 uji gagal —
    `accountPhone` 3);
    server 707/707; build ok; lint 0 error/2 warning; smoke API 55/55. Browser 390 & 1440 px — mode API 44/44 per lebar
    (login 3 peran, registrasi + reset sandi dengan OTP dari console server, sesi kedaluwarsa pelanggan & owner kembali
    ke halaman asal, akses per peran tanpa request API pelanggan, return path & penolakan open redirect, Google tanpa
    request); mode mock 39/39 per lebar tanpa request ke API. Data uji MySQL: akun baru tersimpan (HP dinormalisasi),
    `password_resets` terpakai. Regresi e2e mode mock lama (`tests/step-5.x`): 5.1 cart 40/40, func 55/55, unit 37/37,
    5.2 56/56, 5.3 76/76, 5.5 56/56, 5.6 80/80 + regresi 18/18, 5.7 90/90, 5.8 67/67.
  - **Backlog keamanan — pekerjaan terpisah (checkpoint/CR backend sendiri, TIDAK dikerjakan di CP2):** hasil uji CP2:
    10 login salah beruntun semuanya 401 tanpa pembatasan. Middleware `rateLimit` sudah ada (dipakai simpan desain
    custom cake) dan bisa dipakai ulang.
    · SEC-1 Pembatas laju `POST /api/auth/login` (per IP dan per identifier) — mencegah tebak sandi.
    · SEC-2 Pembatas laju `POST /api/auth/forgot-password` — mencegah banjir permintaan OTP; server saat ini tidak
      membatasi kirim ulang (hitung mundur 60 detik hanya di UI).
    · SEC-3 Pembatas laju `POST /api/auth/reset-password`.
    · SEC-4 Perlindungan percobaan OTP berulang: OTP 6 digit (10⁶ kemungkinan) bisa dicoba tanpa batas selama 10 menit;
      perlu batas percobaan gagal per OTP/akun (mis. OTP dinonaktifkan setelah N kali salah). SPEC §8 `password_resets`
      tidak punya kolom hitungan percobaan — keputusan desain (penyimpanan in-memory vs kolom baru lewat CR) termasuk
      pekerjaan ini.
    Tetap tercatat sebagai asumsi prototype (6.3): JWT di localStorage dan tanpa pencabutan token saat keluar/ganti
    sandi.
  **Hotfix N1 — `data: null` (temuan audit CP3, terpisah dari CP3): selesai.** `apiClient` mengembalikan
  `json.data ?? json`, sehingga respons sah `{ status: 'success', data: null }` (`GET /api/products/:id/reviews` untuk
  produk tidak ada/nonaktif) berubah menjadi seluruh body respons dan C-10 `/produk/999999/ulasan` crash di mode API
  ("reading 'filter'"); mode mock menampilkan "Produk tidak ditemukan". Kini properti `data` yang ADA dikembalikan apa
  adanya (termasuk null/false/0); body tanpa `data` (forgot/reset password) tetap utuh. Uji: 5 regresi di
  `apiClient.test.mjs` (kode lama: kasus null gagal), client unit 191/191, browser API & mock 390/1440 px tanpa error
  halaman dan tanpa request API di mode mock. Id tidak valid (400 `INVALID_ID`) di ulasan tetap pekerjaan G11/CP7.
  **CP3 — sinkronisasi keranjang akun (FR-04 · FR-11 · BR-04 · G1/G2): selesai.** Tanpa perubahan backend, schema,
  migrasi, kontrak API, atau dependensi. Titik integrasi CP2 yang diubah hanya satu baris di `MasukPage`/`DaftarPage`
  (`await syncCartAfterLogin(user)` menggantikan `mergeGuestCart`); CP1, N1, dan logika autentikasi CP2 lain tidak berubah.
  - Arsitektur "lokal dulu, dikonfirmasi server": UI tetap membaca/menulis `useCartStore` secara sinkron; engine
    (`services/cartSync.js` siklus hidup, `cartSyncReconcile.js` + `cartSyncSteps.js` algoritma, `cartSyncState.js` status
    lokal, `cartSyncLock.js` kunci antar-tab, `cartStorage.js` kunci & journal, aturan murni `utils/rules/cartSync.js` &
    `cartSyncErrors.js`) menyalin ke `GET|PUT /api/cart/items` dan `POST /api/cart/merge` hanya di mode API untuk pelanggan
    login. Mode mock, tamu, dan staf/owner: tanpa request keranjang akun. Satu engine per tab (`useCartSync` di App; start
    ganda aman, stop ditunda satu tick → React StrictMode tidak menggandakan).
  - Namespace penyimpanan: mode mock tetap `ovenco_mock_cart_*`; mode API `ovenco_api_cart_*` + catatan
    `ovenco_api_cartsync_*` (base, provenance tamu, attempt, blocked, generasi, journal). **Data lama `ovenco_mock_cart_*`
    tidak dipindahkan ke namespace API** (sumbernya tidak bisa dibedakan antara mode mock dan API) **dan tidak dihapus/diubah.**
    Tujuh berkas uji unit mode API diperbarui hanya kunci penyimpanannya.
  - Rekonsiliasi (di dalam kunci antar-tab per pemilik; Web Locks, cadangan lease localStorage): NO_BASE (perangkat/lokal
    belum pernah sinkron) → GET bila kosong, selain itu `POST /cart/merge` — tidak pernah PUT ke snapshot yang belum
    sinkron; CLEAN → GET dan adopsi perubahan perangkat lain; LOCAL_CHANGED → GET → merge3(base, bagian akun lokal, server)
    → PUT hasilnya; item tamu (provenance per id lokal + design_token) SELALU lewat `POST /cart/merge` setelah PUT.
    Common ancestor: GET = base sebelum request; PUT = payload yang dikirim; merge = perkiraan hasil server
    (`predictServerMerge`, port aturan server: jumlah dijumlah per kunci, token null) atau seluruh lokal saat NO_BASE.
    Setelah setiap await lokal dibaca ulang + journal di-fold, jadi perubahan selama GET/PUT tidak tertimpa.
    Identitas baris lintas perangkat = `lineKey` (desain: `d:{design_id}` — design_id tidak berubah saat klaim, hanya
    user_id; dibuktikan kode & MySQL), signature konten kanonik mencakup ketujuh field bisnis dan diurutkan per lineKey.
  - Hasil tidak pasti (konservatif, dari pemeriksaan transaksi server): status 0, 2xx tak terbaca, semua 5xx, 4xx tanpa
    body server kita → UNKNOWN; hanya 4xx dari server kita (sebelum commit) = gagal pasti. Attempt `sending` ditulis
    sebelum fetch; ditemukan di dalam kunci = crash → UNKNOWN. **Merge tidak pernah dikirim ulang otomatis:** GET = hasil
    yang diharapkan → applied; selain itu UNCONFIRMED → sinkronisasi akun di perangkat itu **paused** (tanpa PUT/POST
    otomatis; GET boleh; item tamu & perubahan lokal tetap tersimpan dan terlihat; notifikasi sekali). Tidak ada
    rekonsiliasi manual implisit; pemulihan manual butuh persetujuan terpisah. PUT tidak pasti → GET → ancestor per baris
    (server = payload → P; server = sebelum PUT → B0; lainnya → P) → merge3 → hasil gabungan dikirim (bukan payload lama).
  - Multi-tab: setiap perubahan keranjang akun ditulis dulu sebagai entri journal immutable (kunci unik per tab + seq),
    lalu kunci keranjang, lalu token generasi; engine mem-fold entri urut (ts, tab, seq) dan menghapus HANYA kunci yang
    sudah diproses. Temuan saat uji: dua tab yang menambah baris pada milidetik yang sama mendapat `cart_item_id` sama
    (Date.now) sehingga satu baris hilang saat fold → baris BARU kini diberi id ber-garam per tab
    (`useCartStore.withTabUniqueNewIds`, tetap bilangan bulat aman; aturan `nextCartItemId` Step 5.1 tidak diubah).
  - Checkout memakai keranjang lokal (dibuktikan: `POST /api/orders` memvalidasi `items` request, tidak membaca
    `cart_items`; desain tamu belum diklaim tetap sah lewat token). Setelah pesanan berhasil, `PembayaranPage` menunggu
    `flushCartSync()` (tidak pernah melempar, tidak pernah memicu pesanan ulang; gagal → pending).
  - Uji: client unit **233/233** (+42: `cartSyncRules` 9, `cartSync` 25 engine, `cartSyncTabs` 5 dua store nyata dengan
    interleaving dipaksa — lost update, tulis selama fold, crash di antara journal & kunci, crash engine sebelum hapus,
    baris sama dua tab; `cartSyncMock` 3); server 707/707; build ok; lint 0 error/2 warning (`Toast.jsx`); smoke API 55/55.
    Integrasi MySQL dengan engine & `apiClient` asli (17/17): merge tamu ke server berisi, PUT, perangkat baru + nama,
    klaim desain tamu (design_id tetap, user_id terisi), respons merge hilang setelah commit (recovery, POST 1×, tidak
    ganda), merge tidak terkirim (paused, MySQL tidak berubah), checkout saat paused (seluruh isi lokal masuk pesanan, 1×),
    PUT respons hilang + perubahan perangkat lain dipertahankan, checkout sebagian. Browser mode API 390 & 1440 px
    (17/17 per lebar): tamu → login → MySQL ∪, perangkat baru, stepper, dua tab, merge respons dibuang (route) → reload →
    tidak ganda, merge diblokir → paused + notifikasi, logout dengan PUT gagal → login → terkirim, staf tanpa request,
    checkout UI dengan tab kedua menambah item saat `POST /orders` diproses → server tinggal item itu. Regresi: CP2 browser
    API 44/44 & mock 39/39 per lebar, N1 8/8, e2e mode mock lama `step-5.1`–`5.8` semua lulus (40/40, 55/55, 37/37, 56/56,
    76/76, 56/56, 80/80, 18/18, 90/90, 67/67). Uji MySQL/browser memakai database uji `ovenco_step66_today` (seed hari uji).
  - **Keterbatasan (tanpa perubahan backend):** (1) setelah checkout saat paused, keranjang server tetap berisi item yang
    sudah dipesan (subtract-only PUT tidak dikerjakan — keputusan pemilik project); perangkat lain akun yang sama masih
    melihatnya; (2) paused bisa berlangsung lama (tidak ada aksi pemulihan); (3) dua perangkat menulis tumpang tindih →
    last-write-wins (GET→PUT tidak atomik, tanpa versi/ETag); merge3 best-effort, konflik baris sama: lokal menang,
    perubahan tanggal/catatan = identitas baru; (4) 500 yang pasti rollback tetap UNKNOWN (body server tidak membedakan
    fase); (5) perangkat yang belum pernah sinkron dan merge-nya tidak pasti hanya menampilkan isi lokalnya sampai merge
    dikonfirmasi; (6) pesanan tanpa idempotensi di server (dua POST identik → dua pesanan) — frontend menjamin satu kali
    kirim (tombol terkunci, apiClient tidak mengirim ulang); (7) keranjang tamu antar-tab tetap tanpa journal (perilaku
    lama); (8) keranjang akun tetap di localStorage setelah logout (keputusan 4; hanya dimuat untuk pemiliknya).
  **CP4 — checkout & pembayaran mode API (FR-12 – FR-16 · FR-18 · FR-20 · BR-05 – BR-07 · BR-09 · BR-10 · C-13 – C-18 ·
  C-24): selesai.** Verifikasi end-to-end di browser mode API + MySQL uji (database baru, seed hari uji; akun demo
  pelanggan; pembayaran hanya simulasi), viewport 390 & 1440 px: pickup, delivery (alamat utama + ongkir; alamat di luar
  radius diblokir), voucher WEEKEND15, tukar poin, QRIS, ganti metode (QRIS → GoPay), Bayar di Toko, Simulasikan Lunas →
  Dikonfirmasi, batal pelanggan (stok, klaim voucher + kuota, dan poin kembali; payment `failed`), auto-cancel BR-06
  (`expired_at` digeser ke masa lalu) dan BR-07 (`ready_date` digeser ke kemarin) oleh job — payment `expired` sesuai
  desain 6.5 K2, riwayat status & notifikasi C-24 tercatat dan tampil. Tanpa perubahan backend, schema, kontrak API, atau
  dependensi.
  - **Bug G15 (diperbaiki):** slot hari ini dihitung dengan zona waktu PERANGKAT (`getTimeSlotOptions` membaca
    `getHours()`/`toDateKey()` dari `new Date(ctx.now)`), sedangkan server memvalidasi dalam WIB. Browser UTC pada 10.xx WIB
    menawarkan slot 07–09 & 09–11 lalu ditolak server ("Pilih slot waktu dalam jam operasional."); perangkat di depan WIB
    (WITA/WIT) menonaktifkan slot yang masih sah. Perbaikan minimal: `useCheckoutForm` mode API memakai
    `toZonedWallClock(ctx.now)` (`utils/date.js`, `Intl.DateTimeFormat` zona `STORE_TIME_ZONE = 'Asia/Jakarta'` di
    `constants/storeConfig.js`); mode mock tetap `new Date(ctx.now)` (jam perangkat, sama dengan mockClock).
    `getTimeSlotOptions` dan `isPastPreorderCutoff` tidak diubah (batas pre-order mode API berasal dari server).
  - Uji: client unit 238/238 (+5 `zonedWallClock`: zona proses UTC, Jakarta, Tokyo, New York, Makassar; lewat tengah malam
    WIB; bukti perilaku lama salah); server 707/707; build ok; lint 0 error/2 warning; smoke API 55/55; suite CP4 browser
    36/36 per lebar (13 skenario + G15 di browser UTC, Asia/Jakarta, Asia/Tokyo — slot lewat tidak ditawarkan, slot
    mendatang tersedia, pesanan dengan slot pertama diterima server); regresi mock: e2e `step-5.1`–`5.8` lulus semua,
    CP2 mock 39/39 per lebar.
  - Keterbatasan yang tetap: keranjang server setelah checkout saat paused (CP3); tampilan jam mengikuti zona perangkat
    (G12, CP7).
  **CP5 — foto produk & unggahan (G5, G6 · FR-30 · FR-05 · FR-06 · FR-35 · AD-06 · AD-10 · C-04 · C-05 · C-10): selesai.**
  Tanpa perubahan backend, schema, migrasi, kontrak API, atau dependensi; batas 5 foto tetap; mode mock tidak berubah.
  - **Bug G5 (diperbaiki):** AD-06 mode API mengirim JSON dengan foto baru sebagai data URL di `image_url` → server
    400 "Foto baru harus diunggah sebagai file, bukan data URL." dan foto tidak tersimpan. Perbaikan di
    `services/adminProductService.js` (`toProductRequestBody`, hanya mode API): foto tersimpan → `{ image_id }`; foto baru
    (data URL hasil kompresi yang sudah ada) → `dataUrlToBlob` → file `photos` + `{ file_index: n }`, data lain sebagai
    string JSON `product` (multipart sesuai kontrak server); urutan = `sort_order`. Tanpa foto baru (termasuk hapus foto
    / `photos: []`) tetap JSON; `photos` tidak dikirim → body apa adanya; data URL tak terbaca → "Foto produk tidak bisa
    dibaca. Pilih ulang foto." tanpa request. `saveProduct` menjadi `async` (error → promise ditolak).
  - **Bug G6 (diperbaiki):** path unggahan `/uploads/products/…` dimuat dari origin frontend (Vite menjawab `text/html`)
    → placeholder di katalog/detail/keranjang/admin. `ProductImage` dan foto ulasan `AdminReviewCard` kini memakai
    `toUploadUrl` (origin API); `/images/…`, data URL, dan URL absolut apa adanya. Pemeriksaan tambahan srcSet: tidak ada
    bug — `productImageSrcSet` hanya membuat srcset untuk `/images/products/*.webp`, sehingga foto unggahan (termasuk
    `.webp`) tidak punya kandidat srcset relatif; dikunci regression test `productImageUrls.test.mjs`.
  - Uji: client unit 249/249 (+11: `adminProductPhotos` 7 mode API, `adminProductPhotosMock` 1, `productImageUrls` 3);
    server 707/707; build ok; lint 0 error/2 warning (`Toast.jsx`). Browser mode API + MySQL uji, 390 & 1440 px: suite
    CP5 15/15 per lebar (1 foto multipart 200 & tersaji dari API, 2 foto sekaligus, total 5, form "(5/5)" menolak foto
    ke-6 tanpa request, edit foto lama + baru & jadikan utama, file yang dilepas 404, hapus foto JSON → 4, tampil dari
    origin API di daftar admin, kartu katalog, galeri detail, keranjang, foto ulasan AD-10 & C-10; aset `/images` tetap
    dari origin frontend; 0 error halaman); server menolak 6 file → 400 "Maksimal 5 foto". Audit srcSet (termasuk foto
    unggahan `.webp` sementara): 29 gambar unggahan, 0 dengan srcset, 0 request `/uploads/` ke origin Vite, 43/43 gambar
    lokal tetap ber-srcset. Mock: foto tersimpan sebagai data URL & tampil, 0 request API. Regresi: CP2 mock 39/39 & API
    44/44, CP3 browser 17/17, smoke API 55/55, e2e mock `step-5.1`–`5.8` lulus semua.
  - Keterbatasan yang tetap: foto dikompres ke JPEG di browser sebelum diunggah (perilaku lama); file unggahan yatim saat
    simpan gagal tidak dibersihkan (server, di luar CP5); alur unggah foto ulasan pelanggan tidak diubah.
  **CP6 — kontrak form admin (G7, G8, G13, G17 · FR-32 · FR-34 · FR-36 · BR-10 · AD-07 · AD-09 · AD-11): selesai.** Tanpa
  perubahan backend, schema, migrasi, kontrak API, atau dependensi; `useProductForm` & `DailyStockEditor` tidak diubah.
  Kontrak aktual server: `expected_stock` milik form **Bahan Baku** AD-07 (`PUT /api/admin/raw-materials/:id`) dan
  `expected_quota` milik **sisa kuota voucher** AD-09 (`PUT /api/admin/vouchers/:id`) — tidak ada kuota produk.
  - **G7 (diperbaiki):** `RawMaterialFormModal` mode ubah mengirim stok form tanpa `expected_stock` → koreksi stok selalu
    400; edit nama/satuan ditolak bila sejak form dibuka ada stok masuk. Kini mengirim `expected_stock` = stok saat form
    dibuka (`withExpectedValue`, `utils/rules/expectedValue.js`); POST tanpa expected.
  - **G8 (diperbaiki):** `VoucherFormModal` mode ubah tidak mengirim `expected_quota` → ubah kuota selalu 400; edit judul
    ditolak bila kuota berubah karena checkout/pembatalan. Kini mengirim `expected_quota` = kuota saat form dibuka.
  - **Mock = API:** `saveRawMaterial` & `saveAdminVoucher` memakai `resolveExpectedUpdate` (port `resolveStockUpdate` /
    `resolveQuotaUpdate` server): nilai = awal form atau = database → kolom tidak ditulis (stok masuk / pemakaian sejak form
    dibuka utuh); nilai berubah tanpa expected → 400; expected basi → 409; pesan & `fieldErrors.stock` / `.quota` sama
    dengan server (`MATERIAL_STOCK_MESSAGE`, `VOUCHER_QUOTA_MESSAGE`; status `HTTP_STATUS_BAD_REQUEST/CONFLICT`). Dulu mock
    selalu menimpa nilai absolut.
  - **Konflik 409:** pesan tampil di field (Stok saat ini / Sisa kuota) + pesan umum; papan bahan baku / voucher dimuat
    ulang (`onConflict`), sehingga form yang dibuka ulang memakai nilai terbaru.
  - **G17 (diperbaiki):** `validateVoucher` (`utils/rules/adminPromo.js`) membandingkan `p.product_id === Number(id)`;
    API mengirim id produk string → voucher khusus produk selalu "Produk tidak ditemukan" (tidak bisa dibuat/diubah, termasuk
    edit judul WEEKEND15/CROISSANT20). Kini dibandingkan sebagai string; id angka (mock) tetap didukung; voucher umum tetap.
  - **G13 (diperbaiki):** form voucher, bahan baku, dan staf hanya menampilkan `err.message`. Kini `fieldErrors` server/mock
    tampil di field terkait (pola `useProductForm`), hilang saat field diubah; pesan umum tetap tampil (termasuk error
    tanpa field).
  - File: `components/admin/{RawMaterialFormModal,VoucherFormModal,AdminAccountFormModal,RawMaterialPanel}.jsx`,
    `pages/admin/{StokPage,PromoPage}.jsx`, `services/mock/{stockAdmin,promoAdmin}.js`, `utils/rules/{expectedValue (baru),
    adminPromo}.js`, `utils/businessRules.js`, `constants/{adminCatalog,adminPromo,apiErrors}.js`; uji baru
    `tests/unit/adminFormContracts.test.mjs` (9, mode API) & `adminFormContractsMock.test.mjs` (8, mode mock).
  - Uji: client unit 266/266 (+17); build ok; lint 0 error/2 warning (`Toast.jsx`). Browser mode API + MySQL uji (seed
    baru), 390 & 1440 px: suite CP6 21/21 per lebar — edit nama bahan + stok masuk bersamaan (expected_stock dikirim, stok
    masuk utuh), koreksi basi → 409 di field + muat ulang, buka ulang → koreksi tersimpan; nama bahan ganda → 400 di field;
    edit voucher khusus produk + pemakaian bersamaan (expected_quota, kuota utuh), ubah kuota basi → 409 di field + muat
    ulang, buka ulang → tersimpan; buat voucher khusus produk & umum → 201; kode ganda → 400 di field; staf dengan email
    pelanggan → 400 di field Email, hilang saat diubah, lalu 201; 0 error halaman. Bukti G17 sebelum perbaikan: versi HEAD
    `validateVoucher` dengan produk id string → "Produk tidak ditemukan". Mock browser 7/7 per lebar (aturan expected,
    konflik, G17, fieldErrors staf; 0 request API). Regresi e2e mock `step-5.7` 90/90 & `step-5.8` 67/67.
  - Keterbatasan yang tetap: form ubah yang tetap terbuka setelah 409 masih memakai nilai awal lama (pesan meminta
    memuat ulang; buka ulang form memakai data terbaru); edit informasi yang mengirim kembali nilai awal tidak pernah
    menimpa stok/kuota (desain server); cek email/HP ganda form staf tetap hanya terhadap akun admin di sisi form (server
    memeriksa semua pengguna dan error-nya kini tampil di field).
  **CP7 — "tidak ditemukan", zona waktu, Best Sellers (G11, G12, G14 · FR-05 · FR-09 · FR-10 · FR-27 · FR-30 · C-05 · C-10 ·
  C-11 · AD-02 · AD-06): selesai.** Tanpa perubahan backend, schema, migrasi, kontrak API, atau dependensi; G16 tetap
  diterima sebagai dokumentasi.
  - **G11 (diperbaiki):** respons "tidak ditemukan" server tidak dipetakan sehingga layar menampilkan ErrorState, padahal
    mock mengembalikan null: C-10 `GET /products/abc/reviews` → 400 `INVALID_ID`; C-11 `GET /custom-options` → 404
    "Custom cake sedang tidak tersedia." (produk custom nonaktif/tidak ada); AD-06 `GET /admin/products/:id` → 404 /
    400 `INVALID_ID`. `getProductReviews`, `getCustomCakeBuilder`, `getAdminProduct` kini memakai `isMissingResourceError`
    (pola `productDetailService`) → null → "Produk tidak ditemukan" / "Custom cake belum tersedia" / "Produk tidak
    ditemukan." Jaringan (status 0), 500, 401/403, dan 400 lain tetap dilempar (ErrorState). `data: null` (N1) tidak berubah.
  - **G12 (diperbaiki):** `formatDate`/`formatDateFull`/`formatDateShort`/`formatTime` memakai zona perangkat, sehingga di
    browser non-WIB mode API waktu pesanan bergeser (UTC: 02.48 untuk 09.48 WIB; New York: tanggal kemarin), dan
    `dateKeyOf` mengelompokkan notifikasi "Hari ini" menurut tanggal perangkat padahal `today_key` dari server (WIB). Kini
    timestamp (string ISO) mode API ditampilkan dalam `STORE_TIME_ZONE` dan `dateKeyOf` mode API memakai tanggal WIB
    (`toZonedWallClock`). Kolom DATE (ready_date, valid_from/valid_to, tanggal grafik) lewat `parseDateKey` (objek Date
    lokal) tetap zona perangkat → tidak pernah bergeser; string "YYYY-MM-DD" juga tidak bergeser. Mode mock tidak berubah
    (timestamp mock = jam dinding perangkat/mockClock, keputusan sama dengan CP4). Perhitungan tanggal bisnis tidak diubah.
  - **G14 (diperbaiki):** mock `computeBestSellers` memotong ke `limit` lalu C-05 menyaring produk nonaktif (daftar < 5),
    dan Dashboard AD-02 ikut menampilkan produk nonaktif. Kini sama dengan server (keputusan 6.4.6): nonaktif disaring
    SEBELUM dipotong, urut jumlah turun lalu id naik; C-05 & AD-02 memakai daftar yang sama. Produk terlaris laporan
    AD-08 (keputusan 6.4.7, termasuk produk nonaktif) tidak diubah.
  - File: `services/{reviewService,customCakeService,adminProductService,productService}.js`, `utils/format.js`,
    `utils/date.js`; uji baru `tests/unit/cp7NotFound.test.mjs` (6, API), `cp7Timezone.test.mjs` (7, API, zona perangkat
    UTC/Jakarta/Tokyo/New York/Makassar), `cp7TimezoneMock.test.mjs` (2, mock), `cp7Mock.test.mjs` (8, mock: G14 + G11).
    Kode lama (stash) gagal di uji bug: G11 2, G14 2, G12 4; uji regresi lulus di kedua versi.
  - Uji: client unit 289/289 (+23); build ok; lint 0 error/2 warning (`Toast.jsx`). Browser mode API + MySQL uji, 390 &
    1440 px: suite CP7 19/19 per lebar (C-10 `abc`/`999999` → tidak ditemukan, jaringan putus → ErrorState; C-11 custom
    nonaktif → belum tersedia, 500 → ErrorState, aktif → builder; AD-06 404 asli server → "Produk tidak ditemukan.", 500
    → ErrorState, produk ada → form; AD-03 di browser UTC/Tokyo/New York → waktu pesanan WIB & ready_date tidak bergeser;
    C-05 & panel AD-02 tanpa produk nonaktif, daftar penuh 5; 0 error halaman). Mock browser 7/7 per lebar (G11, G14, waktu
    mock tetap jam perangkat di browser UTC/Tokyo; 0 request API). Regresi: suite CP4 API 36/36 per lebar; e2e mock
    `step-5.1` (cart 40, func 55, unit 37), `5.2` 56, `5.3` 76, `5.5` 56, `5.6` 80 + regresi 18, `5.7` 90, `5.8` 67 lulus semua.
  - Keterbatasan yang tetap: mode mock tetap memakai zona perangkat (kontrak data mock); jam/tanggal yang tidak berasal
    dari timestamp server (sapaan Beranda, label bulan kalender dari kunci tanggal) tetap zona perangkat; pengujian zona
    waktu browser memakai `timezoneId` Playwright (UTC, Asia/Tokyo, America/New_York), bukan perangkat fisik.
  **CP8 — uji integrasi akhir (seluruh layar, responsive, mode API, persistence, Prisma Studio): selesai. Step 6.6
  selesai.** Tanpa perubahan kode aplikasi (tidak ada bug penghalang); tanpa perubahan backend, schema, migrasi, atau
  dependensi. Lingkungan: MySQL 8.0.46 di container dengan volume disk (database uji terisolasi `ovenco_step66`,
  `migrate deploy` + seed `SEED_ANCHOR_DATE` = hari uji), API :4000, Vite :5173 `VITE_USE_MOCK=false`
  (`VITE_API_URL` → `http://localhost:4000/api`).
  - **Seluruh layar (mode API), 390 / 768 / 1440 px: 80/80 per lebar.** C-01 – C-24 (onboarding kunjungan pertama &
    Lewati; masuk termasuk sandi salah → pesan API; daftar; lupa sandi; Beranda; Katalog dari API; filter C-07 sebagai
    bottom sheet/dialog < 1024 px & panel di desktop; pencarian; detail; ulasan; Custom Cake Builder; keranjang tersimpan di
    `cart_items` → checkout pickup → QRIS → Bayar → Simulasikan Lunas → Pesanan Berhasil (MySQL: `menunggu_pembayaran` →
    `paid`) → riwayat → detail → form ulasan → akun & ubah profil → voucher & poin → alamat → wishlist → notifikasi pesanan
    baru) dan AD-01 – AD-11 (Staf: AD-03 – AD-07, AD-10, form ubah produk; Owner: AD-02 – AD-11, ekspor Excel/PDF tersedia,
    modal Buat Voucher muat di layar). Per layar: teks penanda, tanpa ErrorState, tanpa overflow horizontal, tanpa gambar
    rusak; tanpa error JavaScript; respons API ≥ 400 yang tidak disengaja: **0** (satu-satunya 401 adalah uji sandi salah).
  - **Hak akses:** tamu → `/pesanan` → `/masuk`, `/admin/*` → `/admin/login`; pelanggan → `/admin/dashboard` ditolak;
    Staf → Dashboard/Laporan/Promo/Pengaturan → `/admin/pesanan` (menu tanpa keempatnya); Owner → `/checkout` ditolak.
  - **Responsive:** bottom nav 4 tab < 768 px, top nav ≥ 768 px; sidebar admin ≥ 1024 px, < 1024 px drawer (posisi nyata:
    di luar layar sebelum dibuka, di dalam layar saat dibuka, tertutup setelah navigasi); tabel admin di `TableScroll`;
    pemeriksaan visual screenshot C-13, AD-02, AD-03, AD-09 tanpa elemen terpotong.
  - **Mode API:** semua request data ke `:4000` (tanpa sumber lain), tidak ada tabel `ovenco_mock_*` di localStorage (tanpa
    fallback mock), login ketiga peran lewat API, katalog/dashboard/keranjang/pesanan/pembayaran sesuai MySQL; log API tanpa
    error/5xx. Endpoint gagal: tidak ada.
  - **Persistence setelah restart API:** akun uji khusus dibuat lewat C-03 (`cp8.persist.*@demo.test`), keranjang (produk
    1 × 2, produk 2 × 1), wishlist (produk 3), dan profil disimpan lewat UI → dicatat lewat API & MySQL → HANYA proses API
    dihentikan (health 000; container MySQL tetap berjalan, `StartedAt` sama) → API dijalankan ulang dengan `.env` yang sama
    → browser baru (localStorage kosong) login ulang: keranjang & wishlist tampil dari server; data API sebelum = sesudah
    (**identik**), semua 200, 0 error halaman.
  - **Prisma Studio** (Prisma 6.19.3, Studio 0.511.0, `prisma/schema.prisma` + `.env` server): berjalan di :5555; model
    Product (12), User (14, termasuk 3 akun demo), Order (15, termasuk pesanan uji CP8), OrderItem (18) terbaca, sesuai
    MySQL; hanya membaca (tanpa edit). `CHECKSUM TABLE` 30 tabel identik sebelum & sesudah; proses dihentikan.
  - **Regresi:** client unit 289/289; server unit 707/707; build ok; lint 0 error/2 warning (`Toast.jsx`); smoke API
    55/55. Harness MySQL 01 – 16 tidak diulang (tanpa perubahan backend sejak baseline CP0). Bukti mendalam per fitur:
    CP1 – CP7 (lihat catatan masing-masing).
  - Keterbatasan & catatan (di luar scope, tidak diperbaiki): label sumbu Y grafik penjualan AD-02 ("800 rb") terbungkus
    dua baris di desktop (kosmetik); peringatan Prisma `package.json#prisma` deprecated (Prisma 7); uji responsive memakai
    viewport Playwright, bukan perangkat fisik; pembayaran tetap simulasi dan OAuth Google tidak tersedia di mode API
    (keputusan CP2/SPEC §10); backlog SEC dan open issue distribusi voucher tetap seperti tercatat.

```
Kerjakan Step 6.1 dari docs/ROADMAP.md.
Buat schema.prisma untuk MySQL yang PERSIS mengikuti docs/SPEC.md bagian 8
(nama tabel snake_case dengan @@map, tipe dan panjang field, nullable, unique, relasi, composite key).
Jangan menambah atau menghapus kolom. Buat seed.js dari SPEC bagian 9 dan 10.
Tampilkan perintah migrasi dan seed.
```

Struktur endpoint mengikuti "Recommended Development Stack":
`/api/auth`, `/api/products`, `/api/categories`, `/api/custom-options`, `/api/cart`, `/api/orders`,
`/api/payments`, `/api/reviews`, `/api/me/*`, dan `/api/admin/*` (dilindungi `requireRole`).

### Step 6.7 – 6.10 — Inventory, Purchasing, Manufacturing & Advanced Reporting

Status (keputusan pemilik project 11 Nov 2026, CR-03 Revisi 8): rencana awal 6.7 – 6.10 (2026-11-05) **dipersempit**.
6.7 dikerjakan sebagai CR-03 (komposisi bahan & estimasi kebutuhan bahan; `docs/SPEC.md` bagian 12). 6.8 dan 6.9
**ditunda — di luar lingkup**. 6.10 **ditunda untuk laporan lanjutan baru**; laporan penjualan AD-08 dan KPI AD-02 tetap
berlaku. Persetujuan akademik formal (kelompok/dosen) atas CR-03 **belum dikonfirmasi**. Kategori acceptance criteria
[Scope] / [Usulan teknis] / [Menunggu CR] pada rincian 6.8 – 6.10 di bawah hanya catatan rencana awal.

Pembaruan 12 Nov 2026 (CR-04): Step 6.8 – 6.10 direncanakan terintegrasi dalam CR-04 (`docs/change-requests/`;
ringkasan `docs/SPEC.md` bagian 13) dan dikerjakan **bertahap**: CR-04a (6.8) → CR-04b (6.9) → CR-04c (6.10). Tahap
berikutnya hanya dimulai setelah tahap sebelumnya selesai dan disetujui Pemilik Project. Persetujuan akademik formal
bukan prasyarat CR-04 (keputusan C-14). Catatan [Menunggu CR] 6.8 dijawab oleh K01 – K08 CR-04.

- **Fitur existing yang tidak boleh diduplikasi** (Step 5.7 & 6.4.5 AD-07, Step 5.8 & 6.4.7 AD-08, serta AD-02/AD-05
  yang memakai datanya): `raw_materials` (nama, satuan `unit` teks bebas, `stock`, `min_stock`),
  `GET|POST /api/admin/raw-materials`, `PUT /api/admin/raw-materials/:id` (edit informasi & koreksi stok dengan
  `expected_stock`), `POST /api/admin/raw-materials/:id/stock-in` (Catat Stok Masuk), stok menipis `stock ≤ min_stock`
  (AD-02, AD-07), `daily_stocks` & `GET|PUT /api/admin/stocks/today` (rencana stok harian produk ready,
  `qty_planned`/`qty_sold`), kalender produksi pre-order & custom (AD-05, `GET /api/admin/calendar`),
  `products.ingredients` (teks komposisi untuk pelanggan, bukan takaran resep), laporan penjualan AD-08
  (`GET /api/admin/reports/sales` + ekspor Excel/PDF) dan KPI omzet AD-02. Fitur baru memperluas atau memakai data
  ini, tidak membuat tabel, endpoint, atau layar kedua untuk fungsi yang sama.

**Step 6.7 — Komposisi Bahan (Resep Ringan) & Estimasi Kebutuhan Bahan (CR-03)**
- Status: CR-03 Revisi 8 **disetujui pemilik project 11 Nov 2026**; persetujuan akademik formal belum dikonfirmasi.
  CP0 – CP8 selesai (implementasi & regresi CR-03 tuntas); persetujuan akademik formal tetap belum dikonfirmasi.
- Ruang lingkup: FR-39 (kelola komposisi bahan per produk, AD-06) dan FR-40 (estimasi kebutuhan bahan, AD-07) dengan
  BR-13 – BR-16, validation rules, tabel `product_materials`, asumsi & keterbatasan E-1 – E-10 (`docs/SPEC.md` bagian
  2, 3, 5, 6, 7, 8, 9, 10, 12). Master bahan tetap `raw_materials` AD-07; satuan tetap `raw_materials.unit`; stok
  dialokasikan dihitung saat dibaca; tidak ada pengurangan stok otomatis.
- File utama (ditetapkan CR-03): `server/prisma/schema.prisma` + migrasi baru (migrasi `20261017000000_init` tidak
  diubah), `server/prisma/seed*`, `server/prisma/checkSchemaAgainstSpec.js` (30 tabel, DECIMAL(10,3), FK `material_id`);
  `server/src/services/recipeRules.service.js`, `adminRecipe.service.js`, `materialRequirement.service.js`,
  `server/src/validators/adminRecipe.validator.js`, `server/src/routes/admin/recipe.routes.js`;
  `client/src/services/recipeService.js`, `client/src/services/mock/recipeAdmin.js`, `client/src/utils/rules/recipe.js`,
  `RecipeFormModal` (AD-06), tab Kebutuhan Bahan (AD-07, `?tab=kebutuhan`), peringatan ubah satuan di form ubah bahan.
- Endpoint (Staf & Owner): `GET|PUT /api/admin/products/:id/materials`, `GET /api/admin/material-requirements?date=`.
- Persyaratan penulisan bersamaan (wajib, diuji pada CP4): CS-1 semua langkah dalam satu transaksi interaktif Prisma;
  CS-2 urutan kunci `lockAuditActor` (users S) → `lockAdminMasterData` (`store_settings` X) sebelum pembacaan tabel
  lain; CS-3 tidak ada kunci eksplisit lain sebelum `store_settings`; CS-4 perbandingan isi lama/baru setelah kunci
  (isi identik → tanpa tulis & tanpa audit); CS-5 kegagalan apa pun (validasi, 404, 1205, 1213, P2028) → rollback
  penuh; CS-6 uji MySQL penulisan bersamaan (komposisi awal kosong & berisi), bersamaan dengan AD-06/AD-07/stok
  masuk/checkout, dan rollback; CS-7 "tanpa deadlock" hanya dinyatakan bila CS-6 tidak menghasilkan deadlock.
- Kriteria penerimaan: AC-39.1 – AC-39.9, AC-40.1 – AC-40.14, AC-NF.1 – AC-NF.3 (dokumen CR-03 Revisi 8 §B9), termasuk
  rekonsiliasi AC-40.9 dengan `data.selected.groups[].orders[].quantity` Kalender AD-05 (status Dikonfirmasi/Sedang
  Disiapkan, per `product_id`; pill `data.counts` dan `groups[].quantity` tidak dipakai).

| CP | Isi | Status |
|---|---|---|
| CP0 | Draft CR-03 + persetujuan pemilik project | Selesai (11 Nov 2026) |
| CP1 | Perbarui SPEC.md, AGENTS.md, ROADMAP.md | Selesai (11 Nov 2026) |
| CP2 | Schema, migrasi baru, seed, `db:check-spec` 30 tabel, harness MySQL | Selesai (11 Nov 2026) — migrasi `20261111000000_cr03_product_materials`; uji upgrade 29 → 30 tabel & instalasi baru di MySQL 8.0.46; seed idempoten (24 baris komposisi contoh); `db:check-spec` lulus; `npm test` 707/707; harness `tests-mysql` 124/125 — 1 gagal (14 P1b) juga gagal di HEAD tanpa CP2 (bergantung jam uji) |
| CP3 | Aturan murni server & client + unit test | Selesai (11 Nov 2026) — server `services/recipeRules.service.js` & `materialRequirementRules.service.js`, client `utils/rules/recipe.js` & `materialRequirement.js`; uji `server/tests/recipeRules.test.js` 12/12 (node:test), `client/tests/vitest/recipeRules.test.mjs` 8/8 (Vitest, `npm test` di client; termasuk uji silang client = server, 300 kasus acak); server `npm test` 721/721; client `npm run test:unit` 289/289. Presisi JSON number: Opsi A fail-safe (keputusan pemilik project) — round-trip `JSON.stringify` → milli-satuan, error `MILLI_PRECISION_LOST` bila tidak eksak (SPEC §5); pemetaan ke API pada CP4/CP5 |
| CP4 | API komposisi + audit + route & integrasi MySQL (CS-1 – CS-7) | Selesai (11 Nov 2026) — `GET|PUT /api/admin/products/:id/materials` (`routes/admin/recipe.routes.js`, `services/adminRecipe.service.js`, `validators/adminRecipe.validator.js`), audit `update_product_recipe`; route test 8/8; MySQL `tests-mysql/17-product-recipe` 5/5 (CS-2/CS-3 kunci terbukti, CS-6a 60 kasus, CS-6b 30 putaran campuran, CS-6c rollback) — 0 deadlock, 0 lock timeout (CS-7); server `npm test` 729/729; harness MySQL penuh 129/130 (14 P1b, gagal sejak sebelum CR-03, bergantung jam uji). `MILLI_PRECISION_LOST` tidak dapat terjadi di endpoint ini (takaran maks. selalu eksak); pemetaannya ditetapkan pada CP5 |
| CP5 | API kebutuhan bahan + rekonsiliasi AD-05 | Selesai (11 Nov 2026) — `GET /api/admin/material-requirements?date=` (`routes/admin/materialRequirement.routes.js`, `services/materialRequirement.service.js`: satu snapshot REPEATABLE READ, hanya baca, seluruh perhitungan oleh aturan murni CP3 `computeMaterialRequirements`); route test `tests/adminMaterialRequirementRoute.test.js` 13/13; MySQL `tests-mysql/18-material-requirements` 6/6 (AC-40.1 – AC-40.12 sisi API, termasuk rekonsiliasi AC-40.9 dengan Kalender AD-05 T−2 … T+5 di tingkat API & aturan murni seluruh basis data; CHECKSUM tabel tidak berubah; 0 deadlock); server `npm test` 742/742; harness MySQL penuh 135/136 (14 P1b, kegagalan lama sejak sebelum CR-03, bergantung jam uji). `MILLI_PRECISION_LOST` (keputusan pemilik project): HTTP 500 + `code` `MILLI_PRECISION_LOST` + pesan aman `Hasil perhitungan tidak dapat direpresentasikan secara aman.`, tanpa data sebagian, detail di log server, tidak pernah 400/422 (`middlewares/errorHandler.js`, SPEC §5). AC-40.13/AC-40.14 (UI & mode mock) dikerjakan CP7 |
| CP6 | Modal Komposisi AD-06 (mock & API) | Selesai (11 Nov 2026) — aksi baris "Komposisi" (tabel & kartu) membuka `RecipeFormModal` (`RecipeForm`, `RecipeItemRow`, `ProductRecipeButton`, `hooks/useRecipeForm.js`): bahan dari master AD-07, takaran teks desimal maks. 3 angka (koma diterima, dikirim sebagai string bertitik) + satuan bahan saat ini, tambah/hapus baris (maks. 30), kosongkan, skeleton/error/empty state, fieldErrors per baris; `services/recipeService.js` + mock `services/mock/recipeAdmin.js` (tabel mock `product_materials`, seed = seed server 24 baris). Uji `tests/unit/recipeServiceMock.test.mjs` 8/8 & `recipeServiceApi.test.mjs` 4/4; client `test:unit` 301/301, Vitest 8/8; cek browser mode mock & API di 390/768/1440 px 18/18 tanpa error konsol. Form produk & `useProductForm` tidak diubah. K-06 selesai (dimasukkan ke CP6 atas keputusan pemilik project): form **ubah** bahan AD-07 (`RawMaterialFormModal`) menampilkan peringatan teks CR-03 §B8 tepat di bawah field Satuan saat satuan di form berbeda dari satuan tersimpan (`isMaterialUnitChanged`, `MATERIAL_UNIT_CHANGE_WARNING`); tidak memblokir Simpan, form tambah tanpa peringatan, validasi/stok/kontrak `/api/admin/raw-materials*` tidak berubah; cek browser K-06 12/12. **CP6 selesai seluruhnya** |
| CP7 | Tab Kebutuhan Bahan AD-07 (mock & API) | Selesai (11 Nov 2026) — tab ketiga "Kebutuhan Bahan" (`?tab=kebutuhan`, `MaterialRequirementPanel` + `MaterialRequirementTable`): pemilih "Hitung sampai tanggal" (default hari ini, batas `window` API T … T+29 WIB; di luar rentang → pesan 400 kontrak + "Kembali ke hari ini"), judul "Stok dialokasikan <dari> – <s.d.>", ringkasan Kurang/Menipis/Cukup, kolom §B8 (Kebutuhan <D>, Total s.d. <D> termasuk tertunggak, "Termasuk tertunggak" bila > 0, Sisa setelah dialokasikan + kekurangan), peringatan "N produk belum punya komposisi dan tidak dihitung" + daftar (E-7), teks keterangan wajib K-14 selalu tampil; tabel (≥ md) / kartu (< md), skeleton, error + coba lagi, empty state. `stockService.getMaterialRequirements` + mock `services/mock/materialRequirementAdmin.js` (aturan murni yang sama, tanpa perhitungan kedua; 400/500 `MILLI_PRECISION_LOST` sesuai kontrak). Uji `tests/unit/materialRequirementMock.test.mjs` 6/6 (termasuk AC-40.14: hasil mock = aturan murni server, teks K-14 = SPEC) & `materialRequirementApi.test.mjs` 3/3; client `test:unit` 310/310, Vitest 8/8; cek browser mode mock & API di 390/768/1440 px 28/28 tanpa error konsol. Tablist AD-07 dapat digulir horizontal di HP (3 tab) |
| CP8 | Regresi penuh, cek browser, catatan status ROADMAP | Selesai (11 Nov 2026) — server `npm test` 742/742; `db:check-spec` 30 tabel lulus; client `test:unit` 310/310, Vitest 8/8; lint 0 error (2 peringatan lama `Toast.jsx`); build lulus; harness MySQL penuh 135/136 (01 – 18; 1 gagal = 14 P1b, kegagalan lama sejak sebelum CR-03, bergantung jam uji; 0 deadlock; 10 lock timeout = uji timeout yang disengaja di suite 05/07/13, sama dengan baseline CP5); uji client per step mode mock (AC-NF.3): 5.1 cart 40/40, func 55/55, unit 37/37 · 5.2 func 56/56 · 5.3 func 76/76 · 5.5 func 56/56 · 5.6 func 80/80, regression 18/18 · 5.7 func 90/90 · 5.8 func 67/67 · semua visual 0 masalah tata letak & tanpa error (5.1 – 5.6 diverifikasi dari artefak karena skripnya tidak menyetel exit code). Integrasi lintas CP baru `client/tests/step-6.7/integration.e2e.mjs` (ubah komposisi AD-06 → total kebutuhan Butter berubah tepat Δtakaran × rencana; Catat Stok Masuk → stok & sisa ikut berubah (AC-40.12); akses Owner/Staf, pelanggan ditolak) 10/10 mode mock & API; `requirementDate.e2e.mjs` 13/13 dan cek browser tab Kebutuhan Bahan 28/28 mode API pada kode akhir. AC-NF.1 (390/768/1440 px tanpa overflow) & AC-NF.2 dibuktikan oleh cek browser CP6/CP7. `PRODUCTION_STATUSES`, checkout, pembatalan tidak diubah |

- Catatan CP2: `npm run db:check-spec` kembali lulus (30 tabel; FK `product_materials` diperiksa `ON DELETE RESTRICT`).
  MySQL membulatkan diam-diam takaran > 3 desimal (mis. `0.0015` → `0.002`, Note 1265), sehingga validasi string
  desimal di aplikasi (CP3/CP4) wajib.

**Step 6.8 — Supplier & Purchasing Management (CR-04a)**
- Status: **CR-04a disetujui Pemilik Project 12 Nov 2026** (K01 – K25, C-1 – C-13). CP0 selesai (PR #26); CP1
  (sinkronisasi dokumen) selesai (PR #27); CP2 (database, migrasi, seed, integritas buku mutasi) selesai (PR #28);
  CP3 (aturan murni server = client) selesai (PR #29); CP4 (middleware request_id, buku mutasi AD-07) selesai (PR #30);
  CP5 (API supplier, PO, penerimaan) selesai (PR #31); CP6 (frontend AD-12 & AD-07, mock, aktivasi E-6) selesai (PR #32);
  CP7 (regresi penuh, paritas mock = API, gladi migrasi) selesai (PR #33); validasi akhir implementasi & cakupan uji
  acceptance CR-04a selesai di PR #34 (`6bbb0e0`, 16 Nov 2026; seluruh CR-04a sudah di `main`) — **status CR-04a: READY
  WITH NOTES** (lihat catatan validasi akhir: prasyarat deployment P-OPS-1 – P-OPS-4; bagian laporan AC-42.1 dulu menunggu
  CR-04c → **PASS di Step 6.10**, PR #36).
- Ruang lingkup: FR-41 – FR-44, UC-33 – UC-35, BR-17 – BR-24, BR-30 – BR-32, BR-34, BR-35, AC-41.1 – AC-44.8, AD-12
  Pembelian & perluasan AD-07, 9 tabel (30 → 39) — `docs/SPEC.md` bagian 2, 3, 5, 6, 7, 8, 10, 13; rincian normatif
  `docs/change-requests/CR-04_DRAFT_0.8.3.md` + Errata E1 + E1.1.
- Dependensi: 6.7 (master bahan `raw_materials`, aturan desimal milli CR-03); AD-07 yang sudah di-merge (kontrak lama
  tetap). Deployment: P-OPS-1 – P-OPS-4 (akun aplikasi & migrasi terpisah) + prosedur M-0 – M-9.
- Prinsip pelaksanaan: sesuai kemampuan project kelompok — fungsi utama, database konsisten, integrasi fitur yang ada,
  hak akses, validasi, audit, pengujian; tanpa memperluas menjadi ERP/akuntansi.

| CP | Isi | Kriteria selesai | Bergantung pada | Status |
|---|---|---|---|---|
| CP0 | Simpan Draft 0.8.3, Errata E1, E1.1, paket & rekaman persetujuan di `docs/change-requests/` | Hash cocok; PR dokumen | Keputusan Pemilik Project | **Selesai** (PR #26, 12 Nov 2026) |
| CP1 | AGENTS.md §1, SPEC (bagian 2/3/5/6/7/8/9/10/13), ROADMAP; E-6 versi CR-04a dicatat **belum aktif** | Hanya dokumen; test K-14 & `db:check-spec` tetap lulus | CP0 | **Selesai** (PR #27, 12 Nov 2026) |
| CP2 | Schema & migrasi `cr04a` (9 tabel, CHECK, FK RESTRICT, saldo awal set-based), seed + preflight, `createOpeningBalance`, `db:check-ledger` (IMPL-CP2-1), snapshot M-4 deterministik (IMPL-CP2-2), `checkSchemaAgainstSpec.js` 39 tabel + rancangan bagian 8 dipindah ke Data Dictionary | IT-01 – IT-04, IT-34 – IT-36; `db:check-spec` lulus | CP1 + izin | **Selesai** (PR #28, 12 Nov 2026) — lihat catatan CP2 |
| CP3 | Aturan murni server = client: desimal/milli, nilai PO & penerimaan, status PO, dampak bersih & rujukan P/R, opname, payload kanonik + SHA-256, invarian | Unit node:test + Vitest, uji silang client = server | CP2 + izin | **Selesai** (PR #29, 12 Nov 2026) — lihat catatan CP3 |
| CP4 | Middleware `request_id` (allowlist, idempotensi), satu layanan buku mutasi untuk endpoint AD-07 lama, endpoint opname, pembalik/koreksi stok masuk, riwayat mutasi, audit | Route test; MySQL IT-06 – IT-08, IT-12, IT-13, IT-31 (AD-07), IT-37; regresi AD-07 & MySQL 16 – 18 | CP3 + izin | **Selesai** (PR #30, 13 Nov 2026) — lihat catatan CP4 |
| CP5 | API supplier, PO, penerimaan, pembalik/koreksi penerimaan, nilai; audit | Route test; MySQL IT-05, IT-09 – IT-11, IT-14, IT-15, IT-30; 0 deadlock | CP4 + izin | **Selesai** (PR #31, 13 Nov 2026) — lihat catatan CP5 |
| CP6 | Frontend AD-12 (tab PO & Supplier, detail, penerimaan, koreksi), AD-07 (opname, riwayat, pembalik/koreksi), mock (tabel & ledger mock), rute & sidebar AD-12; **aktivasi E-6 versi CR-04a** dalam satu commit (teks aktif SPEC + `MATERIAL_REQUIREMENT_NOTE` + test K-14 + uji integrasi/e2e terkait) | Mock = API (IT-38); e2e mock & API 390/768/1440 px; teks tampil = perilaku aktif | CP5 + izin | **Selesai** (PR #32, 13 Nov 2026) — lihat catatan CP6 |
| CP7 | Regresi penuh (server, client, Vitest, MySQL 01 – 18 + baru, e2e per-step), gladi migrasi IT-02, IT-03, IT-33, status ROADMAP | Semua lulus kecuali 14 P1b (kegagalan lama); PR CR-04a | CP6 + izin | **Selesai** (PR #33, 13 Nov 2026) — lihat catatan CP7 |

- Catatan CP2 (12 Nov 2026): migrasi `20261112000000_cr04a_purchasing` (30 → 39 tabel; 27 FK RESTRICT/RESTRICT; 12 CHECK;
  saldo awal set-based tanpa mengubah `raw_materials`); Prisma schema 9 model; seed dengan preflight hanya-baca K-A – K-D
  + `createOpeningBalance` (`services/openingBalance.service.js`); `npm run db:check-ledger` (I-1, I-2, I-3, I-7, I-8,
  I-10, I-11; `--legacy-fixtures` hanya untuk database harness terverifikasi, IMPL-CP2-1); `npm run db:snapshot-stock`
  (snapshot M-4 deterministik + `--compare` M-6 + `--verify-opening` M-8, IMPL-CP2-2); `db:check-spec` 39 tabel + FK
  RESTRICT/RESTRICT + CHECK + saldo awal. Uji: server `npm test` 751/751 (termasuk `tests/ledgerRules.test.js` 9/9);
  MySQL baru `tests-mysql/19-cr04a-migration` (IT-01, IT-34, IT-02, IT-03, IT-04) dan `20-cr04a-seed` (IT-35, IT-36 a – f,
  IMPL-CP2-1) lulus; harness MySQL penuh 145/146 (01 – 20; 1 gagal = 14 P1b, kegagalan lama; 0 deadlock; 10 lock timeout =
  uji timeout yang disengaja, sama dengan baseline); client `test:unit` 310/310, Vitest 8/8 (CR-03 tetap). IT-05 – IT-33
  (selain IT-01 – IT-04) dan IT-37/IT-38 belum dijalankan (CP4 – CP7). **Batas sampai CP4:** endpoint AD-07 lama
  (buat bahan, ubah/koreksi stok, Catat Stok Masuk) dan fixture SQL suite 16 – 18 masih menulis stok tanpa dokumen/mutasi,
  sehingga `db:check-ledger` mode produksi dapat gagal setelah stok diubah lewat AD-07; main tidak boleh dideploy sebelum
  CP4 (dan deployment tetap mensyaratkan P-OPS-1 – P-OPS-4).
- Catatan CP3 (12 Nov 2026): aturan murni tanpa database, server `services/` = client `utils/rules/` (port identik):
  `decimalInputRules` (teks desimal ≤ 2 desimal → BigInt sen; JSON number/eksponen/> batas ditolak), `purchaseValueRules`
  (nilai baris/PO/penerimaan/sisa dibatalkan; setengah menjauhi nol per baris, BigInt 1/10.000 Rupiah),
  `purchasingRules` (supplier K02 + T-01/K03, item PO BR-18, transisi `{from, to}` BR-19, status dari jumlah bersih
  diterima, sisa item, penerimaan sebagian/berlebih BR-20, koreksi penerimaan & PO Dibatalkan BR-21, `qty_cancelled`,
  alasan 1 – 255), `stockLedgerRules` (dokumen berlaku, pembalik & koreksi R + P dengan dampak bersih & rujukan P/R §4.3,
  saldo akhir [0, batas] → 409 `STOCK_OUT_OF_RANGE`, stock opname `expected_stock` → 409 `STOCK_CHANGED`),
  `idempotencyRules` (allowlist wajib/opsional §5.1, UUID v4, payload kanonik + SHA-256 — client Web Crypto, keputusan
  replay vs 409 `REQUEST_ID_REUSED`); invarian I-1 – I-11 CP2 diport ke client (`utils/rules/ledger*.js`); konstanta
  `constants/purchasing.js` = server. Uji: server `npm test` 762/762 (`tests/purchasingRules.test.js` 11/11); client
  Vitest 14/14 (`tests/vitest/purchasingRules.test.mjs` 6/6, ratusan kasus acak deterministik client = server), `test:unit`
  310/310, build lulus, oxlint 0 error (2 peringatan lama `Toast.jsx`); `db:check-spec` lulus; harness MySQL penuh 145/146
  (01 – 20, termasuk `db:check-ledger` di suite 19/20; 1 gagal = 14 P1b, juga gagal di `origin/main` pada suite 14
  tersendiri → bukan regresi; 0 deadlock). **Belum di CP3 (CP4/CP5):** penulisan dokumen + mutasi + stok dalam transaksi
  berkunci, penyimpanan `operation_requests` (nilai sementara 102, `REQUEST_IN_PROGRESS`), rollback & uji MySQL IT-05 –
  IT-15, IT-30, IT-31, IT-37; aturan belum dipakai endpoint/mock mana pun.
- Catatan CP4 (12 Nov 2026): middleware global `middlewares/requestId.js` (allowlist §5.1; request_id di luar daftar →
  400; wajib dicek setelah auth); `services/operationRequest.service.js` (`runOperation`: users S → INSERT
  `operation_requests` 102 → pekerjaan → respons final → COMMIT; duplikat → replay + `Idempotent-Replay: true` atau 409
  `REQUEST_ID_REUSED`; lock wait/deadlock pada kunci unik → 409 `REQUEST_IN_PROGRESS`); `services/stockLedger.service.js`
  (satu jalur tulis stok: kunci bahan urut ID, aturan CP3 `applyStockDeltas`, mutasi ≠ 0, stok eksak); AD-07 lama
  (`adminRawMaterial.service.js`): POST bahan + saldo awal satu transaksi, PUT koreksi → `stock_opname` + mutasi, stok
  masuk → `stok_masuk` + mutasi, `request_id` opsional, kontrak respons tetap; audit `create_raw_material` untuk bahan
  baru (keputusan Pemilik Project 13 Nov 2026 atas Errata E1 B.4, menggantikan "bahan baru tanpa audit" Step 6.5 C5); baru (`adminStockDocument.service.js`,
  `routes/admin/stockAdjustment.routes.js`, `validators/stockLedger.validator.js`): `POST /raw-materials/:id/stock-counts`,
  `POST /stock-adjustments/:id/reverse|correct`, `GET /raw-materials/:id/movements`, audit `count_stock`,
  `reverse_stock_in`, `correct_stock_in`. Uji: server `npm test` 768/768 (`tests/stockLedgerRoute.test.js` 6/6 termasuk
  audit `create_raw_material` & rollback; route test AD-07 lama dan uji audit disesuaikan ke jalur buku mutasi & keputusan
  audit bahan baru); MySQL `tests-mysql/21-cr04a-ad07-ledger` 7/7 (IT-37 lengkap termasuk audit tepat sekali, replay tanpa
  duplikat, kegagalan disuntik pada dokumen/mutasi/audit → rollback seluruh tabel; IT-12, IT-13, IT-06/07/08/31 bagian AD-07,
  rollback audit stok masuk; 40 putaran konkurensi); suite 16 A1 disesuaikan (bahan baru → `create_raw_material`); harness
  penuh 01 – 21: 153/153 (14 P1b — kegagalan lama yang bergantung jam — kebetulan lulus pada run ini; 0 deadlock; 11 lock
  timeout = 10 baseline + 1 uji `REQUEST_IN_PROGRESS` disengaja); regresi AD-07 & CR-03 (suite 16 – 18) lulus; client
  `test:unit` 310/310, Vitest 15/15; `db:check-spec` lulus. **Ditunda ke CP5 sesuai ROADMAP:** bagian penerimaan PO dari
  IT-06 – IT-08 & bagian supplier/PO dari IT-31. `request_id` sebagai field body multipart (upload foto AD-06, C-11, C-19 —
  di luar allowlist) tidak dilihat middleware global, tetapi tetap ditolak 400 sebelum service (multer `fields: 1` atau
  field JSON wajib hilang) sehingga kontrak BR-31 terpenuhi; dibuktikan `tests/requestIdMultipart.test.js`.
- Catatan CP5 (13 Nov 2026): API Staf & Owner — `GET|POST /api/admin/suppliers`, `PUT /suppliers/:id`,
  `PATCH /suppliers/:id/active` (`supplier.service.js`); `GET|POST /api/admin/purchase-orders`, `GET|PUT /:id` (PUT hanya
  Draft), `PATCH /:id/status` (`purchaseOrder.service.js`, `purchaseOrderView.service.js`); `POST /:id/receipts`,
  `POST /api/admin/goods-receipts/:id/reverse|correct` (`goodsReceipt.service.js`); validator ketat
  `validators/purchasing.validator.js`; payload kanonik `purchasePayload.service.js`. Semua tulis lewat `runOperation`
  (request_id: buat supplier/PO, status, penerimaan, pembalik/koreksi wajib; PUT & aktif opsional), aturan murni CP3,
  stok hanya lewat `stockLedger.service` (CP4), audit `create_supplier`, `update_supplier`, `set_supplier_active`,
  `create_purchase_order`, `update_purchase_order`, `order_purchase_order`, `cancel_purchase_order`,
  `receive_purchase_order`, `reverse_goods_receipt`, `correct_goods_receipt`. Nomor `PO-YYMMDD-NNN` (aturan murni
  server = client, penomoran diserialkan `store_settings`); pesan PO memeriksa ulang supplier aktif & bahan terdaftar;
  batal menyimpan `qty_cancelled` historis. **Perbaikan integritas (berlaku juga untuk jalur CP4 ber-request_id):**
  `operation_requests` nilai sementara kini di-INSERT mentah — `create` Prisma menjalankan SELECT sesudah INSERT sehingga
  read view REPEATABLE READ terbentuk sebelum kunci bisnis (terbukti di MySQL: dua penerimaan bersamaan melewati sisa).
  Uji: server `npm test` 772/772 (`tests/purchasingRoute.test.js` 3/3; konstanta audit diperbarui); client Vitest 16/16
  (nomor PO client = server), `test:unit` 310/310, oxlint 0 error; MySQL baru `22-cr04a-purchasing` 4/4 (supplier, PO,
  transisi, IT-15, IT-31 bagian supplier/PO) & `23-cr04a-receipts` 5/5 (sebagian/penuh/berlebih, IT-05, IT-06, IT-07,
  IT-08, IT-09, IT-10/IT-30, IT-11, IT-14, AC-43.2 request_id kembar paralel, rollback baris/mutasi/audit; 30 putaran);
  harness penuh 01 – 23: 162/162 (14 P1b — kegagalan lama bergantung jam — lulus pada run ini; 0 deadlock; 11 lock timeout
  = 10 baseline + 1 uji `REQUEST_IN_PROGRESS`); invarian I-1 – I-11 diperiksa per bahan uji; `db:check-spec` lulus.
  Belum: tampilan AD-12 & mode mock (CP6); kesamaan nilai dengan laporan (AC-42.1) menunggu CR-04c; detail supplier
  disajikan lewat daftar `GET /suppliers` (Draft §15 tidak memuat `GET /suppliers/:id`).
- Catatan CP6 (13 Nov 2026): **AD-12 Pembelian** `/admin/pembelian` (Staf & Owner; menu sidebar, `ADMIN_PAGE_ROLES`):
  tab Purchase Order (default; daftar, Buat PO Draft dengan nilai PO informasi) & Supplier (`?tab=supplier`; tambah/ubah,
  daftar bahan, aktif/nonaktif); detail `?po=<id>` (item dipesan/diterima/sisa/dibatalkan, nilai PO/diterima/sisa
  dibatalkan, Ubah Draft, Pesan, Batalkan dengan alasan opsional, Terima barang sebagian/penuh, riwayat penerimaan dengan
  Koreksi & Balik beralasan). **AD-07:** tombol Stock Opname (stok fisik absolut, `expected_stock` = stok saat dibuka,
  409 → muat ulang) dan Riwayat (buku mutasi terbaru di atas; Balik/Koreksi hanya untuk dokumen stok masuk/pengganti yang
  masih berlaku); stok di form **ubah** bahan hanya dibaca (koreksi lewat opname, SPEC bagian 12); Catat Stok Masuk
  mengirim `request_id`. Semua tulis dokumen memakai `request_id` yang dipakai ulang bila konfirmasi diulang setelah gagal
  dan diganti bila isian berubah (`hooks/useRequestId`). **Mode mock** (`services/mock/{ledgerMock,supplierAdmin,
  purchaseOrderAdmin,purchaseOrderData,goodsReceiptAdmin,stockDocumentAdmin}.js`): 9 tabel buku mutasi di localStorage,
  saldo awal per bahan (K-C diperbaiki, K-D dibuat ulang), kebijakan & idempotensi `request_id` (replay, 409 REUSED),
  validasi body = validator server, aturan murni yang sama (port baru `utils/rules/{purchaseOrderView,purchasePayload}.js`
  dari `services/{purchaseOrderViewRules,purchasePayload}.service.js`). **API (tambahan hanya-baca, kompatibel):**
  `GET /api/admin/raw-materials/:id/movements` kini membawa `document.qty` & `document.effective` (agar AD-07 hanya
  menawarkan pembalik/koreksi yang sah). Tanpa perubahan schema/migrasi. **E-6 versi CR-04a AKTIF** dalam satu commit:
  teks aktif SPEC bagian 10, `MATERIAL_REQUIREMENT_NOTE`, K-14 (+ cek kalimat CR-03 tidak tampil & tanpa klaim
  produksi/laporan), cek teks tampil di `tests/step-6.7/integration.e2e.mjs`.
  Uji: server `npm test` 772/772; `db:check-spec` lulus (39 tabel); client `test:unit` 315/315 (baru
  `purchasingMock.test.mjs` 5/5 — IT-38, supplier, PO & penerimaan, dokumen AD-07, validasi/`request_id`; buku mutasi mock
  diperiksa dengan aturan server; `routeAccess` +AD-12), Vitest 18/18 (baru `purchaseViewRules.test.mjs` 2/2, client =
  server), oxlint 0 error (2 peringatan lama `Toast.jsx`), build lulus; harness MySQL penuh 01 – 23: **162/162** (14 P1b
  lulus pada run ini; 0 deadlock; 11 lock timeout = baseline CP5; suite 21 + asersi `effective`/`qty`); e2e baru
  `tests/step-6.8/purchasing.e2e.mjs` (navigasi & peran, validasi supplier, PO Draft → Dipesan → sebagian → kelebihan
  ditolak → Diterima, koreksi & pembalik penerimaan dengan stok tepat, riwayat/opname/pembalik stok masuk AD-07, form ubah
  stok hanya-baca, error state, tanpa overflow) **27/27 di 390/768/1440 px, mode mock & API**, tanpa error konsol;
  `step-6.7/integration` 11/11 (mock & API), `requirementDate` 13/13 (API); regresi `step-5.7` func 91/91 (cek ubah stok
  disesuaikan ke SPEC bagian 12: stok hanya-baca di form ubah, validasi stok negatif dipindah ke form tambah), visual
  0 masalah. `db:check-ledger --legacy-fixtures` pada database harness: 42 bahan diperiksa, 9 pelanggaran — seluruhnya
  pada 3 bahan fixture yang disisipkan SQL langsung oleh suite 16 – 18 (`Bahan C5/R17/R18`, tanpa saldo awal; batas
  fixture yang sudah dicatat di catatan CP2), 0 pada bahan yang dibuat lewat aplikasi. Catatan uji: suite harness 02
  menonaktifkan `owner@demo.com` di database uji; untuk e2e mode API akun itu diaktifkan kembali di database harness saja.
  Regresi penuh e2e per-step dan gladi migrasi IT-02/IT-03/IT-33: lihat catatan CP7.
- Catatan CP7 (13 Nov 2026): regresi penuh, audit buku mutasi, paritas mock = API, gladi migrasi. **Temuan & perbaikan
  (hanya mode mock; server, schema, migrasi tidak diubah):** lapisan rute mock `services/mock/requestBody.js`
  (`mockRoute`) mengikuti urutan rute API — format `request_id` → auth 401/403 (pesan server) → ID parameter
  (400 `INVALID_ID`) → `requireRequestId` → validator body ketat (port `validators/{purchasing,stockLedger,adminCatalog}`;
  validator server tidak dapat dipakai langsung karena CommonJS + `zod` server) → `runOperation`. Diperbaiki: koreksi
  penerimaan tanpa alasan (dulu `TypeError`), field tak dikenal/tipe salah diterima, urutan duplikat `request_id` vs
  validasi body, status HTTP 400/404 stok masuk & bahan, error stok palsu pada ubah bahan tanpa `stock`, dan
  `expected_stock` tidak sah (mis. `7.001`) yang dulu dibulatkan lalu **menulis koreksi stok** di mock (server: 400).
  Uji: `tests/vitest/requestBody.test.mjs` (validator client = server pada input sama), uji regresi temuan di
  `tests/unit/purchasingMock.test.mjs`; `tests/step-5.7/func.e2e.mjs` mengikuti pesan 403 kontrak API untuk stok masuk.
  **Paritas** `client/tests/step-6.8/parity.diff.mjs` (skenario supplier → PO → penerimaan → koreksi/pembalik → dokumen
  stok AD-07 → hak akses → kontrak rute, lewat lapisan `services/` mode mock dan mode API dengan database harness):
  **96/96 langkah identik** (status, kode, pesan, fieldErrors, data; normalisasi hanya ID, waktu, nomor PO, nama unik);
  57 langkah ditolak di kedua mode, seluruhnya tanpa perubahan stok, mutasi, maupun status dokumen. **Audit buku mutasi:**
  satu-satunya penulisan `raw_materials.stock` server = `stockLedger.writeMovements` (sesudah dokumen sumber, dalam
  `runOperation`); bahan baru + saldo awal dalam transaksi yang sama; pembalik/koreksi append-only; mock setara.
  **Gladi migrasi:** IT-02 diperketat sesuai definisi (jumlah baris & `CHECKSUM TABLE` setiap tabel hasil restore =
  sumber) dan lulus; IT-03 lulus (suite 19 4/4); IT-33 — prosedur operator M-0 – M-9 tanpa otomasi di repository —
  mekanismenya lulus pada gladi manual di database sekali pakai 21/21 (M-0 berhenti untuk akun ber-`SUPER`, hak
  `PROCESS`/`KILL`, inventaris proxy/DEFINER/penulis lain, `ACCOUNT LOCK` + `KILL`, login & tulis aplikasi ditolak,
  akun migrasi tetap migrasi, validasi gagal → tetap terkunci, UNLOCK sesudah validasi lulus).
  **Regresi:** server `npm test` 772/772; harness MySQL 01 – 23 162/162 (0 deadlock; 11 lock timeout = baseline);
  `prisma validate` & `db:check-spec` lulus; client `test:unit` 316/316, Vitest 21/21, lint 0 error (2 peringatan lama
  `Toast.jsx`), build lulus; e2e mode mock 5.1 (37/37, 40/40, 55/55, visual 0) · 5.2 56/56 · 5.3 76/76 · 5.5 56/56 ·
  5.6 80/80 + 18/18 · 5.7 91/91 · 5.8 67/67 · semua visual 0 masalah; `step-6.8/purchasing` 27/27 di 390/768/1440 px mode
  mock & API; `step-6.7/integration` 11/11 (mock & API), `requirementDate` 13/13 (API). `db:check-ledger
  --legacy-fixtures` di database harness: 9 pelanggaran, seluruhnya pada 3 bahan fixture yang disisipkan SQL langsung
  oleh suite 16 – 18 (batas fixture sejak CP2; fixture tidak diubah); 0 pada bahan yang dibuat lewat aplikasi.
  **Kesiapan CR-04a: READY WITH NOTES.** Catatan: (1) prasyarat deployment P-OPS-1 – P-OPS-4 (akun aplikasi, migrasi, dan
  administratif terpisah + inventaris jalur penulis) wajib diverifikasi di lingkungan target sebelum migrasi M-0 – M-9
  (AC-44.1); (2) AC-42.1 bagian "nilai identik di laporan" menunggu CR-04c (belum diizinkan saat CP7; kini **PASS di Step
  6.10**, PR #36); (3) fixture suite 16 – 18
  tetap memerlukan mode `--legacy-fixtures`; (4) mock di luar CR-04a (stok harian, produk, notifikasi) masih memakai
  pesan error lama khusus mock.
- Catatan validasi akhir CR-04a (14 – 16 Nov 2026): audit per requirement terhadap SPEC bagian 3/5/6/13 dan Draft
  0.8.3 (§5 – §7, §15, §16) setelah CP7. Implementasi FR-41 – FR-44 sudah lengkap (CP2 – CP6); **tidak ada cacat kode** —
  yang ditutup adalah celah uji (tanpa perubahan kode aplikasi, schema, migrasi, maupun fixture lama):
  `server/tests-mysql/24-cr04a-closure.it.test.js` — BR-34 audit tepat satu per operasi untuk batal PO, terima/balik/
  koreksi penerimaan, opname, balik/koreksi stok masuk (replay & penolakan tanpa audit); Draft §7 supplier dinonaktifkan &
  bahan dilepas setelah PO Dipesan → penerimaan, koreksi, batal, pembalik tetap berjalan (PO baru tetap ditolak, BR-18);
  BR-21 koreksi pada PO Dibatalkan hanya boleh mengurangi (menambah → 409 tanpa efek); AC-42.1 bagian API Draft → ubah →
  Dipesan → Dibatalkan tanpa penerimaan. Skenario yang sama di mode mock (`client/tests/unit/purchasingMock.test.mjs`) dan
  di `client/tests/step-6.8/parity.diff.mjs` (+15 langkah; normalisasi ID dokumen penerimaan vs dokumen stok dipisah).
  `client/tests/step-6.8/visual.e2e.mjs` (AC-NF AD-12 & dialog CR-04a AD-07, 360 – 1920 px: overflow, dialog, area
  sentuh ≥ 44 px, input berlabel). **Hasil:** harness MySQL 01 – 24 **166/166** (exit 0; 0 deadlock; 11 lock timeout =
  baseline); server `npm test` **772/772**; client `test:unit` **317/317**; Vitest **21/21**; paritas mock vs API
  **111/111** langkah identik (59 penolakan tanpa efek di kedua mode); visual AD-12 **210 pemeriksaan, 0 masalah**; lint
  0 error, build & `db:check-spec` lulus; e2e step-5.x/6.7/6.8 baseline CP7 berlaku (kode aplikasi tidak berubah).
  **Status CR-04a: READY WITH NOTES** — AC-41.1, AC-41.2, AC-42.1 (API & mock), AC-42.2, AC-43.1 – AC-43.5,
  AC-44.2 – AC-44.8, AC-NF lulus; AC-42.1 bagian laporan **menunggu CR-04c** (kini **PASS di Step 6.10**, PR #36); AC-44.1 di lingkungan target menunggu
  **P-OPS-1 – P-OPS-4** (prasyarat deployment; mekanisme lulus gladi IT-33 CP7). Fixture suite 16 – 18 tetap memerlukan
  `db:check-ledger --legacy-fixtures` (bahan lewat aplikasi 0 pelanggaran).
- Rencana awal di bawah dipertahankan sebagai catatan historis; yang berlaku adalah CR-04a di atas.
- Tujuan: pengadaan bahan baku memakai master bahan dari 6.7.
- Ruang lingkup: (1) master supplier; (2) hubungan supplier dengan bahan baku; (3) purchase order;
  (4) penerimaan bahan; (5) riwayat pembelian.
- Existing vs lanjutan: belum ada supplier, PO, atau riwayat (SPEC §8). "Catat Stok Masuk" AD-07 menambah
  `raw_materials.stock` tanpa catatan riwayat; (4) penerimaan bahan tidak boleh menjadi mekanisme stok kedua.
- Dependensi: 6.7 (master bahan & satuan); CR disetujui.
- Acceptance criteria:
  · [Scope] supplier dapat dikelola dan dihubungkan dengan bahan baku dari master 6.7 (bahan tidak didefinisikan ulang);
    purchase order dapat dibuat; penerimaan bahan tercatat dan memperbarui stok bahan yang sama dengan AD-07; riwayat
    pembelian dapat dilihat.
  · [Usulan teknis] PO hanya berisi bahan terdaftar; satu penerimaan menambah stok tepat sekali; penerimaan memakai
    jalur tulis stok AD-07 (kunci baris bahan, penjumlahan DECIMAL di MySQL); stok tidak hilang atau ganda saat
    penerimaan, stok masuk, dan koreksi AD-07 berjalan bersamaan; riwayat dapat ditelusuri per supplier & bahan.
  · [Menunggu CR] status/alur PO; penerimaan sebagian; apakah "Catat Stok Masuk" manual AD-07 tetap ada berdampingan
    dengan penerimaan PO; pencatatan harga beli (SPEC tidak memiliki modul keuangan); hak akses Staf/Owner.
- Kebutuhan pengujian *(usulan teknis)*: unit test aturan PO & penerimaan; route test; integrasi MySQL (penerimaan
  ganda/bersamaan × stok masuk × koreksi `expected_stock`, rollback); regresi 6.7 dan AD-07.

**Step 6.9 — Manufacturing Management (CR-04b)**
- Status: **Diizinkan** — instruksi Pemilik Project untuk melanjutkan ke CR-04b setelah PR #34 (CR-04a) di-merge ke
  `main`; keputusan desain K09 – K14, K25 disetujui 12 Nov 2026. Implementasi CP1 – CP6 selesai di branch
  `cr04b/manufacturing` (dari `origin/main` `6bbb0e0`); finalisasi disetujui Pemilik Project — **status CR-04b: di-merge ke
  `main`** (PR #35, `c366f37`, 16 Nov 2026); bagian yang dulu BLOCKED (laporan/agregat per periode) **PASS di Step 6.10**
  (PR #36), lihat catatan CP6.
- Ruang lingkup: FR-45, FR-46, UC-36, UC-37, BR-25 – BR-29, BR-36 (+ BR-23, BR-24, BR-30, BR-31, BR-34 diperluas),
  AC-45.1 – AC-46.8, AD-13 Produksi `/admin/produksi` (Staf & Owner, K09), 5 tabel (39 → 44), E-6 versi CR-04b + E-11 —
  `docs/SPEC.md` bagian 3, 5, 6, 7, 8, 10, 14; rincian normatif `docs/change-requests/CR-04_DRAFT_0.8.3.md` §8, §10,
  §12.3, §13 – §16, §18, §19 + Errata E1/E1.1.
- Di luar lingkup (tetap): laporan operasional & agregat per periode (CR-04c, Step 6.10), HPP/biaya, penambahan stok
  produk siap jual dari hasil produksi (K13), reservasi/alokasi bahan, perubahan alur pesanan/checkout/AD-05.
- Dependensi: 6.7 (resep `product_materials`, FR-40), 6.8 (buku mutasi bahan, idempotensi `request_id`), AD-05, AD-07.

| CP | Isi | Kriteria selesai | Status |
|---|---|---|---|
| CP1 | AGENTS.md §1, SPEC (bagian 3/5/6/7/8/10/13/14), ROADMAP | `db:check-spec` & uji K-14 lulus | **Selesai** |
| CP2 | Schema & migrasi `20261116000000_cr04b_manufacturing` (5 tabel, `material_movements.issue_id`, 3 jenis mutasi pengeluaran, CHECK `ck_wo_*`/`ck_wor_qty`/`ck_mi_kind`/`ck_mil_qty`/`ck_out_kind`, `ck_mm_source`/`ck_mm_sign` versi CR-04b); `db:check-spec` 44 tabel; pemeriksa buku mutasi I-5, I-8 pengeluaran, I-11 | MySQL `25-cr04b-migration` (IT-16, IT-17) | **Selesai** |
| CP3 | Aturan murni server = client (`workOrderRules`, `workOrderViewRules`, ledger pengeluaran) | node:test + Vitest uji silang | **Selesai** |
| CP4 | API WO, pengeluaran, hasil, pembalik/koreksi, plan-source; middleware `request_id` (+9 operasi); audit 10 aksi | Route test; MySQL `26-cr04b-production` (IT-18 – IT-26, IT-30/IT-31 bagian CR-04b) | **Selesai** |
| CP5 | Frontend AD-13 (daftar, form + acuan hanya baca, detail, pengeluaran, selesaikan, pembalik/koreksi, pemakaian bahan), mock setara, rute & sidebar, label mutasi produksi di riwayat AD-07; **aktivasi E-6 versi CR-04b + E-11** (SPEC, `MATERIAL_REQUIREMENT_NOTE`, K-14, e2e 6.7) | e2e & visual AD-13 mode mock & API; paritas mock = API | **Selesai** |
| CP6 | Regresi penuh | Semua lulus | **Selesai** — lihat catatan |

- Catatan CP6 (16 Nov 2026, kode akhir di working tree): server `npm test` 783/783; `db:check-spec` 44 tabel / 331 kolom /
  88 FK / 20 CHECK CR-04a/b; harness MySQL penuh **176/176** (01 – 26; 0 deadlock; 11 lock timeout = uji timeout yang
  disengaja, sama dengan baseline sejak CR-04a CP5); client `test:unit` 320/320, Vitest 28/28; lint 0 error (2 peringatan
  lama `Toast.jsx`); build lulus. Paritas mode mock = API: CR-04b `tests/step-6.9/parity.diff.mjs` **83/83 langkah
  identik** (46 langkah ditolak, seluruhnya tanpa efek), CR-04a `step-6.8/parity.diff.mjs` 111/111. Browser:
  `step-6.9/production.e2e.mjs` 27/27 di 390/768/1440 px mode mock & API; `step-6.9/visual.e2e.mjs` 180 pemeriksaan
  360 – 1920 px, 0 masalah tata letak; regresi `step-6.8` (purchasing 27/27 mock & API, visual 210 pemeriksaan 0 masalah),
  `step-6.7` (integration 11/11 mock & API, requirementDate 13/13 API), step 5.1 – 5.8 func/cart/unit/regression lulus
  (mode mock).
- Interpretasi yang dicatat (SPEC bagian 14): tidak ada endpoint "pengganti langsung" terpisah (Draft §15); larangan
  pengganti langsung atas hasil > 0 (IT-22) ditegakkan di aturan murni `directReplacementError` dan diuji di tingkat aturan.
- Status AC: AC-45.1 – AC-45.3, AC-46.1 – AC-46.4, AC-46.6, AC-46.7, AC-NF **PASS**; AC-46.5 & AC-46.8 **PASS** untuk bagian
  WO, **BLOCKED** untuk bagian laporan/agregat per periode (menunggu CR-04c). IT-27, IT-28, IT-29 dan agregat per periode
  IT-23/IT-32 adalah ruang lingkup CR-04c (Step 6.10). Pembaruan Step 6.10: bagian tersebut kini diuji dan PASS.

**Step 6.10 — Advanced Reporting (CR-04c)**
- Status: **Diizinkan** — instruksi Pemilik Project untuk melanjutkan ke CR-04c setelah PR #35 (CR-04b) di-merge ke `main`;
  keputusan desain K15 – K19 disetujui 12 Nov 2026. Implementasi selesai di branch `cr04c/operational-reports` (dari
  `origin/main` `c366f37`); finalisasi disetujui Pemilik Project — **status CR-04c: di-merge ke `main`** (PR #36, `8010438`,
  18 Nov 2026).
- Ruang lingkup: FR-47, UC-38, BR-33 (+ BR-22), AC-47.1 – AC-47.5 dan bagian laporan AC-42.1, AC-46.5, AC-46.8; IT-23,
  IT-27 – IT-29, IT-32 — `docs/SPEC.md` bagian 3, 5, 6, 7, 15; rincian normatif Draft 0.8.3 §3 aturan 6, §6, §9, §16, §18.
- Keputusan Pemilik Project atas butir yang tidak dirinci dokumen (16 Nov 2026): rencana vs hasil per produk **termasuk
  WO Dibatalkan** — keputusan final 16 November 2026 yang menggantikan keputusan sebelumnya "per produk, tanpa batal"
  (rencana = Σ `qty_planned` seluruh WO menurut `production_date`; hasil = hasil bersih menurut `recorded_at`; WO Dibatalkan
  menambah rencana, tidak menambah hasil);
  analisis = estimasi FR-40 hari ini apa adanya + selisih periode; pembelian/penerimaan/sisa batal per supplier × bahan,
  mutasi per bahan × jenis, pemakaian per bahan, hasil per WO; saldo awal ikut agregat mutasi (baris terpisah).
- Implementasi: `GET /api/admin/reports/operations` (Owner; periode = AD-08; satu `runInReadSnapshot` termasuk
  `getSalesOrders` & FR-40; hanya membaca) · aturan murni `operationsReportRules` server = client `utils/rules/operationsReport.js`
  (BigInt, 422 `REPORT_AGGREGATE_LIMIT`, serialisasi eksak) · mock `services/mock/operationsReport.js` · AD-08 tab
  Operasional (`?tab=operasional`) + ekspor Excel/PDF dari respons yang sama (pola & library AD-08, tanpa library baru).
  Tab Penjualan & `/reports/sales` tidak berubah (markup dipindah apa adanya ke `SalesReportBody`). Tanpa migrasi.
- Catatan CP (16 Nov 2026, kode akhir di working tree): server `npm test` 785/785 (+ `tests/operationsReportRoute.test.js`
  2/2); `db:check-spec` 44 tabel (tanpa migrasi); harness MySQL penuh **181/182** (01 – 27; 1 gagal = 14 P1b, kegagalan
  lama bergantung jam uji — gagal identik pada `main` tanpa perubahan pada jam yang sama; 0 deadlock; 11 lock timeout =
  baseline); suite baru `27-cr04c-operations-report` **7/7** (AC-47.1; rencana vs hasil: WO Dibatalkan masuk rencana, tidak masuk hasil; IT-28 & IT-23 per periode + rekonsiliasi SQL + AC-42.1
  nilai = detail PO; laporan hanya membaca; IT-27 15 laporan × 30 penulisan bersamaan, setiap respons konsisten; IT-29 omzet
  = `/reports/sales` 4 periode; IT-32 standar maks. eksak, Σ 10 WO 200 eksak, 11 WO → 422), dapat diulang pada database
  harness yang dipakai ulang. Client `test:unit` 324/324 (+ `operationsReportMock` 4/4, termasuk ekspor = layar), Vitest 34/34 (+
  `operationsReport.test.mjs` 6/6: client = server, data kosong, IT-23, IT-32 batas ± kuantitas & rupiah, fail-safe
  `MILLI_PRECISION_LOST`); lint 0 error (2 peringatan lama `Toast.jsx`); build lulus. Paritas mode mock = API
  `tests/step-6.10/parity.diff.mjs` **29/29 langkah identik** (juga pada database uji yang sudah berisi data). Browser: `step-6.10/operations.e2e.mjs` 20/20 di 390/768/1440
  px mode mock & API (akses, tab Penjualan tetap, isi, rupiah 2 desimal, ekspor Excel/PDF = layar); `step-6.10/visual.e2e.mjs` 50 pemeriksaan
  360 – 1920 px, 0 masalah. Regresi: step 5.1 – 5.8 (termasuk 5.8 AD-08 func 67/67 & visual 0 masalah), 6.7 (11/11 mock &
  API), 6.8 (27/27 mock & API), 6.9 (27/27 API) lulus. Final verification: rencana vs hasil kini termasuk WO Dibatalkan
  (keputusan Pemilik Project); rupiah tab Operasional tampil & diekspor 2 desimal (AC-47.4); harness 01 – 27 penuh tidak
  diulang (perubahan hanya pada pemuatan rencana laporan; suite 27 dijalankan ulang).

Dampak ke step lain: Step 7 (`docs/TEST_CASES.md`) mencakup BR-13 – BR-16 dan validation rules CR-03; Step 8 mencakup
modal Komposisi AD-06 dan tab Kebutuhan Bahan AD-07 di viewport uji. Backlog yang sudah ada (6.4.10 L1 – L6, snapshot AD-02/08/09/10 di MySQL, tunggakan 6.6,
CR-02) tidak berubah.

---

### Step 6.11 — Laporan Penjualan Owner & Estimasi Biaya Bahan Harian (CR-05)

- Status: **CP0 selesai** (commit `345b0ab`). **CP1 selesai** (commit `64eb3ca`). **CP2 selesai** (commit `59dc553`).
  **CP3 selesai** (commit `7a7292d`; keputusan & catatan CP3 di bawah). **CP4 selesai** (commit `875d20f`). **CP5 pengujian
  dijalankan dengan pengecualian** (18 Des 2026; catatan CP5 di bawah): **e2e browser regresi Step 6.7 – 6.9 tidak dijalankan
  ulang** (hanya paritas 6.8/6.9 yang lulus), sehingga cakupan CP5 belum seluruhnya dijalankan; dokumentasi CP5 menunggu
  review Pemilik Project, belum di-commit. Branch kerja
  `feat/cr-05-owner-reports-material-costs`. Dikerjakan setelah Step 7 & 8 (PR #40) dan #41; ditempatkan di sini karena
  memperluas laporan Step 6.4.7/6.10.
- Ruang lingkup (hanya empat kebutuhan dosen; keputusan final F-01 – F-08): FR-48 – FR-50, BR-37 – BR-40, AC-48.1 – AC-50.4
  + AC-NF, IT-39 – IT-42 — `docs/SPEC.md` bagian 2, 3, 5, 6, 7, 10, 16; dokumen CR
  `docs/change-requests/CR-05_Laporan_Owner_Biaya_Bahan.md` versi 1.2; rekaman `CR-05_Persetujuan_Pemilik_Project.md` versi 1.2.
- Ringkas: filter jenis cake (pilih kategori dari dropdown atau ketik nama produk/jenis cake; dapat bersama) hanya untuk
  analisis produk & best seller, dengan keterangan cakupan; persentase metode pembayaran berdasarkan jumlah transaksi (semua
  metode, OVO tersendiri, tanpa persentase nominal); jumlah & persentase pickup/delivery dari seluruh transaksi periode;
  kebutuhan & estimasi biaya bahan untuk satu hari (WO × resep × harga PO valid, bukan Draft/Dibatalkan; tanpa harga → belum
  dapat dihitung) sebagai bagian tambahan di tab Operasional AD-08 lewat endpoint terpisah. Ekspor Excel/PDF yang ada tidak
  dikembangkan.
- **Dipakai ulang (hanya dibaca, tidak diduplikasi):** periode AD-08 (`resolveReportRange`, `validateReportQuery`),
  `getSalesOrders`/`buildSalesReport`/`isSalesOrder` & `bestSellers`, `runInReadSnapshot`, `GET /api/categories`,
  `work_orders`/`work_order_recipes`, `product_materials`, `raw_materials`, `purchase_orders`/`purchase_order_items`,
  `purchaseValueRules` (pembulatan BR-22), `recipeRules.decimalToMilli`/`milliToNumber`, batas `REPORT_AGGREGATE_LIMIT`; pola
  komponen `OrderFilters` (kotak cari + `<select>`), `fieldClass`, `useDebounce`, `BestSellersPanel`, `PaymentMethodDonut`,
  `DashboardPanel`, `TableScroll`.
- **Tanpa perubahan database:** tanpa Prisma schema, migrasi, seed, tabel/kolom/index baru; Data Dictionary tetap 44 tabel.
- **Di luar lingkup:** produk terendah sebagai fitur khusus, filter tipe Ready/Pre-order/Custom, persentase nominal,
  tabel/input/pengelolaan harga bahan, harga dummy/asumsi, CSV & pengembangan ekspor Excel/PDF, biaya aktual, biaya
  mingguan/bulanan, HPP & margin, akuntansi, supplier/pembelian baru, peramalan, input transaksi, edit angka laporan,
  halaman/menu baru; perubahan CR-03/CR-04a/CR-04b/CR-04c (bagian Operasional yang ada & `/reports/operations`, AD-07, AD-12,
  AD-13, FR-40), AD-02, web pelanggan.
- Tidak ada pertanyaan terbuka: kelima pertanyaan versi 1.1 dijawab keputusan final F-01 – F-08 (SPEC bagian 16).

| CP | Isi | Ubah DB? |
|---|---|---|
| CP0 | Dokumen CR-05 v1.2 + rekaman v1.2; SPEC bagian 2, 3, 5, 6, 7, 10, 12/15 (catatan), 16; AGENTS.md §1; Step ini | Tidak |
| CP1 | Backend & mock laporan penjualan: aturan murni filter jenis cake (satu fungsi untuk pilih & ketik), persentase metode bayar (jumlah transaksi) & pickup/delivery; perluasan aditif `GET /api/admin/reports/sales` + validator `category_id`, `q`; unit test & paritas | Tidak — **selesai** (`64eb3ca`) |
| CP2 | UI tab Penjualan: komponen filter jenis cake (dropdown + kotak ketik + Reset + keterangan cakupan), best seller terfilter, persentase metode (OVO terlihat), kartu pickup & delivery | Tidak — **selesai** (`59dc553`) |
| CP3 | Backend & mock biaya bahan harian: aturan murni BR-39 & `GET /api/admin/reports/material-costs?date=`; unit test & paritas | Tidak — **selesai** (`7a7292d`) |
| CP4 | UI bagian Kebutuhan & Estimasi Biaya Bahan Harian di tab Operasional (pemilih tanggal sendiri; bagian CR-04c tidak diubah) | Tidak — **selesai** (`875d20f`) |
| CP5 | Uji penuh: server `npm test`, client `test:unit` & Vitest, harness MySQL (IT-39 – IT-42), paritas mock = API, e2e & visual 360 – 1920 px; regresi Step 5.8 & 6.7 – 6.10 (termasuk IT-29 & AC-47.x); `docs/TEST_CASES.md`; status AC di SPEC bagian 16 | Tidak (database uji saja) — **dijalankan dengan pengecualian:** e2e browser Step 6.7 – 6.9 tidak dijalankan ulang (paritas 6.8/6.9 lulus); dokumentasi menunggu review |

Prompt per CP (setelah izin):

```
Kerjakan Step 6.11 CP<n> dari docs/ROADMAP.md (CR-05). Baca docs/SPEC.md bagian 16 dan
docs/change-requests/CR-05_Laporan_Owner_Biaya_Bahan.md. Buat implementation plan (file & FR/BR/AC yang dicakup),
tunggu persetujuan, kerjakan hanya CP tersebut, jalankan uji terkait, lalu laporkan ringkasan sesuai AGENTS.md §6.
```

Catatan CP0 (18 Des 2026): hanya dokumen yang berubah (`AGENTS.md`, `docs/SPEC.md`, `docs/ROADMAP.md`, dua berkas baru di
`docs/change-requests/`). Versi 1.0 dokumen CR-05 (harga bahan manual, CSV, terendah, filter tipe, mingguan/bulanan) dicabut;
versi 1.2 memuat keputusan final F-01 – F-08.

Catatan CP1 (18 Des 2026): aturan murni baru `server/src/services/salesInsightRules.service.js` = port
`client/src/utils/rules/salesInsight.js` (validasi filter, `matchesCakeFilter`, best seller terfilter — filter pada SEMUA item
transaksi periode sebelum batas 5, persentase 1 desimal setengah menjauhi nol dari bilangan bulat, total 0 → `null`, semua
metode `payment_methods` termasuk OVO 0, pickup/delivery dari `transactions` lengkap). `GET /api/admin/reports/sales` memakai
validator baru `validateSalesReportQuery` (khusus `/sales`); field baru `productFilter`, `paymentMethodShares`,
`fulfillmentShares`; filter hanya mengganti `bestSellers`. `buildSalesReport`, `getSalesOrders`, `validateReportQuery`, dan
`/reports/operations` tidak diubah. Pada `server/tests/adminReportRoute.test.js`, satu-satunya assertion lama yang diperbarui
adalah daftar key respons (ditambah tiga field baru); fixture bersama juga ditambah data kategori dan metode OVO.
Uji: server 806/806, client `test:unit` 332/332, Vitest 60/60, lint 0 error, build lulus, `db:check-spec` lulus;
paritas GET-only `client/tests/step-6.11/parity.diff.mjs` mock = API 20/20
(server lokal sementara, `AUTO_CANCEL_ENABLED=false`; checksum 45 tabel MySQL identik sebelum & sesudah). Temuan lama (bukan
CR-05, tidak diubah): mock laporan penjualan Step 5.8 menolak tamu/Staf tanpa status 401/403 & dengan pesan berbeda dari API.
E2E Step 5.8 (Playwright) dijalankan di CP5.

Catatan CP2 (18 Des 2026): hanya frontend. Tab Penjualan AD-08 memakai **dua query**: query utama `getSalesReport(periode)`
tanpa filter untuk KPI, grafik, metode pembayaran, pickup/delivery, transaksi, dan ekspor Excel/PDF (isi file tidak berubah,
F-05); query kedua dengan `category_id`/`q` hanya saat filter aktif, khusus `bestSellers` & `productFilter`
(`hooks/useReportCakeFilter.js`). Komponen baru `ReportCakeFilter` (dropdown kategori dari `GET /api/categories` + kotak
ketik + Reset + keterangan cakupan F-04), `ReportBestSellersPanel` (empty state CR-05 §5.2, error 400 hanya di panel),
`FulfillmentShareCards` (panel Pickup & Delivery dari `fulfillmentShares`); `PaymentMethodDonut` prop opsional `shares`
(semua metode termasuk OVO 0 + persentase jumlah transaksi; tanpa prop tampilan lama). Kriteria di URL (`?kategori=`,
`?cari=`, ketik ditunda 300 ms) bertahan saat refresh, ganti periode, dan ganti tab; tidak dikirim ke `/reports/operations`;
perubahan URL dari luar (menu sidebar) menyinkronkan kotak cari. Backend, database, CR-03/CR-04, dan Dashboard AD-02 tidak
diubah. Uji: client `test:unit` 341/341 (baru `tests/unit/salesReportFilterUi.test.mjs` 9/9), Vitest 60/60, lint 0 error,
build lulus; e2e `client/tests/step-6.11/func.e2e.mjs` mode mock 32/32 (360 – 1920 px) & mode API 33/33 (360/768/1024/1440 px;
server lokal sementara, `AUTO_CANCEL_ENABLED=false`, SELECT setelah uji: tanpa baris riwayat status/notifikasi/poin/audit
baru); regresi e2e Step 5.8 67/67 dan Step 6.10 Operasional 20/20 (mode mock), visual Step 5.8 & 6.10 tanpa masalah tata letak.

Keputusan CP3 (18 Des 2026; audit hanya-baca + klarifikasi, disetujui Pemilik Project — rincian & kontrak JSON di
`docs/change-requests/CR-05_Persetujuan_Pemilik_Project.md` bagian 3a). Izin CP3 diberikan bertahap: tahap pertama hanya
dokumentasi (ROADMAP & rekaman persetujuan); coding dimulai setelah dokumentasi diperiksa. Tanpa perubahan database.
- Tanggal `date`: kosong = hari ini WIB; tanggal lampau boleh **tanpa batas bawah**; maksimal hari ini + 29; pesan 400 sama
  dengan FR-40: "Tanggal tidak valid." (format/tanggal tidak ada) dan "Tanggal di luar rentang." (> hari ini + 29).
- Perhitungan: WO `production_date` = D berstatus Draft/Diproses/Selesai; takaran `work_order_recipes` bila
  `recipe_snapshot_at` terisi, selain itu `product_materials`; kebutuhan eksak BigInt milli-satuan; harga = baris PO dengan
  status PO **dipesan, diterima_sebagian, diterima** dan `ordered_at` < awal hari D+1 WIB (Asia/Jakarta) — seluruh PO yang
  dipesan pada tanggal laporan D dapat dipakai, PO yang dipesan mulai tanggal D+1 tidak dapat dipakai; dipilih `ordered_at`
  terbaru lalu `po_id` terbesar; biaya per bahan = round(kebutuhan × harga) setengah menjauhi nol ke sen, **satu kali per bahan**
  (BR-22); total = Σ biaya bahan berharga; agregasi BigInt tanpa floating point; satu `runInReadSnapshot`; tanpa operasi
  tulis; mock = API (aturan murni yang sama).
- Tanggal tanpa WO: `workOrders: []`, `materials: []`, `total_cost: 0`, `complete: true`, `materialsWithoutPrice: []`,
  `productsWithoutRecipe: []` (CP4: empty state "tidak ada Work Order pada tanggal tersebut").
- **Keterbatasan yang diterima:** status PO dibaca saat laporan dibuat (database tidak menyimpan riwayat status PO). PO yang
  Dibatalkan saat laporan dibaca tidak pernah menjadi sumber harga, juga bila sebelumnya Dipesan/Diterima Sebagian; laporan
  tanggal lampau dapat berubah bila PO sumber harganya kemudian dibatalkan. Tidak dibuat riwayat status PO; aturan CR-05
  tidak berubah.

Catatan CP3 (18 Des 2026): `GET /api/admin/reports/material-costs?date=` (Owner; Staf 403; tanpa token 401; `request_id`
400) sesuai K3-01 – K3-05. Aturan murni baru `server/src/services/materialCostRules.service.js` = port
`client/src/utils/rules/materialCost.js`; pembacaan `server/src/services/materialCostReport.service.js` (validasi tanggal 400
sebelum snapshot, satu `runInReadSnapshot`, hanya `findMany`); mock `client/src/services/mock/materialCostReport.js` (aturan
murni yang sama, hanya membaca); tambahan aditif pada `report.routes.js`, `adminReport.validator.js`
(`validateMaterialCostQuery`), `businessConstants.js` / `constants/report.js` (`MATERIAL_COST_*`), dan `reportService.js`
(`getMaterialCostReport`). `/reports/sales`, `/reports/operations`, UI, ekspor, schema, migrasi, seed, dan `.env` tidak berubah.
Uji: server 827/827 (baru `tests/materialCostRules.test.js`, `tests/materialCostReportRoute.test.js`), client `test:unit`
345/345 (baru `tests/unit/materialCostMock.test.mjs`), Vitest 65/65 (baru `tests/vitest/materialCost.test.mjs`: uji silang
client = server termasuk 400 kasus acak), lint 0 error, build lulus. Paritas GET-only
`client/tests/step-6.11/materialCostParity.diff.mjs` mock = API **14/14** terhadap database pengembangan
`127.0.0.1:3308/oven_and_co` (server lokal sementara, `AUTO_CANCEL_ENABLED=false`); `CHECKSUM TABLE` **45/45 tabel identik**
sebelum & sesudah, jumlah baris & ID terakhir identik. GET tanggal satu-satunya WO di database (Draft, resep saat ini)
cocok dengan perhitungan SQL hanya-baca; tanpa PO → seluruh bahan "belum dapat dihitung". Review S1: tanggal sebelum tahun
1000 diterima (K3-01) dan diverifikasi hanya-baca tanpa error MySQL (respons kosong); tahun 0000 – 0099 ditolak helper
kalender FR-40 — dikunci dengan uji batas, tanpa perubahan kode. Keterbatasan: database pengembangan belum memiliki PO, sehingga
jalur harga di MySQL nyata dan uji integrasi **IT-41/IT-42 menunggu CP5** (harness `tests-mysql`, database uji terisolasi);
mock memakai jam perangkat (hasil identik di perangkat WIB); `MILLI_PRECISION_LOST` tidak tercapai lewat HTTP karena batas 422
diperiksa lebih dulu (diuji di tingkat aturan).

Catatan CP4 (18 Des 2026, commit `875d20f`): hanya frontend. Komponen baru `MaterialCostSection.jsx` (judul "Kebutuhan &
Estimasi Biaya Bahan Harian", pemilih tanggal sendiri — default hari ini WIB, maks. hari ini + 29, tombol "Kembali ke hari
ini" —, keterangan wajib, skeleton, error state + "Coba lagi", empty state "Tidak ada Work Order pada tanggal tersebut.",
total + penanda "Belum lengkap"), `MaterialCostTable.jsx` (per bahan: kebutuhan, harga satuan, sumber harga = nomor PO &
tanggal pesan, biaya atau "Belum dapat dihitung"), `MaterialCostWorkOrders.jsx` (WO yang dihitung, sumber resep, produk tanpa
komposisi); tambahan aditif `constants/report.js` dan satu baris `LaporanPage.jsx` (bagian tampil di bawah seluruh bagian
CR-04c pada tab Operasional). Uji baru `client/tests/vitest/materialCostUi.test.mjs`. Bagian CR-04c, `/reports/operations`,
ekspor Excel/PDF, backend, schema, migrasi, seed, dan `.env` tidak berubah. Uji akhir di CP5.

Catatan CP5 (18 Des 2026; pengujian akhir pada `875d20f`; rincian & kode bukti [C1] – [C5] di `docs/TEST_CASES.md` bagian 10;
status AC di `docs/SPEC.md` bagian 16). Seluruh run di Windows 11 (Git Bash, Node v24.11.0). Database pengembangan
`127.0.0.1:3308` tidak dipakai untuk penulisan (`CHECKSUM TABLE` 45/45 identik sebelum & sesudah setiap tahap); seluruh uji
tulis memakai database uji terisolasi `127.0.0.1:33306/ovenco_c4_test`. Dua file uji baru (belum di-commit):
`server/tests-mysql/28-cr05-owner-reports.it.test.js` (IT-39 – IT-42, 8 test) dan `client/tests/step-6.11/materialCost.e2e.mjs`
(e2e bagian CP4). Kode aplikasi, schema, migrasi, seed, `package.json`, dan `.env` tidak berubah; Playwright hanya dipasang
sementara di luar repository.
- **Pengecualian cakupan CP5:** e2e browser regresi Step 6.7 (`client/tests/step-6.7/`), 6.8 (`step-6.8/`), dan 6.9
  (`step-6.9/`) — bagian dari baris CP5 di tabel atas — **tidak dijalankan ulang** di CP5. Yang tersedia untuk area tersebut
  hanya paritas mock = API 6.8 (111/111) dan 6.9 (83/83) serta fakta bahwa CR-05 tidak mengubah file AD-07, AD-12, AD-13. Status
  CP5 karenanya **tidak** berarti seluruh cakupan pengujian telah dijalankan.
- **Tanpa database & build:** server 827/827, client `test:unit` 345/345, Vitest 72/72 (11 file), lint 0 error / 3 warning
  (2 lama `Toast.jsx`; 1 variabel `KEYS` tidak dipakai di `client/tests/step-6.11/materialCostParity.diff.mjs:57`, file uji CP3 —
  belum diperbaiki), build lulus, `db:check-spec` lulus.
- **Harness MySQL penuh** (`npm run test:mysql`, `C4_KEEP_CONTAINER=1`): 28 suite, 191 test, **183 PASS, 8 FAIL** — harness
  **tidak** dinyatakan lulus. Suite 28 (CR-05) **8/8 PASS**. Kegagalan di luar CR-05: **IT-27** (suite 27, 4 × P2028) —
  kegagalan baseline yang terbukti identik pada `main` (`45bd733`) dan CR-05 (`875d20f`): 4 run harness baru `C4_ONLY=27-`
  bergantian, semuanya 6/7, 26/30 penulisan berhasil, 0 deadlock, 0 lock timeout (kontensi pool transaksi Prisma 4 koneksi,
  `maxWait` 2000 ms, di Windows); **suite 13 M8, M9a, M9b, M10b, M10c dan suite 14 P9** — keterbatasan pengujian Windows (SIGTERM
  ke proses Node anak tidak sampai ke handler; lulus di Linux WSL pada Step 7 [R5]); **suite 14 P1b** — baseline bergantung jam
  (run setelah 17.00 WIB). InnoDB 0 deadlock, 11 lock timeout (suite 05/07, sama dengan [R5]). Tidak ada yang diperbaiki.
- **Paritas mock = API** (server API uji `127.0.0.1:4000` → database harness): CR-05 penjualan 20/20, biaya bahan 14/14;
  regresi 6.8 111/111, 6.9 83/83, 6.10 26/29 — tiga selisih ("koreksi pengeluaran (M2 2 → 1,5)", "selesai hasil 5", "koreksi
  hasil 5 → 7") hanyalah artefak penomoran ID pada normalisasi skrip uji 6.10 (dari `8010438`); setelah label dipetakan ulang
  29/29 identik. Skrip tidak diubah.
- **E2E & visual** (360, 768, 1024, 1440, 1920 px; mock `:5173` & API `:5174`): bagian Kebutuhan & Estimasi Biaya Bahan Harian
  mock 5 × 25/25, API 5 × 29/29; tab Penjualan CR-05 mock 5 × 32/32, API 5 × 33/33; tab Operasional CR-04c (regresi, termasuk
  ekspor Excel/PDF) 10 × 20/20; visual CR-04c 50 pemeriksaan (10 lebar) 0 masalah; Step 5.8 func 67/67 & visual 0 masalah;
  0 error konsol/halaman. E2E browser Step 6.7 – 6.9 tidak dijalankan ulang (paritas 6.8/6.9 lulus; CR-05 tidak mengubah
  file AD-07, AD-12, AD-13, AD-02).
- **Status AC:** AC-48.1 – AC-50.4 **PASS**; AC-NF **PASS dengan catatan** (tanpa aksi pemicu toast di bagian baru; e2e
  6.7 – 6.9 tidak dijalankan ulang). Status AC-47.x (Step 6.10) tidak diubah.

---

## Step 7 — Testing

**Tujuan:** membuktikan aturan bisnis dan validasi berjalan.

**File:** `client/tests/vitest/businessRules.test.mjs` (Vitest; mengimpor barrel `client/src/utils/businessRules.js`),
`server/tests/api.http` (REST Client), `docs/TEST_CASES.md` (tabel skenario uji). Lokasi uji Vitest disesuaikan pada Final
Review Step 7a (19 Nov 2026) agar cocok dengan pola `include: ['tests/vitest/**/*.test.{js,mjs}']` di
`client/vitest.config.mjs`; tanpa perubahan konfigurasi test runner.

**Hasil:** unit test lulus; setiap BR-01 – BR-12 dan setiap baris validation rules punya minimal satu skenario uji dengan hasil.

```
Kerjakan Step 7 dari docs/ROADMAP.md.
Buat unit test Vitest untuk fungsi di utils/businessRules.js, file api.http untuk endpoint utama,
dan docs/TEST_CASES.md berisi skenario uji (ID, requirement, langkah, data, hasil yang diharapkan, status)
untuk setiap business rule dan validation rule di SPEC. Jalankan test dan laporkan hasilnya.
```

---

## Step 8 — UI Refinement & Persiapan Presentasi

**Tujuan:** tampilan setara desain Stitch dan siap demo.

**Hasil:** kontras & area sentuh sesuai NFR-02; skeleton, empty state, toast di semua layar;
admin rapi di 1440 px dan tablet; data demo konsisten; aplikasi ter-deploy.
Viewport uji wajib (CR-01): 360, 375, 430 (mobile), 768, 1024 (tablet/desktop kecil), 1280, 1366, 1440,
1536, 1920 (desktop) — tanpa horizontal overflow, bottom nav hanya < 768, top nav ≥ 768, drawer admin < 1024.

```
Kerjakan Step 8 dari docs/ROADMAP.md.
Bandingkan setiap layar dengan export Stitch di docs/stitch dan aturan desain AGENTS.md bagian 5.
Buat daftar perbedaan dulu, tunggu persetujuan, baru perbaiki.
Periksa kontras 4.5:1, area sentuh 44 px, label input, loading, empty state, dan toast
di seluruh viewport uji Step 8.
```

Setelah itu: deploy client ke Vercel dan server + MySQL ke Railway, lalu siapkan skenario demo
(pelanggan memesan → admin memproses → pesanan Selesai → poin bertambah).
