import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { tebakKategori, type Model, type Tebakan } from './model'

// Di bawah batas ini model dianggap belum yakin (sama dengan penjelasan di notebook).
const BATAS_YAKIN = 0.5

const fokus =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-utama disabled:opacity-60'

export default function App() {
  const [model, setModel] = useState<Model | null>(null)
  const [gagalMuat, setGagalMuat] = useState(false)
  const [teks, setTeks] = useState('')
  const [hasil, setHasil] = useState<Tebakan[] | null>(null)
  const [galat, setGalat] = useState('')
  const kotakTeks = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    fetch('/model.json')
      .then((respons) => respons.json())
      .then(setModel)
      .catch(() => setGagalMuat(true))
  }, [])

  function tebak(e: SubmitEvent) {
    e.preventDefault()
    if (!model) return
    const tebakan = tebakKategori(model, teks)
    setHasil(tebakan && tebakan.slice(0, 3))
    setGalat(tebakan ? '' : 'Tidak ada kata yang dikenal model. Coba tempel judul dan isi berita.')
  }

  function hapus() {
    setTeks('')
    setHasil(null)
    setGalat('')
    kotakTeks.current?.focus()
  }

  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-8 text-teks">
      <header className="mb-8">
        <h1 className="mb-1 text-[28px] leading-9 font-bold tracking-tight sm:text-4xl sm:leading-11">
          Klasifikasi Berita
        </h1>
        <p className="text-[17px] leading-7 text-teks-redup">
          Tempel judul dan isi berita, lalu model menebak kategorinya.
        </p>
      </header>

      <form onSubmit={tebak} className="mb-8">
        <label htmlFor="teks" className="mb-1 block text-sm font-medium">
          Teks berita
        </label>
        <textarea
          id="teks"
          ref={kotakTeks}
          rows={8}
          required
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          aria-describedby="petunjuk"
          placeholder="Tempel judul dan isi berita di sini..."
          className={`w-full rounded border border-garis px-4 py-2 leading-6 placeholder:text-garis-tegas ${fokus}`}
        />
        <p id="petunjuk" className="mt-1 text-sm text-teks-redup">
          Hasil lebih tepat jika judul dan isi ditempel bersama.
        </p>
        <div className="mt-5 flex gap-2">
          <button
            type="submit"
            disabled={!model}
            className={`rounded bg-utama px-4 py-2 text-sm font-medium text-white hover:bg-utama-terang ${fokus}`}
          >
            {model || gagalMuat ? 'Tebak kategori' : 'Memuat model...'}
          </button>
          <button
            type="button"
            onClick={hapus}
            className={`rounded border border-garis px-4 py-2 text-sm font-medium hover:bg-latar-redup ${fokus}`}
          >
            Hapus
          </button>
        </div>
      </form>

      <div aria-live="polite">
        {gagalMuat && (
          <p className="rounded-lg border border-galat p-4 text-sm text-galat">
            Model gagal dimuat. Coba muat ulang halaman ini.
          </p>
        )}
        {galat && <p className="rounded-lg border border-galat p-4 text-sm text-galat">{galat}</p>}
        {hasil && <Hasil hasil={hasil} />}
      </div>
    </main>
  )
}

function Hasil({ hasil }: { hasil: Tebakan[] }) {
  return (
    <section className="rounded-lg border border-garis p-6">
      <p className="mb-1 text-xs font-medium text-teks-redup">Tebakan model</p>
      <p className="text-3xl font-semibold tracking-tight">{hasil[0].kategori}</p>

      <h2 className="mt-6 mb-4 border-t border-garis pt-6 text-lg font-semibold">Tiga kategori teratas</h2>
      <ul className="space-y-4">
        {hasil.map(({ kategori, peluang }, i) => {
          const persen = `${Math.round(peluang * 100)}%`
          return (
            <li key={kategori}>
              <div className="mb-1 flex justify-between text-[15px]">
                <span>{kategori}</span>
                <span className="font-medium">{persen}</span>
              </div>
              <div aria-hidden className="h-2 overflow-hidden rounded-full bg-latar-redup">
                <div
                  className={`h-full rounded-full ${i === 0 ? 'bg-utama' : 'bg-sekunder'}`}
                  style={{ width: persen }}
                />
              </div>
            </li>
          )
        })}
      </ul>

      {hasil[0].peluang < BATAS_YAKIN && (
        <p className="mt-6 text-sm text-teks-redup">
          Model belum yakin, karena peluang tertingginya di bawah 50%.
        </p>
      )}
    </section>
  )
}
