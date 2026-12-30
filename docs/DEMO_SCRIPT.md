# Naskah Demonstrasi — Oven & Co.

Naskah ini disusun dari implementasi di `main` (commit `85410b7`) dan data di database development.
Angka diverifikasi pada **30 Desember 2026**.

**Durasi: ±18 menit** (rentang 15–20 menit)

| Bagian | Isi | Durasi | Waktu kumulatif |
|---|---|---:|---:|
| A | Pembukaan | 1,5 menit | 1,5 |
| B | Demonstrasi Customer | 4 menit | 5,5 |
| C | Demonstrasi Staf | 3 menit | 8,5 |
| D | Demonstrasi Owner | 8 menit | 16,5 |
| G | Penutupan | 1,5 menit | 18 |

Bagian E berisi data acuan. Bagian F berisi panduan pembicara. Keduanya dibaca sebelum tampil, bukan dibacakan.
Narasi lisan untuk setiap halaman ada langsung di bagian B, C, dan D, ditandai dengan **Ucapkan**.

---

## Persiapan sebelum presentasi

1. Jalankan API dari folder `server/` di PowerShell. Pembatalan otomatis dimatikan hanya untuk sesi ini:

   ```powershell
   $env:AUTO_CANCEL_ENABLED = 'false'
   npm run dev
   ```

2. Jalankan aplikasi dari folder `client/` di terminal lain: `npm run dev`, lalu buka `http://localhost:5173`.
3. Siapkan **tiga sesi browser terpisah**, misalnya jendela biasa, jendela penyamaran, dan browser lain. Sesi login disimpan di
   browser, sehingga dua peran di jendela yang sama akan saling menggantikan.

   | Sesi | Peran | Akun demo |
   |---|---|---|
   | 1 | Customer | Tanpa login (pengunjung) |
   | 2 | Staf | `staf@demo.com` |
   | 3 | Owner | `owner@demo.com` |

   Gunakan kredensial demo lokal yang tercantum di `README.md`. Halaman login admin menampilkan panel "Akun Demo" beserta
   kata sandinya, jadi lakukan login sebelum layar direkam atau dibagikan kepada publik.
4. Di Sesi 1, lewati layar perkenalan (onboarding) dan pastikan keranjang kosong.
5. Buka semua halaman pada daftar di bagian F.4 satu kali agar presentasi berjalan lancar.

---

## A. Pembukaan presentasi (1,5 menit)

**Tampilkan:** Beranda aplikasi (`/`) di Sesi 1.

**Ucapkan:**

> "Selamat pagi, Bapak dan Ibu. Hari ini saya mempresentasikan Oven & Co., aplikasi web pemesanan untuk usaha bakery skala
> UMKM, dengan tagline *Freshly Baked, Made With Care*.
>
> Sebelumnya, pelanggan memesan secara manual melalui WhatsApp. Aplikasi ini menggantikan proses tersebut. Pelanggan dapat
> melihat katalog, merancang custom cake, memilih ambil di toko atau diantar, membayar, dan melacak pesanan secara mandiri.
>
> Di sisi toko, aplikasi menyatukan pesanan, stok, pembelian bahan, produksi, dan laporan dalam satu sistem.
>
> Ada tiga peran yang akan saya tunjukkan: pelanggan, staf, dan owner. Kita mulai dari sisi pelanggan."

---

## B. Demonstrasi Customer (4 menit)

Gunakan **Sesi 1** tanpa login.

### B.1 Beranda — `/` (30 detik)

- **Klik:** tidak ada; gulir perlahan ke bawah.
- **Tampilkan:** kategori, "Fresh from Oven Today", "Best Sellers", dan banner Custom Cake.
- **Perhatikan:** "Best Sellers" dihitung dari pesanan tujuh hari terakhir, jadi isinya berubah sesuai tanggal demo.

**Ucapkan:**

> "Beranda langsung menampilkan produk yang siap hari ini dan produk terlaris selama tujuh hari terakhir. Pengunjung dapat
> melihat-lihat tanpa harus masuk terlebih dahulu."

