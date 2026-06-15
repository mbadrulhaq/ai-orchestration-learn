import type { ModuleDefinition } from '@/types'

export const modules: ModuleDefinition[] = [
  {
    id: 'chatbot-faq',
    title: 'Chatbot FAQ',
    subtitle: 'Jawab pelanggan 24/7 otomatis',
    description: 'Pelajari cara membuat chatbot yang menjawab pertanyaan rutin, menangani komplain, dan eskalasi ke manusia saat diperlukan.',
    icon: 'MessageCircle',
    businessExample: 'Toko skincare online dengan 200+ pertanyaan/hari tentang harga, pengiriman, dan garansi.',
    workflowTemplateId: 'chatbot-faq',
    sampleInputs: [
      'Berapa harga serum vitamin C?',
      'Produk saya rusak saat sampai, saya kecewa!',
      'Saya mau booking konsultasi skincare',
      'Apakah bisa COD?',
    ],
    lessons: [
      {
        title: 'Apa itu Orkestrasi Chatbot?',
        content: 'Chatbot biasa hanya jawab semua pertanyaan dengan AI. Orkestrasi chatbot lebih pintar: ia tentukan dulu jenis pertanyaan, pilih jalur yang tepat, dan hanya eskalasi ke manusia saat benar-benar perlu.',
        example: 'Pertanyaan "Berapa harga?" → AI jawab otomatis dari FAQ. Komplain "Produk rusak!" → AI empati + notif admin.',
        tip: '80% pertanyaan bisnis adalah pertanyaan berulang — FAQ otomatis menghemat 5+ jam/hari.',
      },
      {
        title: 'Blok 1: Trigger (Pemicu)',
        content: 'Trigger adalah event yang memulai workflow. Untuk chatbot, trigger-nya adalah setiap pesan masuk dari pelanggan via WhatsApp, website chat, atau Instagram DM.',
        example: 'Pelanggan ketik "Harga produk X?" → trigger aktif → workflow mulai jalan.',
      },
      {
        title: 'Blok 2: AI Klasifikasi Intent',
        content: 'Langkah AI pertama: pahami maksud pelanggan. Apakah FAQ? Komplain? Booking? Pertanyaan umum? Klasifikasi ini menentukan jalur selanjutnya.',
        example: '"Produk rusak" → intent: complaint. "Berapa ongkir?" → intent: faq.',
        tip: 'Intent classification adalah fondasi semua workflow bisnis — sama dipakai di email, form, dan chat.',
      },
      {
        title: 'Blok 3: Kondisi & Cabang',
        content: 'Kondisi (if/else) memisahkan alur. IF FAQ → jawab otomatis. IF komplain → eskalasi. IF booking → cek jadwal. Tanpa kondisi, AI akan salah tangani kasus sensitif.',
        example: 'Komplain dijawab template FAQ = pelanggan makin marah. Kondisi mencegah ini.',
      },
      {
        title: 'Blok 4: Aksi & Memori',
        content: 'Aksi adalah langkah akhir: kirim balasan, notif admin, buat tiket. Memori menyimpan konteks percakapan agar AI ingat riwayat pelanggan di interaksi berikutnya.',
        example: 'Setelah komplain, memori simpan tiket #2847 — AI ingat saat pelanggan follow-up.',
      },
    ],
  },
  {
    id: 'email-auto',
    title: 'Email Otomatis',
    subtitle: 'Balas inquiry & komplain dengan AI',
    description: 'Otomasi balasan email: AI klasifikasi, draft respons profesional, dan routing ke tim yang tepat.',
    icon: 'Mail',
    businessExample: 'Jasa konsultasi bisnis menerima 50+ email/hari: inquiry, komplain, dan proposal kemitraan.',
    workflowTemplateId: 'email-auto',
    sampleInputs: [
      'Halo, saya tertarik katalog produk grosir. Bisa kirim price list?',
      'Pesanan saya #1234 belum sampai sudah 2 minggu. Saya sangat kecewa!',
      'Kami dari PT Maju ingin diskusi kemitraan distribusi.',
    ],
    lessons: [
      {
        title: 'Mengapa Email Perlu Orkestrasi?',
        content: 'Email bisnis bukan sekadar balas satu per satu. Setiap email punya urgensi dan tim tujuan berbeda. Orkestrasi memastikan email sampai ke orang yang tepat dengan draft yang tepat.',
        example: 'Komplain → draft empati + tiket CS. Inquiry → draft + katalog. Kemitraan → forward sales.',
      },
      {
        title: 'Klasifikasi Email dengan AI',
        content: 'AI baca subjek dan isi email, lalu kategorikan: inquiry produk, komplain, kemitraan, atau spam. Kategori menentukan template balasan dan prioritas.',
        tip: 'Komplain harus diprioritaskan — SLA balasan maksimal 2 jam.',
      },
      {
        title: 'Draft Otomatis + Human Review',
        content: 'AI buat draft balasan profesional. Untuk inquiry rutin, bisa kirim otomatis. Untuk komplain dan kemitraan, admin review dulu sebelum kirim.',
        example: 'Workflow: AI draft → admin review 30 detik → kirim. Lebih cepat dari tulis manual 10 menit.',
      },
      {
        title: 'Routing ke Tim yang Tepat',
        content: 'Tidak semua email ditangani satu orang. Orkestrasi route: inquiry ke sales, komplain ke CS, kemitraan ke business development.',
      },
    ],
  },
  {
    id: 'lead-capture',
    title: 'Lead Capture',
    subtitle: 'Filter calon pelanggan serius',
    description: 'AI tanya pertanyaan kualifikasi, skor lead, dan notifikasi sales untuk lead panas.',
    icon: 'UserPlus',
    businessExample: 'Startup SaaS dengan 100+ form registrasi/bulan — butuh filter mana yang benar-benar siap beli.',
    workflowTemplateId: 'lead-capture',
    sampleInputs: ['Budi Santoso — budi@email.com'],
    lessons: [
      {
        title: 'Masalah: Terlalu Banyak Lead',
        content: 'Form website menghasilkan banyak lead, tapi 80% belum siap beli. Sales buang waktu hubungi semua. Orkestrasi AI kualifikasi lead dulu sebelum manusia terlibat.',
        example: '100 form/bulan → AI skor → 15 lead panas ke sales → conversion naik 3x.',
      },
      {
        title: 'Pertanyaan Kualifikasi AI',
        content: 'AI ajukan 3 pertanyaan kunci: budget, timeline, ukuran tim. Jawaban ini menentukan skor lead tanpa sales perlu telepon dulu.',
        tip: 'Pertanyaan kualifikasi bisa via chat widget, WhatsApp, atau email otomatis.',
      },
      {
        title: 'Lead Scoring Otomatis',
        content: 'AI hitung skor 0-100 berdasarkan jawaban. Skor ≥70 = lead panas (notif sales segera). 40-69 = nurture email. <40 = follow-up edukasi.',
        example: 'Budget Rp 50 juta + timeline bulan ini + tim 15 orang = skor 85 → lead panas!',
      },
      {
        title: 'Aksi Berdasarkan Skor',
        content: 'Orkestrasi tentukan aksi otomatis: notif WhatsApp sales, masukkan ke email sequence, atau jadwalkan follow-up. Sales fokus ke lead yang paling likely convert.',
      },
    ],
  },
  {
    id: 'scheduling',
    title: 'Penjadwalan',
    subtitle: 'Booking konsultasi otomatis',
    description: 'AI cek ketersediaan, tawarkan slot, konfirmasi janji, dan kirim reminder otomatis.',
    icon: 'Calendar',
    businessExample: 'Konsultan bisnis dengan 20+ permintaan janji/minggu — booking manual via WhatsApp memakan 2 jam/hari.',
    workflowTemplateId: 'scheduling',
    sampleInputs: [
      'Saya mau jadwalkan konsultasi bisnis',
      'Bisa meet hari Selasa?',
      'Mau booking demo produk',
    ],
    lessons: [
      {
        title: 'Otomasi Penjadwalan',
        content: 'Booking manual = bolak-balik chat tentang jadwal. Orkestrasi AI cek kalender, tawarkan slot kosong, konfirmasi, dan set reminder — semua otomatis.',
        example: 'Pelanggan: "Mau konsultasi" → AI: "Selasa 10:00 atau Rabu 14:00?" → Konfirmasi → Reminder H-1.',
      },
      {
        title: 'Integrasi Kalender',
        content: 'Langkah aksi workflow cek Google Calendar / Calendly untuk slot tersedia. AI tidak tawarkan jadwal yang sudah penuh.',
        tip: 'Sync kalender tim agar tidak double-booking.',
      },
      {
        title: 'Konfirmasi & Reminder',
        content: 'Setelah pelanggan pilih slot, workflow kirim konfirmasi email/WA dan jadwalkan reminder H-1. No-show rate turun drastis.',
        example: 'Reminder otomatis mengurangi no-show dari 30% jadi 8%.',
      },
      {
        title: 'Memori & Follow-up',
        content: 'Setelah janji selesai, memori workflow catat hasil meeting dan jadwalkan follow-up otomatis 7 hari kemudian.',
      },
    ],
  },
  {
    id: 'social-content',
    title: 'Konten Sosmed',
    subtitle: 'Caption & hashtag otomatis',
    description: 'Orkestrasi AI untuk buat caption, hashtag, dan jadwal posting — dari brief produk sampai preview siap publish.',
    icon: 'Share2',
    businessExample: 'Toko skincare posting 5x/minggu — tim kecil, butuh konten konsisten tanpa hire social media manager.',
    workflowTemplateId: 'social-content',
    sampleInputs: [
      'Serum Vitamin C 20ml, harga Rp 89.000, diskon 15% weekend',
      'Flash sale 24 jam, diskon 30% moisturizer, gratis ongkir',
      'Tips skincare pagi hari untuk kulit berminyak, 5 langkah',
    ],
    lessons: [
      {
        title: 'Masalah: Konten Sosmed Itu Repetitif',
        content: 'Setiap minggu butuh 5-10 posting: caption, hashtag, jadwal. Copy-paste manual dari ChatGPT tidak scalable. Orkestrasi AI otomatis dari brief → caption → hashtag → jadwal → preview review.',
        example: 'Brief "Serum Vit C, diskon 15%" → AI buat caption + 7 hashtag + jadwal Senin 09:00 → preview ke admin WA.',
        tip: 'UMKM rata-rata habiskan 3-5 jam/minggu hanya untuk konten sosmed.',
      },
      {
        title: 'Blok 1: Brief sebagai Trigger',
        content: 'Trigger-nya bukan chat pelanggan, tapi brief dari tim: nama produk, harga, promo, target audience. Bisa dari Google Form, Notion, atau chat internal.',
        example: 'Marketing isi form: "Moisturizer baru, Rp 120rb, launch Jumat" → workflow mulai.',
      },
      {
        title: 'Blok 2: AI Analisis Tipe Konten',
        content: 'AI tentukan dulu: ini post produk, promo/flash sale, atau edukasi/tips? Tipe konten menentukan tone, struktur caption, dan elemen urgency.',
        example: 'Kata "flash sale" → tipe promo → caption pakai countdown & urgency.',
      },
      {
        title: 'Blok 3: Brand Voice dari Memori',
        content: 'Memori simpan gaya bahasa brand: formal/santai, emoji/no emoji, kata-kata favorit. Setiap caption konsisten meski dibuat otomatis.',
        tip: 'Definisikan brand voice sekali di awal — AI ikuti selamanya.',
      },
      {
        title: 'Blok 4: Caption, Hashtag & Jadwal',
        content: 'AI buat caption (hook + benefit + CTA), generate hashtag mix populer+n niche, lalu jadwalkan posting. Admin cukup review preview 30 detik sebelum publish.',
        example: 'Caption + hashtag + jadwal Rabu 19:00 → preview WA → approve → auto-post.',
      },
    ],
  },
  {
    id: 'whatsapp-bot',
    title: 'WhatsApp Bot Bisnis',
    subtitle: 'Bot WA 24/7 untuk toko & layanan',
    description: 'Bangun bot WhatsApp yang menjawab pelanggan, cek status order, kirim notifikasi otomatis, dan eskalasi ke CS manusia.',
    icon: '💬',
    businessExample: 'Toko online dengan 300+ pesan WA/hari — satu admin tidak bisa respons semua dalam 5 menit.',
    workflowTemplateId: 'whatsapp-bot',
    sampleInputs: [
      'Halo, saya pelanggan baru',
      'Status pesanan saya #ORD-1234 mana?',
    ],
    lessons: [
      {
        title: 'Mengapa WhatsApp #1 di Indonesia?',
        content: '98% pengguna smartphone Indonesia aktif di WhatsApp. Bot WA = customer service 24/7 tanpa pelanggan install app baru. Response time turun dari rata-rata 4 jam ke 10 detik.',
        example: 'Pelanggan pesan jam 2 pagi: "Stok ada?" → Bot jawab otomatis → Pelanggan pesan keesokan paginya.',
        tip: 'WhatsApp Business API (WABA) memungkinkan bot dengan hingga 1000 pesan/detik.',
      },
      {
        title: 'Tipe Pesan: Session vs Template',
        content: 'Ada 2 jenis pesan WA: Session Message (balas pesan masuk, gratis, window 24 jam) dan Template Message (proaktif/outbound, butuh persetujuan Meta, berbayar). Bot pakai keduanya sesuai kebutuhan.',
        example: 'Pelanggan chat → Session Message. Konfirmasi order dikirim ke pelanggan yang belum chat hari ini → Template Message.',
      },
      {
        title: 'Arsitektur Menu & Routing',
        content: 'Bot WA yang baik punya menu terstruktur dengan Quick Reply buttons. Pelanggan tap tombol → intent langsung diketahui tanpa AI harus interpretasi teks bebas. Ini lebih akurat dan lebih cepat.',
        example: 'Bot kirim: "Halo! Pilih menu:" [Cek Pesanan] [Info Produk] [Komplain] [Bicara CS]. Pelanggan tap satu → workflow berlanjut.',
        tip: 'Quick Reply buttons mengurangi salah-interpretasi intent hingga 90%.',
      },
      {
        title: 'OTP & Notifikasi Proaktif',
        content: 'Template Message dipakai untuk notifikasi proaktif: konfirmasi order, update status pengiriman, OTP, reminder pembayaran. Dikirim ke pelanggan bahkan sebelum mereka chat.',
        example: 'Order masuk → otomatis kirim WA: "Pesanan #1234 dikonfirmasi! Estimasi kirim: besok." tanpa admin ketik manual.',
      },
      {
        title: 'Eskalasi Cerdas ke CS Manusia',
        content: 'Bot tidak harus jawab semua. Jika pelanggan komplain, bot gagal 3x berturut-turut, atau pelanggan minta "CS manusia", bot eskalasi + kirim riwayat chat ke CS. CS bisa langsung respons dari konteks yang sudah ada.',
        example: '"Saya mau bicara manusia" → Bot: "Menghubungkan ke CS kami..." → CS menerima chat dengan riwayat lengkap.',
      },
    ],
  },
]

export function getModule(id: string): ModuleDefinition | undefined {
  return modules.find((m) => m.id === id)
}

export const introContent = {
  title: 'Apa itu Orkestrasi AI?',
  paragraphs: [
    'ChatGPT bisa jawab satu pertanyaan. Tapi bisnis butuh lebih: jawab ratusan pertanyaan, balas email, filter lead, dan jadwalkan janji — semua otomatis, tanpa Anda di depan layar 24 jam.',
    'Orkestrasi AI adalah cara menghubungkan beberapa langkah AI + aturan + aksi menjadi alur kerja otomatis. Anda tentukan: kapan AI bertindak, kapan perlu manusia, dan apa yang terjadi setelahnya.',
  ],
  blocks: [
    { name: 'Trigger', desc: 'Pemicu — pesan masuk, email baru, form submit' },
    { name: 'AI Step', desc: 'Langkah AI — klasifikasi, draft, analisis' },
    { name: 'Kondisi', desc: 'Aturan if/else — tentukan jalur' },
    { name: 'Aksi', desc: 'Hasil akhir — kirim, notif, booking' },
    { name: 'Memori', desc: 'Konteks — ingat riwayat interaksi' },
  ],
}
