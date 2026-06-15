import type { Intent } from '@/types'
import { delay } from '@/lib/utils'

const FAQ_RESPONSES: Record<string, string> = {
  harga: 'Harga produk kami mulai dari Rp 89.000. Paket bundling 3 item diskon 15%. Gratis ongkir untuk pembelian di atas Rp 200.000.',
  produk: 'Kami menjual rangkaian skincare alami: facial wash, toner, serum vitamin C, dan moisturizer. Semua halal dan BPOM.',
  pengiriman: 'Pengiriman 1-3 hari kerja via JNE/J&T. Area Jabodetabek bisa same-day delivery.',
  garansi: 'Garansi 7 hari uang kembali jika produk rusak atau tidak sesuai. Hubungi CS dengan foto bukti.',
  default: 'Terima kasih atas pertanyaan Anda! Tim kami akan segera membantu. Untuk info cepat, cek FAQ di website kami.',
}

const EMAIL_RESPONSES: Record<string, string> = {
  inquiry: 'Terima kasih atas minat Anda terhadap produk kami. Berikut katalog lengkap dan harga grosir. Apakah Anda ingin jadwalkan demo?',
  complaint: 'Mohon maaf atas ketidaknyamanan ini. Kami prioritaskan tiket Anda #TKT-2847. Tim kami akan hubungi dalam 2 jam kerja.',
  partnership: 'Terima kasih proposal kemitraannya. Tim bisnis kami akan review dan balas dalam 3 hari kerja.',
  default: 'Terima kasih email Anda. Kami akan membalas dalam 1x24 jam kerja.',
}

const LEAD_QUESTIONS = [
  'Berapa budget yang Anda siapkan untuk solusi ini?',
  'Kapan rencana implementasi yang diinginkan?',
  'Berapa jumlah tim yang akan menggunakan sistem ini?',
]

export function classifyIntent(input: string, context: 'chat' | 'email' | 'form' | 'booking' = 'chat'): Intent {
  const text = input.toLowerCase()

  if (context === 'email') {
    if (/komplain|rusak|kecewa|refund|gagal|buruk/.test(text)) return 'email_complaint'
    if (/kerjasama|partnership|mitra|kolaborasi|reseller/.test(text)) return 'email_partnership'
    if (/harga|produk|katalog|order|pesan|info/.test(text)) return 'email_inquiry'
    return 'general'
  }

  if (context === 'booking') {
    if (/janji|booking|jadwal|konsultasi|demo|meet|rapat/.test(text)) return 'booking'
    return 'general'
  }

  if (context === 'form') {
    if (/budget|anggaran|tim|implementasi|deadline/.test(text)) return 'lead'
    return 'general'
  }

  if (/komplain|rusak|kecewa|marah|refund|gagal|buruk|lambat/.test(text)) return 'complaint'
  if (/booking|janji|jadwal|konsultasi|demo|meet/.test(text)) return 'booking'
  if (/harga|berapa|biaya|diskon|promo|mahal|murah/.test(text)) return 'pricing'
  if (/produk|katalog|stok|varian|spesifikasi|kandungan|pengiriman|ongkir|garansi/.test(text)) return 'faq'
  return 'general'
}

export function scoreLead(answers: string[]): { score: number; label: string; reason: string } {
  let score = 0
  const reasons: string[] = []

  const budget = answers[0]?.toLowerCase() ?? ''
  if (/juta|million|50|100|200|500/.test(budget)) {
    score += 40
    reasons.push('Budget memadai')
  } else if (/500|300|200/.test(budget)) {
    score += 25
    reasons.push('Budget menengah')
  } else {
    score += 10
    reasons.push('Budget perlu dikonfirmasi')
  }

  const timeline = answers[1]?.toLowerCase() ?? ''
  if (/minggu|bulan ini|segera|urgent|asap/.test(timeline)) {
    score += 35
    reasons.push('Timeline cepat — lead panas')
  } else if (/bulan|quarter/.test(timeline)) {
    score += 20
    reasons.push('Timeline moderat')
  } else {
    score += 5
    reasons.push('Timeline belum jelas')
  }

  const team = answers[2]?.toLowerCase() ?? ''
  const teamNum = parseInt(team.match(/\d+/)?.[0] ?? '0')
  if (teamNum >= 10) {
    score += 25
    reasons.push('Tim besar — potensi enterprise')
  } else if (teamNum >= 3) {
    score += 15
    reasons.push('Tim menengah')
  } else {
    score += 8
    reasons.push('Tim kecil / individu')
  }

  const label = score >= 70 ? 'Lead Panas 🔥' : score >= 40 ? 'Lead Hangat' : 'Lead Dingin'
  return { score: Math.min(score, 100), label, reason: reasons.join('. ') }
}

