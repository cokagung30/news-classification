# NEWSCLASS: Klasifikasi Berita (aplikasi web)

Halaman React untuk mencoba model klasifikasi berita. Modelnya sudah ada di dalam aplikasi (`public/model.json`),
jadi Python tidak perlu dijalankan.

## Cara menjalankan

```bash
npm install      # cukup sekali
npm run dev
```

Buka alamat yang muncul, biasanya http://localhost:5173.

## Fitur

| Fitur | Fungsi |
|---|---|
| Input judul | Memasukkan satu judul berita |
| Analisis | Menjalankan prediksi model (Logistic Regression) dan menampilkan tiga kategori teratas |
| Upload CSV | Mengklasifikasikan banyak judul sekaligus (kolom `judul`, atau satu judul per baris) |
| Dashboard | Melihat jumlah prediksi per kategori |
| Riwayat | Melihat hasil prediksi sebelumnya (500 terakhir, tersimpan di peramban) |
| Export Excel | Mengunduh hasil klasifikasi sebagai berkas `.xlsx` |

## Langkah pengujian

1. Jalankan `npm run dev`, lalu buka website NEWSCLASS.
2. Lihat bagian **Dashboard** (awalnya 0 prediksi untuk 8 kategori).
3. Di **Analisis satu judul**, masukkan judul berita, misalnya `Timnas Indonesia menang 2-0 atas Vietnam`.
4. Klik **Analisis**.
5. Kategori dan tiga kategori teratas muncul. Dashboard dan Riwayat ikut bertambah.
6. Di **Upload CSV**, pilih berkas `contoh-judul.csv` (8 judul, satu untuk tiap kategori).
7. Hasil klasifikasi semua judul muncul dalam tabel.
8. Klik **Unduh Excel** untuk menyimpan `hasil-klasifikasi.xlsx`.

## Cara kerja

1. Halaman memuat `public/model.json`: daftar 40.000 kata, nilai IDF, dan bobot Logistic Regression untuk tiap kategori.
2. `src/model.ts` membersihkan teks, menghitung TF-IDF, lalu menghitung peluang tiap kategori langsung di peramban.
3. `src/csv.ts` membaca judul dari berkas CSV yang diunggah.
4. `src/App.tsx` menampilkan halaman, menyimpan riwayat di `localStorage`, dan membuat berkas Excel dengan `write-excel-file`.

## Memperbarui model

Setelah notebook dilatih ulang, jalankan di proyek `python/news-classification`:

```bash
python ekspor_model.py
```

Lalu jalankan `npm test` di folder ini untuk memastikan hitungan di web masih sama dengan model Python
(tes yang sama juga memeriksa pembaca CSV).

Rancangan tampilan dibuat dengan Google Stitch: https://stitch.withgoogle.com/projects/5239311636131951838
