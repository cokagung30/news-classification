import { useEffect, useRef, useState, type ChangeEvent, type SubmitEvent } from 'react'
import writeExcelFile from 'write-excel-file/browser'
import { bacaJudulCsv } from './csv'
import { tebakKategori, type Model, type Tebakan } from './model'

// Di bawah batas ini model dianggap belum yakin (sama dengan penjelasan di notebook).
const BATAS_YAKIN = 0.5
const TIDAK_DIKENALI = 'Tidak dikenali'
const KUNCI_RIWAYAT = 'riwayat'
// shortcut: riwayat disimpan di localStorage peramban (maks. sekitar 5 MB), naikkan batas ini hanya jika pindah ke server
const MAKS_RIWAYAT = 500

type Prediksi = { waktu: number; judul: string; kategori: string; peluang: number | null }

const fokus =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-utama disabled:opacity-60'
const tombolUtama = `rounded bg-utama px-4 py-2 text-sm font-medium text-white hover:bg-utama-terang ${fokus}`
const tombolBiasa = `rounded border border-garis px-4 py-2 text-sm font-medium hover:bg-latar-redup ${fokus}`
const kotak = 'rounded-lg border border-garis p-6'
const judulBagian = 'mb-4 text-xl font-semibold tracking-tight'

const persen = (peluang: number | null) => (peluang === null ? '-' : `${Math.round(peluang * 100)}%`)

function prediksi(model: Model, judul: string): Prediksi {
  const teratas = tebakKategori(model, judul)?.[0]
  return { waktu: Date.now(), judul, kategori: teratas?.kategori ?? TIDAK_DIKENALI, peluang: teratas?.peluang ?? null }
}

function unduhExcel(daftar: Prediksi[], namaBerkas: string) {
  return writeExcelFile([
    ['Waktu', 'Judul', 'Kategori', 'Peluang (%)'],
    ...daftar.map((p) => [
      new Date(p.waktu).toLocaleString('id-ID'),
      p.judul,
      p.kategori,
      p.peluang === null ? null : Math.round(p.peluang * 100),
    ]),
  ]).toFile(namaBerkas)
}