export async function mockAIRespond(
  input: string,
  intent: Intent,
  context: 'chat' | 'email' | 'form' | 'booking' = 'chat'
): Promise<string> {
  await delay(800 + Math.random() * 700)
  const text = input.toLowerCase()

  if (context === 'email') {
    if (intent === 'email_complaint') return EMAIL_RESPONSES.complaint
    if (intent === 'email_partnership') return EMAIL_RESPONSES.partnership
    if (intent === 'email_inquiry') return EMAIL_RESPONSES.inquiry
    return EMAIL_RESPONSES.default
  }

  if (intent === 'complaint') {
    return 'Mohon maaf atas pengalaman Anda. Saya sudah buat tiket #TKT-2847 dan tim kami akan hubungi dalam 2 jam. Apakah ada detail tambahan yang perlu kami ketahui?'
  }

  if (intent === 'booking') {
    return 'Baik! Saya cek jadwal tersedia: Selasa 10:00, Rabu 14:00, atau Kamis 09:00. Slot mana yang paling cocok untuk Anda?'
  }

  if (intent === 'pricing' || /harga|berapa|biaya/.test(text)) {
    return FAQ_RESPONSES.harga
  }

  if (intent === 'faq') {
    if (/pengiriman|ongkir|kirim/.test(text)) return FAQ_RESPONSES.pengiriman
    if (/garansi|retur|tukar/.test(text)) return FAQ_RESPONSES.garansi
    if (/produk|katalog|varian/.test(text)) return FAQ_RESPONSES.produk
    return FAQ_RESPONSES.default
  }

  return 'Terima kasih pesan Anda! Saya hubungkan ke tim customer service kami. Mohon tunggu sebentar, biasanya merespons dalam 5 menit.'
}

export function getNextLeadQuestion(index: number): string | null {
  return LEAD_QUESTIONS[index] ?? null
}

export const AVAILABLE_SLOTS = [
  { id: '1', day: 'Selasa', date: '17 Jun 2025', time: '10:00', available: true },
  { id: '2', day: 'Rabu', date: '18 Jun 2025', time: '14:00', available: true },
  { id: '3', day: 'Kamis', date: '19 Jun 2025', time: '09:00', available: true },
  { id: '4', day: 'Jumat', date: '20 Jun 2025', time: '11:00', available: false },
]

export function explainIntent(intent: Intent): string {
  const explanations: Record<Intent, string> = {
    faq: 'Pertanyaan masuk kategori FAQ — AI bisa jawab otomatis dari database tanpa perlu manusia.',
    complaint: 'Terdeteksi komplain — AI merespons empati dulu, lalu eskalasi ke admin dengan tiket.',
    booking: 'Permintaan penjadwalan — AI cek slot tersedia dan konfirmasi ke pelanggan.',
    pricing: 'Pertanyaan harga — termasuk FAQ, AI ambil data harga dari database produk.',
    general: 'Pertanyaan umum — tidak cocok FAQ otomatis, perlu eskalasi ke manusia.',
    lead: 'Jawaban kualifikasi lead — AI gunakan untuk scoring calon pelanggan.',
    email_inquiry: 'Email inquiry produk — AI draft balasan dengan katalog dan tawaran demo.',
    email_complaint: 'Email komplain — AI draft balasan empati + buat tiket prioritas.',
    email_partnership: 'Email kemitraan — AI forward ke tim bisnis dengan draft acknowledgment.',
    social_product: 'Konten produk — AI highlight fitur, manfaat, dan harga dengan CTA beli.',
    social_promo: 'Konten promo — AI buat urgency, countdown, dan penawaran terbatas.',
    social_education: 'Konten edukasi — AI susun tips bernilai untuk bangun trust audience.',
    wa_new_user: 'Pelanggan baru atau tanpa intent spesifik — kirim menu selamat datang.',
    wa_order_status: 'Pelanggan tanya status pesanan — AI cek database order dan kirim update.',
    wa_product_inquiry: 'Pertanyaan produk/harga — kirim katalog ringkas dengan CTA beli.',
    wa_complaint: 'Terdeteksi sentimen negatif — empati, buat tiket, notif CS prioritas.',
    wa_escalate: 'Pelanggan minta CS manusia — eskalasi dengan forward riwayat chat.',
  }
  return explanations[intent]
}

export type WAIntent = 'wa_new_user' | 'wa_order_status' | 'wa_product_inquiry' | 'wa_complaint' | 'wa_escalate'

