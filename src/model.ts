// Model Logistic Regression dari notebook, dihitung langsung di peramban.
// public/model.json dibuat oleh ekspor_model.py di proyek python/news-classification.

export type Model = {
  kelas: string[]
  intersep: number[]
  stopword: string[]
  kata: Record<string, number[]> // kata -> [IDF, bobot tiap kelas]
}
export type Tebakan = { kategori: string; peluang: number }

// Harus sama dengan bersihkan_teks di notebook (bagian Anggota 3).
function bersihkanTeks(teks: string, stopword: string[]): string[] {
  return teks
    .toLowerCase()
    .replace(/https?:\/\/\S+|www\.\S+|<[^>]+>/g, ' ') // tautan dan tag HTML
    .replace(/\([\p{L}\p{N}_]+\/[\p{L}\p{N}_]+\)/gu, ' ') // inisial penulis, misalnya (abc/def)
    .split(/[^a-z]+/) // selain huruf a sampai z
    .filter((kata) => kata.length > 1 && !stopword.includes(kata))
}

/** Semua kategori, diurutkan dari peluang tertinggi. `null` jika tidak ada kata yang dikenal model. */
export function tebakKategori(model: Model, teks: string): Tebakan[] | null {
  const jumlah = new Map<string, number>()
  for (const kata of bersihkanTeks(teks, model.stopword)) {
    if (Object.hasOwn(model.kata, kata)) jumlah.set(kata, (jumlah.get(kata) ?? 0) + 1)
  }
  if (jumlah.size === 0) return null

  // TF-IDF: (1 + ln(jumlah kemunculan)) x IDF, lalu dibagi panjang vektornya.
  const skor = model.kelas.map(() => 0)
  let kuadrat = 0
  for (const [kata, n] of jumlah) {
    const [idf, ...bobot] = model.kata[kata]
    const nilai = (1 + Math.log(n)) * idf
    kuadrat += nilai * nilai
    bobot.forEach((b, i) => (skor[i] += nilai * b))
  }

  // Logistic Regression: skor tiap kelas diubah menjadi peluang dengan softmax.
  const pangkat = skor.map((s, i) => Math.exp(s / Math.sqrt(kuadrat) + model.intersep[i]))
  const total = pangkat.reduce((a, b) => a + b)
  return model.kelas
    .map((kategori, i) => ({ kategori, peluang: pangkat[i] / total }))
    .sort((a, b) => b.peluang - a.peluang)
}