### B.2 Katalog produk — `/katalog` (30 detik)

- **Klik:** menu **Katalog**, lalu kategori **Roti**, lalu **Semua**.
- **Tampilkan:** 12 produk, filter ketersediaan, rentang harga, rating, dan pilihan urutan.
- **Perhatikan:** label **Ready**, **Pre-order H-1**, dan **Custom H-3**.

**Ucapkan:**

> "Katalog memuat 12 produk. Setiap produk memiliki label: *Ready* tersedia hari ini, *Pre-order H-1* dipesan minimal sehari
> sebelumnya, dan *Custom H-3* minimal tiga hari sebelumnya. Pelanggan dapat menyaring berdasarkan kategori, ketersediaan,
> harga, dan rating."

### B.3 Detail produk — `/produk/2` (40 detik)

- **Klik:** produk **Signature Cinnamon Roll**, lalu pilihan **Extra Cream Cheese**, kemudian kembali ke **Original**.
- **Tampilkan:** harga Rp32.000, sisa stok hari ini, komposisi, info alergen, dan ulasan.
- **Perhatikan:** varian Extra Cream Cheese menambah Rp5.000.

**Ucapkan:**

> "Halaman detail menampilkan sisa stok hari ini, pilihan varian, komposisi, informasi alergen, dan ulasan pelanggan. Total
> harga langsung menyesuaikan dengan varian yang dipilih."

### B.4 Custom Cake — `/custom-cake` (1 menit 20 detik)

- **Klik:** berturut-turut **Diameter 16 cm**, **20 cm**, dan **24 cm**. Kembali ke **16 cm**, lalu **Lanjut** dan pilih
  **Bulat**, **Vanilla**, dan **Buttercream** sampai langkah Tulisan dan Tanggal.
- **Tampilkan:** total harga yang berubah dan enam langkah: Ukuran, Bentuk, Rasa, Krim & Topping, Tulisan, Tanggal.
- **Perhatikan:** tanggal yang kurang dari tiga hari tidak dapat dipilih.
- **BERHENTI di langkah Tanggal.** Jangan menekan tombol tambah ke keranjang karena desain akan tersimpan ke database.

**Ucapkan:**

> "Ini fitur Custom Cake Builder. Harga dasar untuk diameter 16 sentimeter adalah Rp275.000, untuk 20 sentimeter Rp395.000, dan
> untuk 24 sentimeter Rp535.000. Pilihan bentuk, rasa, dan topping tertentu menambah harga, dan totalnya langsung terlihat.
>
> Pelanggan kemudian mengisi tulisan, dapat mengunggah foto referensi, dan memilih tanggal. Sistem hanya membuka tanggal
> minimal tiga hari ke depan sehingga dapur memiliki waktu untuk menyiapkannya."

### B.5 Keranjang dan proses pemesanan — `/keranjang` (1 menit)

- **Klik:** buka lagi `/produk/2`, klik **Tambah ke Keranjang**, buka **Keranjang**, lalu klik **Checkout**.
- **Tampilkan:** ringkasan biaya, kemudian halaman **Masuk** yang muncul otomatis.
- **Perhatikan:** keranjang pengunjung hanya disimpan di browser. Total untuk satu Cinnamon Roll varian Original adalah Rp32.000.
- **BERHENTI di halaman Masuk.** Jangan login dari sesi ini, karena isi keranjang akan digabung ke akun pelanggan di database.

**Ucapkan:**

> "Pengunjung dapat mengisi keranjang tanpa akun. Ketika menekan Checkout, sistem meminta pelanggan masuk terlebih dahulu, dan
> isi keranjangnya tetap tersimpan.
>
> Setelah masuk, pelanggan memilih ambil di toko atau diantar, menentukan jadwal, lalu membayar melalui QRIS, e-wallet, virtual
> account, atau Bayar di Toko. Bayar di Toko hanya tersedia untuk pengambilan sendiri dan produk yang siap hari itu.
>
> Pembayaran online pada prototipe ini masih disimulasikan. Saya tidak membuat pesanan baru hari ini. Hasil proses pemesanan
> akan saya tunjukkan melalui pesanan yang sudah ada, dari sisi staf."