export default function App() {
  const [model, setModel] = useState<Model | null>(null)
  const [gagalMuat, setGagalMuat] = useState(false)
  const [teks, setTeks] = useState('')
  const [hasil, setHasil] = useState<Tebakan[] | null>(null)
  const [galat, setGalat] = useState('')
  const [hasilCsv, setHasilCsv] = useState<Prediksi[] | null>(null)
  const [galatCsv, setGalatCsv] = useState('')
  const [riwayat, setRiwayat] = useState<Prediksi[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(KUNCI_RIWAYAT) ?? '[]')
    } catch {
      return []
    }
  })
  const kotakTeks = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    fetch('/model.json')
      .then((respons) => respons.json())
      .then(setModel)
      .catch(() => setGagalMuat(true))
  }, [])

  useEffect(() => localStorage.setItem(KUNCI_RIWAYAT, JSON.stringify(riwayat)), [riwayat])

  const catat = (baru: Prediksi[]) => setRiwayat((lama) => [...baru, ...lama].slice(0, MAKS_RIWAYAT))

  function analisis(e: SubmitEvent) {
    e.preventDefault()
    if (!model) return
    const tebakan = tebakKategori(model, teks)
    setHasil(tebakan && tebakan.slice(0, 3))
    setGalat(tebakan ? '' : 'Tidak ada kata yang dikenal model. Coba judul lain atau tambahkan isi berita.')
    if (tebakan) catat([{ waktu: Date.now(), judul: teks.trim(), kategori: tebakan[0].kategori, peluang: tebakan[0].peluang }])
  }

  function hapus() {
    setTeks('')
    setHasil(null)
    setGalat('')
    kotakTeks.current?.focus()
  }

  async function unggah(e: ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget
    const berkas = input.files?.[0]
    if (!berkas || !model) return
    const daftar = bacaJudulCsv(await berkas.text()).map((judul) => prediksi(model, judul))
    input.value = '' // supaya berkas yang sama bisa diunggah lagi
    setHasilCsv(daftar.length ? daftar : null)
    setGalatCsv(daftar.length ? '' : 'Tidak ada judul di berkas ini.')
    catat(daftar)
  }

  function hapusRiwayat() {
    if (confirm('Hapus semua riwayat prediksi?')) setRiwayat([])
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-8 text-teks">
      <header className="mb-8">
        <h1 className="mb-1 text-[28px] leading-9 font-bold tracking-tight sm:text-4xl sm:leading-11">NEWSCLASS</h1>
        <p className="text-[17px] leading-7 text-teks-redup">
          Klasifikasi kategori berita berbahasa Indonesia dengan TF-IDF dan Logistic Regression.
        </p>
        <nav aria-label="Bagian halaman" className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium text-utama">
          <a href="#dashboard" className={`hover:underline ${fokus}`}>Dashboard</a>
          <a href="#analisis" className={`hover:underline ${fokus}`}>Analisis</a>
          <a href="#upload" className={`hover:underline ${fokus}`}>Upload CSV</a>
          <a href="#riwayat" className={`hover:underline ${fokus}`}>Riwayat</a>
        </nav>
      </header>

      {gagalMuat && (
        <p role="alert" className="mb-8 rounded-lg border border-galat p-4 text-sm text-galat">
          Model gagal dimuat. Coba muat ulang halaman ini.
        </p>
      )}

      <section id="dashboard" aria-labelledby="judul-dashboard" className={`mb-10 ${kotak}`}>
        <h2 id="judul-dashboard" className={judulBagian}>Dashboard</h2>
        {model ? <Dashboard kelas={model.kelas} riwayat={riwayat} /> : <p className="text-sm text-teks-redup">Memuat model...</p>}
      </section>

      <section id="analisis" aria-labelledby="judul-analisis" className="mb-10">
        <h2 id="judul-analisis" className={judulBagian}>Analisis satu judul</h2>
        <form onSubmit={analisis} className="mb-6">
          <label htmlFor="teks" className="mb-1 block text-sm font-medium">
            Judul berita
          </label>
          <textarea
            id="teks"
            ref={kotakTeks}
            rows={3}
            required
            value={teks}
            onChange={(e) => setTeks(e.target.value)}
            aria-describedby="petunjuk"
            placeholder="Contoh: Timnas Indonesia menang 2-0 atas Vietnam"
            className={`w-full rounded border border-garis px-4 py-2 leading-6 placeholder:text-garis-tegas ${fokus}`}
          />
          <p id="petunjuk" className="mt-1 text-sm text-teks-redup">
            Boleh ditambah isi berita agar hasilnya lebih tepat.
          </p>
          <div className="mt-5 flex gap-2">
            <button type="submit" disabled={!model} className={tombolUtama}>
              {model || gagalMuat ? 'Analisis' : 'Memuat model...'}
            </button>
            <button type="button" onClick={hapus} className={tombolBiasa}>
              Hapus
            </button>
          </div>
        </form>
        <div aria-live="polite">
          {galat && <p className="rounded-lg border border-galat p-4 text-sm text-galat">{galat}</p>}
          {hasil && <Hasil hasil={hasil} />}
        </div>
      </section>

      <section id="upload" aria-labelledby="judul-upload" className="mb-10">
        <h2 id="judul-upload" className={judulBagian}>Upload CSV</h2>
        <label htmlFor="berkas" className="mb-1 block text-sm font-medium">
          Berkas CSV berisi beberapa judul berita
        </label>
        <input
          id="berkas"
          type="file"
          accept=".csv,.txt,text/csv,text/plain"
          disabled={!model}
          onChange={unggah}
          aria-describedby="petunjuk-berkas"
          className={`block w-full text-sm file:mr-4 file:rounded file:border-0 file:bg-utama file:px-4 file:py-2 file:font-medium file:text-white hover:file:bg-utama-terang ${fokus}`}
        />
        <p id="petunjuk-berkas" className="mt-1 mb-6 text-sm text-teks-redup">
          Pakai kolom bernama <code>judul</code>, atau tulis satu judul per baris.
        </p>
        <div aria-live="polite">
          {galatCsv && <p className="rounded-lg border border-galat p-4 text-sm text-galat">{galatCsv}</p>}
          {hasilCsv && (
            <div className={kotak}>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-teks-redup">{hasilCsv.length} judul diklasifikasikan</p>
                <button type="button" onClick={() => unduhExcel(hasilCsv, 'hasil-klasifikasi.xlsx')} className={tombolUtama}>
                  Unduh Excel
                </button>
              </div>
              <Tabel daftar={hasilCsv} />
            </div>
          )}
        </div>
      </section>

      <section id="riwayat" aria-labelledby="judul-riwayat">
        <h2 id="judul-riwayat" className={judulBagian}>Riwayat</h2>
        {riwayat.length === 0 ? (
          <p className="text-sm text-teks-redup">Belum ada prediksi.</p>
        ) : (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-teks-redup">
                {riwayat.length} prediksi terakhir (maksimal {MAKS_RIWAYAT}), tersimpan di peramban ini.
              </p>
              <div className="flex gap-2">
                <button type="button" onClick={() => unduhExcel(riwayat, 'riwayat-klasifikasi.xlsx')} className={tombolUtama}>
                  Unduh Excel
                </button>
                <button type="button" onClick={hapusRiwayat} className={tombolBiasa}>
                  Hapus riwayat
                </button>
              </div>
            </div>
            <Tabel daftar={riwayat} denganWaktu />
          </>
        )}
      </section>
    </main>
  )
}

