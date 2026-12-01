# Katalog Harga MPM Parts

Website katalog harga berbasis GitHub Pages. Data awal diambil dari file Excel `PRICE LIST MPM - UPDATE (EXCELL).xlsx` (3.849 baris barang). Pencarian tidak memakai barcode: Nama Barang, Type, dan Merk. Keranjang mendukung perubahan jumlah dan pembuatan formulir order melalui dialog cetak browser (pilih **Save as PDF**).

## Isi folder
- `index.html`, `style.css`, `app.js` — website.
- `products.json` — data awal dari Excel.
- `price-list-mpm.csv` — salinan data dalam format spreadsheet/CSV untuk diimpor ke Google Sheets.
- `config.js` — tempat URL CSV Google Sheets.
- `assets/` — dua gambar MPM yang Anda unggah.

## Menghubungkan Google Sheets
1. Buat Google Spreadsheet baru.
2. Impor file `price-list-mpm.csv` ke spreadsheet tersebut. Pastikan baris pertama tetap: `NAMA BARANG`, `TYPE`, `MERK`, `HARGA`.
3. Di Google Sheets pilih **File → Share → Publish to web**.
4. Pilih sheet yang berisi price list, format **Comma-separated values (.csv)**, lalu klik **Publish** dan salin URL CSV.
5. Buka `config.js`, isi URL tadi pada `SHEET_CSV_URL`, contoh:
   ```js
   window.MPM_CONFIG = {
     SHEET_CSV_URL: 'TEMPEL_URL_CSV_GOOGLE_SHEETS_DI_SINI'
   };
   ```
6. Commit dan push semua file ke repository GitHub. Jika sudah diaktifkan, buka **Settings → Pages → Deploy from a branch → main → /(root)**.
7. Setelah deploy, website membaca data dari Google Sheets. Perubahan data spreadsheet akan tampil saat halaman dimuat ulang.

**Catatan akses:** Publish to web membuat data price list dapat dibaca publik oleh siapa pun yang memiliki tautan/akses ke halaman. Jangan letakkan data rahasia pada sheet tersebut. Website ini hanya membaca spreadsheet; perubahan harga dilakukan di Google Sheets, bukan dari website.

## Update data awal
Jika belum memakai Google Sheets, ganti `products.json` dan `price-list-mpm.csv` dengan ekspor terbaru. Website otomatis menggunakan `products.json` jika `SHEET_CSV_URL` kosong.

## Membuat PDF
Tambahkan barang ke keranjang, atur qty, lalu tekan **Buat Pesanan PDF**. Di jendela cetak pilih **Save as PDF**. Jika jendela tidak muncul, izinkan pop-up untuk situs GitHub Pages tersebut.

## Catatan
Website ini tidak memiliki login atau transaksi pembayaran. Total pesanan dihitung dari harga pada price list dan kuantitas yang dipilih.