const WA_RESPONSES: Record<WAIntent, string> = {
  wa_new_user: 'Halo! Selamat datang di Toko Skincare 🌿\n\nSaya adalah asisten virtual yang siap membantu 24/7. Silakan pilih menu yang Anda butuhkan:\n\n1️⃣ Cek Status Pesanan\n2️⃣ Info Produk & Harga\n3️⃣ Sampaikan Keluhan\n4️⃣ Bicara dengan CS Manusia',
  wa_order_status: '🔍 Saya cek status pesanan Anda...\n\nPesanan #ORD-1234 ✅\n📦 Status: Sedang dikemas\n🚚 Estimasi kirim: Besok (JNE REG)\n📍 No. Resi: JNE123456789\n\nAda yang ingin ditanyakan lagi?',
  wa_product_inquiry: '✨ Produk unggulan kami:\n\n🌟 Serum Vitamin C 20ml — Rp 89.000\n💧 Moisturizer Hyaluronic — Rp 125.000\n🌿 Facial Wash Gentle — Rp 65.000\n\nSemua produk BPOM & Halal.\nMau info lebih detail produk mana?',
  wa_complaint: 'Mohon maaf atas ketidaknyamanan yang Anda alami 🙏\n\nKeluhan Anda telah kami catat dengan nomor tiket #TKT-8823.\nTim CS kami akan menghubungi Anda dalam max 2 jam kerja.\n\nApakah ada hal lain yang bisa kami bantu?',
  wa_escalate: 'Baik, saya hubungkan Anda dengan CS manusia kami 👤\n\nMohon tunggu sebentar...\n⏱️ Estimasi tunggu: 2-5 menit\n\nRiwayat chat ini sudah diteruskan ke CS kami agar Anda tidak perlu mengulang cerita.',
}

export function classifyWAIntent(input: string): WAIntent {
  const text = input.toLowerCase()
  if (/halo|hai|hi|selamat|baru|pertama|mulai|start/.test(text)) return 'wa_new_user'
  if (/pesanan|order|status|resi|pengiriman|tracking|nomor|#/.test(text)) return 'wa_order_status'
  if (/produk|harga|info|katalog|stok|beli|mau|varian|spesifikasi/.test(text)) return 'wa_product_inquiry'
  if (/komplain|rusak|kecewa|marah|refund|salah|tidak sesuai|buruk/.test(text)) return 'wa_complaint'
  if (/manusia|cs|admin|orang|staff|operator|bicara langsung/.test(text)) return 'wa_escalate'
  return 'wa_new_user'
}

export async function mockWARespond(intent: WAIntent): Promise<string> {
  await delay(700 + Math.random() * 600)
  return WA_RESPONSES[intent]
}

export function explainWAIntent(intent: WAIntent): string {
  const map: Record<WAIntent, string> = {
    wa_new_user: 'Pelanggan baru atau tidak ada intent spesifik — kirim menu selamat datang.',
    wa_order_status: 'Pelanggan tanya status pesanan — AI cek database order dan kirim update.',
    wa_product_inquiry: 'Pertanyaan produk/harga — kirim katalog ringkas dengan CTA beli.',
    wa_complaint: 'Terdeteksi sentimen negatif — empati, buat tiket, notif CS prioritas.',
    wa_escalate: 'Pelanggan minta CS manusia — eskalasi dengan forward riwayat chat.',
  }
  return map[intent]
}

export function classifySocialContent(input: string): Intent {
  const text = input.toLowerCase()
  if (/flash|diskon|promo|sale|gratis|hemat|murah|%\s*off/.test(text)) return 'social_promo'
  if (/tips|cara|edukasi|tutorial|langkah|panduan|rahasia/.test(text)) return 'social_education'
  return 'social_product'
}

export interface SocialContentResult {
  caption: string
  hashtags: string
  contentType: Intent
}

export async function generateSocialContent(input: string, contentType: Intent): Promise<SocialContentResult> {
  await delay(800 + Math.random() * 500)

  if (contentType === 'social_promo') {
    return {
      contentType,
      caption: `🔥 FLASH SALE 24 JAM!\n\n${input.split(',')[0] ?? 'Produk pilihan'} — diskon spesial hanya hari ini!\n\n✨ Stok terbatas\n🚚 Gratis ongkir\n⏰ Buruan sebelum kehabisan!\n\n👇 Order sekarang via link di bio`,
      hashtags: '#FlashSale #DiskonHariIni #SkincareMurah #PromoSkincare #BeautyDeals #GratisOngkir #LimitedOffer',
    }
  }

  if (contentType === 'social_education') {
    return {
      contentType,
      caption: `💡 ${input.split(',')[0] ?? 'Tips skincare'}!\n\nSwipe untuk lihat langkah-langkahnya 👉\n\nKulit sehat dimulai dari rutinitas yang konsisten. Simpan post ini biar gampang diingat!\n\nAda pertanyaan? Drop di komen 💬`,
      hashtags: '#SkincareTips #KulitSehat #BeautyEducation #SkincareRoutine #TipsKecantikan #SkincareIndonesia',
    }
  }

  return {
    contentType: 'social_product',
    caption: `✨ ${input.split(',')[0] ?? 'Produk baru'}!\n\nRahasia kulit glowing yang kamu tunggu-tunggu 🌟\n\n✅ Formula ringan & cepat meresap\n✅ Hasil terlihat dalam 2 minggu\n✅ Halal & BPOM\n\nTap ❤️ kalau mau cobain! Link order di bio 👆`,
    hashtags: '#Skincare #SerumVitaminC #KulitGlowing #BeautyProduct #SkincareAddict #ProdukLokal #SelfCare',
  }
}