function Dashboard({ kelas, riwayat }: { kelas: string[]; riwayat: Prediksi[] }) {
  const daftar = [...kelas, TIDAK_DIKENALI]
    .map((kategori) => ({ kategori, jumlah: riwayat.filter((p) => p.kategori === kategori).length }))
    .filter(({ kategori, jumlah }) => jumlah > 0 || kategori !== TIDAK_DIKENALI)
    .sort((a, b) => b.jumlah - a.jumlah)

  return (
    <>
      <dl className="mb-6 grid grid-cols-2 gap-4">
        <div>
          <dt className="text-xs font-medium text-teks-redup">Total prediksi</dt>
          <dd className="text-3xl font-semibold tracking-tight">{riwayat.length}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-teks-redup">Kategori</dt>
          <dd className="text-3xl font-semibold tracking-tight">{kelas.length}</dd>
        </div>
      </dl>
      <h3 className="mb-4 border-t border-garis pt-6 text-lg font-semibold">Jumlah prediksi per kategori</h3>
      <ul className="space-y-4">
        {daftar.map(({ kategori, jumlah }) => (
          <Batang key={kategori} label={kategori} nilai={jumlah} lebar={riwayat.length ? jumlah / riwayat.length : 0} />
        ))}
      </ul>
    </>
  )
}

function Batang({ label, nilai, lebar, utama }: { label: string; nilai: string | number; lebar: number; utama?: boolean }) {
  return (
    <li>
      <div className="mb-1 flex justify-between text-[15px]">
        <span>{label}</span>
        <span className="font-medium">{nilai}</span>
      </div>
      <div aria-hidden className="h-2 overflow-hidden rounded-full bg-latar-redup">
        <div className={`h-full rounded-full ${utama ? 'bg-utama' : 'bg-sekunder'}`} style={{ width: `${lebar * 100}%` }} />
      </div>
    </li>
  )
}

function Hasil({ hasil }: { hasil: Tebakan[] }) {
  return (
    <div className={kotak}>
      <p className="mb-1 text-xs font-medium text-teks-redup">Kategori berita</p>
      <p className="text-3xl font-semibold tracking-tight">{hasil[0].kategori}</p>

      <h3 className="mt-6 mb-4 border-t border-garis pt-6 text-lg font-semibold">Tiga kategori teratas</h3>
      <ul className="space-y-4">
        {hasil.map(({ kategori, peluang }, i) => (
          <Batang key={kategori} label={kategori} nilai={persen(peluang)} lebar={peluang} utama={i === 0} />
        ))}
      </ul>

      {hasil[0].peluang < BATAS_YAKIN && (
        <p className="mt-6 text-sm text-teks-redup">
          Model belum yakin, karena peluang tertingginya di bawah 50%.
        </p>
      )}
    </div>
  )
}

function Tabel({ daftar, denganWaktu }: { daftar: Prediksi[]; denganWaktu?: boolean }) {
  const sel = 'border-b border-garis px-3 py-2 text-left align-top'
  return (
    <div className="max-h-96 overflow-auto rounded border border-garis">
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-latar-redup">
          <tr>
            {denganWaktu && <th scope="col" className={`${sel} font-medium`}>Waktu</th>}
            <th scope="col" className={`${sel} font-medium`}>Judul</th>
            <th scope="col" className={`${sel} font-medium`}>Kategori</th>
            <th scope="col" className={`${sel} text-right font-medium`}>Peluang</th>
          </tr>
        </thead>
        <tbody>
          {daftar.map((p, i) => (
            <tr key={i}>
              {denganWaktu && (
                <td className={`${sel} whitespace-nowrap text-teks-redup`}>
                  {new Date(p.waktu).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}
                </td>
              )}
              <td className={`${sel} max-w-md`}>
                <span className="line-clamp-2">{p.judul}</span>
              </td>
              <td className={`${sel} whitespace-nowrap`}>{p.kategori}</td>
              <td className={`${sel} text-right`}>{persen(p.peluang)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