---

## C. Demonstrasi Staf (3 menit)

Gunakan **Sesi 2**.

### C.1 Login staf — `/admin/login` (30 detik)

- **Klik:** isi akun staf, lalu **Masuk**.
- **Tampilkan:** halaman **Daftar Pesanan** yang langsung terbuka dan menu di sisi kiri.
- **Perhatikan:** **Staf tidak memiliki Dashboard, Laporan, Promo & Loyalty, dan Pengaturan.** Jika staf membuka alamat
  `/admin/dashboard`, sistem mengarahkannya kembali ke Pesanan.

**Ucapkan:**

> "Staf masuk melalui halaman admin dan langsung diarahkan ke Daftar Pesanan, yaitu halaman kerja utamanya. Dashboard, laporan
> penjualan, promo, dan pengaturan tidak tersedia bagi staf karena hanya boleh diakses oleh owner. Inilah pembagian
> hak akses berdasarkan peran."

### C.2 Daftar pesanan — `/admin/pesanan` (40 detik)

- **Klik:** tab status **Selesai**, lalu kembali ke **Semua**.
- **Tampilkan:** kolom total, pembayaran, dan status untuk OVC-261230-001 sampai OVC-261230-005.
- **Perhatikan:** lima pesanan itu memakai lima metode pembayaran yang berbeda.

**Ucapkan:**

> "Semua pesanan terkumpul di satu halaman dan dapat disaring berdasarkan status, tanggal, cara pengambilan, dan metode
> pembayaran. Pada tanggal 30 Desember terdapat lima pesanan dengan total Rp979.000. Seluruhnya sudah lunas."

### C.3 Detail pesanan (1 menit)

- **Klik:** **Detail** pada **OVC-261230-003**, kemudian kembali dan buka **OVC-261230-002**.
- **Tampilkan:** rincian desain custom cake pada pesanan 003, serta ongkir dan log status pada pesanan 002.
- **Perhatikan:** halaman ini memuat nomor telepon, email, dan alamat pelanggan. Tutupi atau gulir melewati bagian itu bila layar
  direkam atau dibagikan.
- **Jangan menekan** "Ubah Status: Tandai Siap Diambil".

**Ucapkan:**

> "Pesanan 003 adalah custom cake seharga Rp275.000. Staf langsung melihat ukuran, bentuk, rasa, topping, dan tulisan pada kue,
> sehingga tidak perlu menanyakan ulang kepada pelanggan. Status pesanan ini Sedang Disiapkan.
>
> Pesanan 002 adalah pengiriman yang sudah selesai: subtotal Rp128.000 ditambah ongkir Rp20.000, sehingga totalnya Rp148.000.
> Log Status mencatat setiap perubahan, waktunya, dan pihak yang melakukannya."

### C.4 Fitur operasional staf (50 detik)

- **Klik:** **Kalender Produksi** → panah ke bulan berikutnya → tanggal **3 Januari**. Setelah itu klik **Stok** →
  **Stok Produk Harian**.
- **Tampilkan:** pesanan custom cake pada kalender, lalu rencana, terjual, dan sisa stok produk.
- **Perhatikan:** stok harian dicatat per tanggal. Isinya berbeda bila demo dilakukan selain 30 Desember.
- **Jangan menekan** "Simpan Stok".

**Ucapkan:**

> "Kalender Produksi mengelompokkan pre-order dan custom cake menurut tanggal siap. Custom cake tadi dijadwalkan pada 3 Januari.
>
> Pada menu Stok, staf mengisi rencana produk siap jual setiap pagi. Jumlah terjual bertambah ketika pesanan dibuat dan kembali
> ketika pesanan dibatalkan.
>
> Staf juga dapat mengakses Pembelian dan Produksi. Kedua menu itu saya tunjukkan melalui akun owner agar alurnya utuh sampai ke
> laporan."

