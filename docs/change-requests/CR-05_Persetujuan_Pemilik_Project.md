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

## 2. Urutan persetujuan (18 Des 2026)

| Langkah | Isi | Hasil |
|---|---|---|
| Audit (hanya baca) | Laporan audit CR-05; tanpa perubahan file atau database | — |
| Keputusan awal & izin CP0 | Keputusan D-01 – D-07; hanya dokumentasi diizinkan | Dokumen v1.0 |
| Koreksi lingkup | Empat kebutuhan dosen: laporan penjualan (filter jenis cake pilih & ketik, best seller, persentase metode bayar termasuk OVO, pickup/delivery); dataset memakai MySQL yang ada; kebutuhan & biaya bahan harian dari resep, Work Order, harga pembelian yang ada; filter manual = mengetik kriteria. Batasan: tanpa HPP/margin, akuntansi, supplier/pembelian baru, peramalan, filter tambahan, pengelolaan harga, ekspor tambahan, perubahan CR-03/CR-04 | Dokumen v1.1 (lima pertanyaan terbuka) |
| Keputusan final | F-01 – F-08 menjawab seluruh pertanyaan terbuka (bagian 3); hanya penyelarasan dokumentasi diizinkan | Dokumen v1.2 |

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

## 4. Status implementasi

| CP | Status |
|---|---|
| CP0 | Dokumen v1.2 (18 Des 2026) — menunggu pemeriksaan Pemilik Project |
| CP1 – CP5 | Belum diizinkan |

## 5. Catatan

Arahan dosen dicatat sebagai konteks permintaan. Dokumen ini **tidak mengklaim** bahwa dosen menyetujui rincian CR-05.
