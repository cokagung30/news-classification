# Klasifikasi Berita (aplikasi web)

Halaman React untuk mencoba model klasifikasi berita. Modelnya sudah ada di dalam aplikasi (`public/model.json`),
jadi Python tidak perlu dijalankan.

## Cara menjalankan

```bash
npm install      # cukup sekali
npm run dev
```

Buka alamat yang muncul, biasanya http://localhost:5173.

## Cara kerja

1. Halaman memuat `public/model.json`: daftar 40.000 kata, nilai IDF, dan bobot Logistic Regression untuk tiap kategori.
2. `src/model.ts` membersihkan teks, menghitung TF-IDF, lalu menghitung peluang tiap kategori langsung di peramban.
3. `src/App.tsx` menampilkan tiga kategori teratas.

## Memperbarui model

Setelah notebook dilatih ulang, jalankan di proyek `python/news-classification`:

```bash
python ekspor_model.py
```

Lalu jalankan `npm test` di folder ini untuk memastikan hitungan di web masih sama dengan model Python.

Rancangan tampilan dibuat dengan Google Stitch: https://stitch.withgoogle.com/projects/5239311636131951838