---

## D. Demonstrasi Owner (8 menit)

Gunakan **Sesi 3**.

### D.1 Dashboard Owner — `/admin/dashboard` (40 detik)

- **Klik:** masuk sebagai owner; Dashboard terbuka otomatis.
- **Tampilkan:** empat kartu ringkasan, grafik penjualan tujuh hari, dan pesanan per status.
- **Perhatikan:** "Hari Ini" mengikuti tanggal komputer. Rp979.000 dan 5 pesanan hanya tampil sebagai angka hari ini pada
  30 Desember 2026. Pada tanggal lain, tunjuk batang 30 Desember di grafik selama masih dalam tujuh hari.

**Ucapkan:**

> "Owner langsung melihat kondisi toko: omzet, jumlah pesanan, pesanan yang perlu diproses, dan rating rata-rata. Grafik di
> bawahnya menunjukkan penjualan tujuh hari terakhir. Pada 30 Desember, omzet tercatat Rp979.000 dari lima pesanan."

### D.2 Manajemen produk — `/admin/produk` (50 detik)

- **Klik:** **Komposisi** pada Signature Cinnamon Roll → tutup tanpa menyimpan → tab **Opsi Custom Cake**.
- **Tampilkan:** kolom kategori, tipe, harga, takaran bahan, dan harga tambahan opsi.
- **Perhatikan:** kategori dipilih sebagai isian produk. **Aplikasi tidak memiliki halaman untuk menambah atau mengubah
  kategori**, jadi jangan menjanjikannya.

**Ucapkan:**

> "Di sini owner mengelola produk: foto, varian, harga, tipe, dan kategorinya. Kategori yang tersedia adalah Roti, Cake, Pastry,
> Cookies, dan Custom Cake.
>
> Tombol Komposisi menyimpan takaran bahan untuk setiap satu produk. Cinnamon Roll memakai tujuh bahan. Takaran inilah yang
> menjadi dasar produksi dan estimasi biaya yang akan kita lihat nanti.
>
> Pada tab Opsi Custom Cake, harga dasarnya Rp275.000. Ukuran 20 sentimeter menambah Rp120.000 dan 24 sentimeter menambah
> Rp260.000, sesuai dengan harga yang tadi dilihat pelanggan."

### D.3 Pengelolaan pesanan — `/admin/pesanan` (20 detik)

- **Klik:** menu **Pesanan**.
- **Tampilkan:** daftar yang sama dengan milik staf.
- **Perhatikan:** tidak perlu membuka detail lagi.

**Ucapkan:**

> "Owner memiliki seluruh hak akses staf, termasuk pengelolaan pesanan. Selanjutnya, kita mengikuti alur bahan baku dari
> pembelian sampai laporan."

### D.4 Pembelian dan supplier — `/admin/pembelian` (50 detik)

- **Klik:** tab **Supplier**, lalu tab **Purchase Order**.
- **Tampilkan:** satu supplier beserta daftar bahannya dan dua PO berstatus **Diterima**.
- **Perhatikan:** **PO ini data demonstrasi, bukan pembelian nyata.** Tidak ada pemesanan kepada Titan Baking.

**Ucapkan:**

> "Menu Pembelian menyimpan supplier beserta bahan yang dijualnya. Purchase order bergerak dari Draft, Dipesan, hingga Diterima.
>
> Di sini ada dua PO contoh: PO-261230-001 senilai Rp1.438.330 dan PO-261230-002 senilai Rp87.000. Keduanya saya buat untuk
> keperluan demonstrasi dan bukan transaksi nyata dengan supplier tersebut."

### D.5 Penerimaan bahan — detail PO (50 detik)

- **Klik:** **PO-261230-001**, gulir ke **Riwayat penerimaan**, kembali, lalu buka **PO-261230-002**.
- **Tampilkan:** jumlah dipesan, diterima, dan sisa; catatan PO telur.
- **Perhatikan:** catatan PO-261230-002 menyatakan bahwa harga telur adalah harga contoh.
- **Jangan menekan** "Koreksi" atau "Balik".

