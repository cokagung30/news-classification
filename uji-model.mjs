// Memastikan hitungan di web sama dengan model Python. Jalankan: npm test
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { tebakKategori } from './src/model.ts'

const baca = (nama) => JSON.parse(readFileSync(new URL(nama, import.meta.url), 'utf8'))
const model = baca('./public/model.json')

for (const { teks, peluang } of baca('./contoh-uji.json')) {
  const hasil = tebakKategori(model, teks)
  if (peluang === null) {
    assert.equal(hasil, null, teks)
    continue
  }
  for (const h of hasil) {
    assert.ok(Math.abs(h.peluang - peluang[model.kelas.indexOf(h.kategori)]) < 0.001, `${teks}: ${h.kategori}`)
  }
}
console.log('Hitungan di web sama dengan model Python')
