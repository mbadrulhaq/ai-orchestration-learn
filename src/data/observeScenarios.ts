export interface ObserveScenario {
  id: string
  title: string
  description: string
  input: string
  inputLabel?: string
  runOptions?: {
    context?: 'chat' | 'email' | 'form' | 'booking' | 'social'
    leadAnswers?: string[]
    selectedSlotId?: string
    platform?: string
    scheduleDay?: string
  }
}

export const observeScenarios: Record<string, ObserveScenario[]> = {
  'chatbot-faq': [
    {
      id: 'faq',
      title: 'Jalur FAQ — Pertanyaan Harga',
      description: 'Pelanggan tanya harga → AI deteksi FAQ → jawab otomatis dari database.',
      input: 'Berapa harga serum vitamin C?',
      inputLabel: 'Pesan pelanggan',
    },
    {
      id: 'complaint',
      title: 'Jalur Komplain — Eskalasi',
      description: 'Pelanggan komplain → AI deteksi sentimen negatif → notif admin + balas empati.',
      input: 'Produk saya rusak saat sampai, saya kecewa!',
      inputLabel: 'Pesan pelanggan',
    },
    {
      id: 'booking',
      title: 'Jalur Booking — Penjadwalan',
      description: 'Permintaan konsultasi → AI cek slot → tawarkan jadwal.',
      input: 'Saya mau booking konsultasi skincare',
      inputLabel: 'Pesan pelanggan',
    },
  ],
  'email-auto': [
    {
      id: 'inquiry',
      title: 'Email Inquiry Produk',
      description: 'Email tanya katalog → AI klasifikasi → draft balasan + katalog.',
      input: 'Halo, saya tertarik katalog produk grosir. Bisa kirim price list?',
      inputLabel: 'Isi email',
      runOptions: { context: 'email' },
    },
    {
      id: 'complaint',
      title: 'Email Komplain',
      description: 'Email komplain → prioritas tinggi → buat tiket → draft empati.',
      input: 'Pesanan saya #1234 belum sampai sudah 2 minggu. Saya sangat kecewa!',
      inputLabel: 'Isi email',
      runOptions: { context: 'email' },
    },
    {
      id: 'partnership',
      title: 'Email Kemitraan',
      description: 'Proposal kerjasama → forward ke tim bisnis → acknowledgment otomatis.',
      input: 'Kami dari PT Maju ingin diskusi kemitraan distribusi.',
      inputLabel: 'Isi email',
      runOptions: { context: 'email' },
    },
  ],
  'lead-capture': [
    {
      id: 'hot-lead',
      title: 'Lead Panas — Skor 85',
      description: 'Budget besar + timeline cepat + tim besar → notif sales segera.',
      input: 'Budi Santoso — budi@perusahaan.com',
      inputLabel: 'Data form',
      runOptions: {
        context: 'form',
        leadAnswers: ['Budget Rp 50 juta', 'Implementasi bulan ini', 'Tim 15 orang'],
      },
    },
    {
      id: 'warm-lead',
      title: 'Lead Hangat — Nurture',
      description: 'Budget menengah → masuk email nurture sequence 7 hari.',
      input: 'Siti Rahayu — siti@startup.io',
      inputLabel: 'Data form',
      runOptions: {
        context: 'form',
        leadAnswers: ['Budget sekitar Rp 5 juta', 'Rencana 3 bulan lagi', 'Tim 5 orang'],
      },
    },
    {
      id: 'cold-lead',
      title: 'Lead Dingin — Edukasi',
      description: 'Budget kecil + timeline belum jelas → follow-up edukasi 30 hari.',
      input: 'Andi Wijaya — andi@gmail.com',
      inputLabel: 'Data form',
      runOptions: {
        context: 'form',
        leadAnswers: ['Belum ada budget khusus', 'Masih riset', 'Hanya saya sendiri'],
      },
    },
  ],
  scheduling: [
    {
      id: 'offer-slots',
      title: 'Tawarkan Slot Tersedia',
      description: 'Permintaan janji → AI cek kalender → tawarkan opsi jadwal.',
      input: 'Saya mau jadwalkan konsultasi bisnis',
      inputLabel: 'Permintaan',
      runOptions: { context: 'booking' },
    },
    {
      id: 'confirm-booking',
      title: 'Konfirmasi & Reminder',
      description: 'Pelanggan pilih slot → konfirmasi otomatis → reminder H-1 dijadwalkan.',
      input: 'Saya mau jadwalkan konsultasi bisnis',
      inputLabel: 'Permintaan',
      runOptions: { context: 'booking', selectedSlotId: '2' },
    },
  ],
  'social-content': [
    {
      id: 'product-post',
      title: 'Post Produk Baru',
      description: 'Brief produk → AI buat caption + hashtag → jadwal posting Instagram.',
      input: 'Serum Vitamin C 20ml, harga Rp 89.000, diskon 15% weekend, target wanita 25-35',
      inputLabel: 'Brief produk',
      runOptions: { context: 'social', platform: 'Instagram' },
    },
    {
      id: 'promo-post',
      title: 'Post Promo Flash Sale',
      description: 'Brief promo → AI buat caption urgency → jadwal multi-platform.',
      input: 'Flash sale 24 jam, diskon 30% semua moisturizer, gratis ongkir',
      inputLabel: 'Brief promo',
      runOptions: { context: 'social', platform: 'Instagram + TikTok' },
    },
    {
      id: 'tips-post',
      title: 'Post Edukasi / Tips',
      description: 'Topik edukasi → AI buat carousel caption → jadwal Rabu 19:00.',
      input: 'Tips skincare pagi hari untuk kulit berminyak, 5 langkah sederhana',
      inputLabel: 'Brief konten',
      runOptions: { context: 'social', platform: 'Instagram', scheduleDay: 'Rabu 19:00' },
    },
  ],
}

export function getObserveScenarios(moduleId: string): ObserveScenario[] {
  return observeScenarios[moduleId] ?? []
}