**Ucapkan:**

> "PO pertama berisi enam bahan dan seluruhnya sudah diterima, sehingga sisanya nol. Harganya mengacu pada harga eceran publik
> yang saya periksa pada 30 Desember 2026.
>
> PO kedua berisi 30 butir telur. Perlu saya sampaikan bahwa harga telur Rp2.900 per butir adalah harga contoh, bukan harga dari
> supplier.
>
> Jika terjadi kesalahan pencatatan, dokumen tidak dihapus. Sistem menyediakan Koreksi dan Balik, sehingga riwayatnya tetap
> dapat ditelusuri."

### D.6 Manajemen stok — `/admin/stok?tab=bahan` (50 detik)

- **Klik:** tab **Bahan Baku** → **Riwayat** pada **Telur ayam** → **Tutup**.
- **Tampilkan:** delapan bahan berstatus Aman dan riwayat mutasi telur.
- **Perhatikan:** riwayat telur menunjukkan 196 → 191 karena produksi, lalu 191 → 221 karena penerimaan.

**Ucapkan:**

> "Penerimaan tadi otomatis menambah stok bahan. Toko mencatat delapan bahan baku, dan semuanya berada di atas batas minimum.
>
> Riwayat telur memperlihatkan alasan setiap perubahan: produksi memakai lima butir, sehingga stok turun dari 196 menjadi 191.
> Setelah itu, penerimaan 30 butir menaikkannya menjadi 221. Setiap angka stok memiliki sumber yang jelas."

### D.7 Work Order dan produksi — `/admin/produksi` (1 menit)

- **Klik:** **WO-261230-001**.
- **Tampilkan:** rencana 30, hasil 30, dan tabel standar, aktual, serta selisih.
- **Perhatikan:** WO-261124-001 masih Draft dan tidak termasuk alur demo ini. Hasil produksi **tidak** menambah stok siap jual;
  keterangannya tertulis di halaman.
- **Jangan menekan** "Buat WO", "Koreksi", atau "Balik".

**Ucapkan:**

> "Work Order mencatat produksi satu produk pada satu tanggal. WO-261230-001 merencanakan 30 Cinnamon Roll dan mencatat hasil 30.
>
> Resep dibekukan ketika produksi dimulai, sehingga perubahan resep sesudahnya tidak mengubah catatan ini. Tabel ini
> membandingkan pemakaian standar dengan pemakaian aktual. Untuk telur, standarnya 4,5 butir, sedangkan yang dikeluarkan 5
> butir, sehingga selisihnya setengah butir.
>
> Sesuai aturan bisnis, hasil produksi hanya dicatat. Stok siap jual tetap diisi melalui rencana stok harian."

### D.8 Laporan penjualan (CR-05) — `/admin/laporan` (1 menit)

- **Klik:** menu **Laporan**, tab **Penjualan**, periode **Rentang**, isi **30 Des 2026 – 30 Des 2026**, lalu **Tampilkan**.
  Alamat langsung: `/admin/laporan?periode=rentang&dari=2026-12-30&sampai=2026-12-30`.
  Setelah itu ketik `cinnamon` pada kotak cari Produk Terlaris, lalu klik **Reset**.
- **Tampilkan:** kartu ringkasan, Produk Terlaris, Metode Pembayaran, serta Pickup & Delivery.
- **Perhatikan:** filter jenis cake hanya menyaring Produk Terlaris. Persentase dihitung dari **jumlah transaksi**, bukan nominal.

**Ucapkan:**

> "Laporan Penjualan menunjukkan omzet Rp979.000 dari lima transaksi, dengan rata-rata Rp195.800 per transaksi dan 18 produk
> terjual. Produk terlaris adalah Signature Cinnamon Roll sebanyak lima buah.
>
> Setiap transaksi memakai metode pembayaran yang berbeda, jadi masing-masing 20 persen. Tiga transaksi diambil di toko atau 60
> persen, dan dua diantar atau 40 persen.
>
> Owner dapat mencari jenis cake tertentu. Filter ini hanya menyaring produk terlaris, sedangkan ringkasan tetap menghitung
> seluruh transaksi."

