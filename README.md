# Z01-BUKU-ERM

Aplikasi **Buku Rekam Medis Elektronik (ERM)** berbasis Node.js untuk **Klinik Pratama BNNK Ciamis**.

## Fitur Utama
- **Master Data Pasien:** No. RM otomatis/manual, NIK, identitas, golongan darah, dan penanda alergi.
- **Catatan Kunjungan (SOAP):** Keluhan Utama (S), Tanda Vital (TD, Nadi, Suhu, RR, BB, TB) & Pemeriksaan Fisik (O), Diagnosa ICD-10 (A), serta Terapi/Tindakan (P).
- **Cetak Rekam Medis:** Tampilan cetak rapi langsung dari browser.
- **Backup & Restore:** Ekspor dan impor data pasien/kunjungan dalam format JSON (`data/` tidak ikut ter-push ke GitHub demi privasi data pasien).
- **Auto-Update GitHub:** Otomatis menarik pembaruan (`git pull --ff-only`) saat `run.bat` dijalankan atau lewat tombol **Update** di aplikasi.

## Cara Menjalankan (Windows)
1. Pastikan **Node.js** sudah terpasang.
2. Klik dua kali **`run.bat`** — server berjalan secara *hidden* (tanpa jendela CMD terbuka) dan otomatis membuka `http://127.0.0.1:3697` di browser.
3. Untuk menghentikan server di *background*, jalankan **`stop.bat`**.