### D.9 Laporan operasional (CR-04c) — tab Operasional (40 detik)

- **Klik:** tab **Operasional**, lalu gulir perlahan.
- **Tampilkan:** nilai pembelian dan penerimaan, mutasi stok, pemakaian bahan, serta rencana dan hasil.
- **Perhatikan:** nilai pembelian Rp1.525.330 adalah jumlah kedua PO. Nilai ini informasi, bukan pembukuan. Jangan mengurangkannya
  dari omzet sebagai laba.

**Ucapkan:**

> "Laporan Operasional merangkum alur yang baru kita lihat. Nilai pembelian kedua PO adalah Rp1.525.330, dan semuanya sudah
> diterima. Di bawahnya terdapat mutasi stok, pemakaian bahan, dan perbandingan rencana dengan hasil produksi, yaitu 30 banding
> 30."

### D.10 Estimasi biaya bahan harian (CR-05) — tab Operasional, bagian bawah (1 menit)

- **Klik:** gulir ke **Kebutuhan & Estimasi Biaya Bahan Harian**, lalu isi **Tanggal produksi** dengan **30 Desember 2026**.
- **Tampilkan:** total Rp242.796,48, tabel tujuh bahan, dan kolom sumber harga.
- **Perhatikan:** tanggal bagian ini **tidak** mengikuti periode laporan di atasnya. Label "harga contoh" tidak tampil di laporan,
  jadi **sampaikan secara lisan**.

**Ucapkan:**

> "Bagian terakhir menghitung estimasi biaya bahan untuk satu hari produksi. Sistem mengalikan rencana Work Order dengan resep,
> kemudian dengan harga satuan dari purchase order terakhir. Setiap harga menampilkan nomor PO sumbernya.
>
> Untuk 30 Cinnamon Roll, estimasi biaya bahannya Rp242.796,48. Telur dihitung 4,5 butir sesuai resep, bukan 5 butir yang
> dikeluarkan dari stok.
>
> Ada dua catatan. Pertama, harga telur Rp2.900 merupakan harga contoh untuk demonstrasi. Kedua, angka ini estimasi biaya bahan,
> bukan harga pokok produksi aktual, karena belum mencakup tenaga kerja, energi, kemasan, dan biaya lainnya."

---

## E. Data demonstrasi aktual

Seluruh angka diperiksa langsung di database dan aplikasi pada 30 Desember 2026.

### E.1 Lima transaksi pelanggan

| Pesanan | Isi | Pengambilan | Metode | Status | Total |
|---|---|---|---|---|---:|
| OVC-261230-001 | Signature Cinnamon Roll ×3 | Pickup | QRIS | Selesai | Rp96.000 |
| OVC-261230-002 | Almond Croissant ×2, Pain au Chocolat ×2 | Delivery | BCA Virtual Account | Selesai | Rp148.000 |
| OVC-261230-003 | Custom Celebration Cake ×1 (16 cm) | Pickup | OVO | Sedang Disiapkan | Rp275.000 |
| OVC-261230-004 | Sourdough Country Loaf ×1, Signature Cinnamon Roll ×2, Soft Milk Bun ×1 | Pickup | Bayar di Toko | Selesai | Rp171.000 |
| OVC-261230-005 | Chocolate Lava Cake ×2, Choco Chip Cookies Jar ×1, Red Velvet Slice ×3 | Delivery | ShopeePay | Selesai | Rp289.000 |
| **Total** | 18 produk | 3 pickup, 2 delivery | 5 metode | Semua lunas | **Rp979.000** |

### E.2 Pembelian dan produksi

| Dokumen | Isi | Status | Nilai atau hasil |
|---|---|---|---|
| PO-261230-001 | 6 bahan | Diterima penuh | Rp1.438.330 |
| PO-261230-002 | Telur 30 butir × Rp2.900 (harga contoh) | Diterima penuh | Rp87.000 |
| WO-261230-001 | Signature Cinnamon Roll | Selesai | Rencana 30, hasil 30 |

### E.3 Estimasi biaya bahan WO-261230-001

| Bahan | Kebutuhan resep | Harga satuan | Estimasi biaya | Dasar harga |
|---|---:|---:|---:|---|
| Tepung terigu protein tinggi | 2,1 kg | Rp14.500 | Rp30.450,00 | Harga eceran publik |
| Butter Prancis | 0,36 kg | Rp371.200 | Rp133.632,00 | Harga eceran publik |
| Gula pasir | 0,45 kg | Rp30.538 | Rp13.742,10 | Harga eceran publik |
| Telur ayam | 4,5 butir | Rp2.900 | Rp13.050,00 | **Harga contoh** |
| Susu UHT | 0,75 liter | Rp20.350 | Rp15.262,50 | Harga eceran publik |
| Ragi instan | 36 gram | Rp122,08 | Rp4.394,88 | Harga eceran publik |
| Cream cheese | 0,3 kg | Rp107.550 | Rp32.265,00 | Harga eceran publik |
| **Total** | | | **Rp242.796,48** | |

"Harga eceran publik" berarti harga di situs titanbaking.com yang diperiksa pada 30 Desember 2026, bukan bukti pembelian.

### E.4 Harga dasar Custom Cake (CR-06)

| Ukuran | Tambahan | Total |
|---|---:|---:|
| 16 cm | Rp0 | Rp275.000 |
| 20 cm | Rp120.000 | Rp395.000 |
| 24 cm | Rp260.000 | Rp535.000 |

Harga di atas memakai pilihan tanpa biaya tambahan: Bulat, Vanilla, dan Buttercream.

---

## F. Panduan pembicara

### F.1 Hal yang wajib disampaikan

- **Harga telur Rp2.900 per butir adalah harga contoh** dalam data demonstrasi, bukan harga pemasok.
- Kedua PO dan Work Order dibuat untuk demonstrasi, bukan pembelian atau produksi nyata.
- Rp242.796,48 adalah **estimasi biaya bahan**, bukan HPP aktual.
- Pembayaran online disimulasikan.

### F.2 Tombol yang tidak boleh ditekan

| Halaman | Hindari | Akibat |
|---|---|---|
| Custom Cake, langkah terakhir | Tambah ke keranjang | Menyimpan desain ke database |
| Masuk (Sesi 1) | Login dengan keranjang terisi | Menggabungkan keranjang ke akun |
| Detail pesanan | Ubah Status | Mengubah transaksi |
| Pembelian | Buat PO, Koreksi, Balik, Nonaktifkan | Mengubah data pembelian |
| Produksi | Buat WO, Koreksi, Balik | Mengubah data produksi |
| Stok | Simpan Stok, Catat Stok Masuk, Stock Opname | Mengubah stok |
| Produk | Simpan, Tambah, saklar aktif | Mengubah katalog |

### F.3 Jika demo tidak dilakukan pada 30 Desember 2026

- Pakai periode **Rentang 30 Des – 30 Des 2026** pada laporan, dan isi tanggal produksi 30 Desember pada estimasi biaya.
- Angka "hari ini" di Dashboard dan daftar terlaris di Beranda akan berbeda.
- Stok produk siap jual dicatat per tanggal. Periksa halaman Stok dan katalog sebelum tampil, karena produk ready dapat terlihat
  habis bila rencana hari itu belum diisi. Pengisian rencana stok mengubah data, jadi putuskan sebelum presentasi.
- Tanggal paling cepat pada Custom Cake ikut bergeser.

### F.4 Urutan halaman

| No. | Sesi | Alamat |
|---:|---|---|
| 1 | Customer | `/` |
| 2 | Customer | `/katalog` |
| 3 | Customer | `/produk/2` |
| 4 | Customer | `/custom-cake` |
| 5 | Customer | `/keranjang` → **Checkout** → `/masuk` |
| 6 | Staf | `/admin/login` → `/admin/pesanan` |
| 7 | Staf | `/admin/pesanan/OVC-261230-003` |
| 8 | Staf | `/admin/pesanan/OVC-261230-002` |
| 9 | Staf | `/admin/kalender` |
| 10 | Staf | `/admin/stok` |
| 11 | Owner | `/admin/login` → `/admin/dashboard` |
| 12 | Owner | `/admin/produk` dan `/admin/produk?tab=opsi` |
| 13 | Owner | `/admin/pesanan` |
| 14 | Owner | `/admin/pembelian?tab=supplier` dan `/admin/pembelian` |
| 15 | Owner | `/admin/pembelian?po=1` dan `/admin/pembelian?po=2` |
| 16 | Owner | `/admin/stok?tab=bahan` |
| 17 | Owner | `/admin/produksi` dan `/admin/produksi?wo=2` |
| 18 | Owner | `/admin/laporan?periode=rentang&dari=2026-12-30&sampai=2026-12-30` |
| 19 | Owner | `/admin/laporan?tab=operasional&periode=rentang&dari=2026-12-30&sampai=2026-12-30` |

### F.5 Pertanyaan yang mungkin muncul

**Mengapa hasil produksi tidak menambah stok siap jual?**
Aturan bisnis memisahkan keduanya. Work Order mencatat produksi dan pemakaian bahan, sedangkan stok siap jual diisi melalui rencana
stok harian.

**Apakah Rp242.796,48 dapat dipakai untuk menghitung laba?**
Belum. Angka itu hanya estimasi biaya bahan. HPP dan margin berada di luar ruang lingkup aplikasi.

**Apa yang terjadi bila suatu bahan belum memiliki harga?**
Laporan menandainya "Belum dapat dihitung" dan memberi status "Belum lengkap", tanpa mengarang angka pengganti.

**Bagaimana status pengujiannya?**
Rujuk `docs/TEST_CASES.md`. Dokumen itu mencatat hasil yang lulus sekaligus kegagalan dan keterbatasan yang diketahui, jadi jangan
menyatakan bahwa seluruh pengujian lulus tanpa pengecualian.

**Apakah pengelolaan kategori tersedia?**
Kategori dipilih saat mengelola produk dan dipakai untuk menyaring katalog. Halaman khusus untuk mengubah daftar kategori tidak ada.

### F.6 Jika waktu terbatas

Untuk menghemat sekitar 1 menit 40 detik, lewati B.2, C.4, dan D.3. Jangan melewati D.7 dan D.10 karena keduanya menunjukkan keterkaitan
resep, produksi, dan biaya.

---

## G. Penutupan (1,5 menit)

**Tampilkan:** Dashboard Owner atau Beranda.

**Ucapkan:**

> "Sebagai ringkasan, kita telah melihat tiga sisi Oven & Co.
>
> Pelanggan dapat menelusuri katalog, merancang custom cake dengan harga yang transparan, dan menyiapkan pesanan secara mandiri.
> Staf memproses pesanan, memantau jadwal, dan mengelola stok. Owner mengikuti pembelian, produksi, dan laporan dari satu tempat.
>
> Manfaat utamanya adalah data yang saling terhubung. Penerimaan bahan menambah stok, produksi mengurangi stok sesuai catatan
> pemakaian, dan harga dari purchase order menjadi dasar estimasi biaya bahan. Setiap perubahan stok dapat ditelusuri ke
> dokumennya.
>
> Prototipe ini masih memiliki batasan: pembayaran online disimulasikan, dan estimasi biaya bahan belum merupakan HPP aktual.
>
> Kesimpulannya, Oven & Co. mengubah pemesanan manual melalui WhatsApp menjadi proses digital yang terhubung, dari pesanan
> pelanggan sampai laporan owner. Terima kasih. Saya siap menjawab pertanyaan Bapak dan Ibu."
