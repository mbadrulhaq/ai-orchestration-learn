export interface NodePrompt {
  nodeId: string
  nodeLabel: string
  prompt: string
  usage: string
}

export interface ModulePromptPack {
  moduleId: string
  moduleName: string
  systemPrompt: string
  nodePrompts: NodePrompt[]
}

export const promptLibrary: Record<string, ModulePromptPack> = {
  'chatbot-faq': {
    moduleId: 'chatbot-faq',
    moduleName: 'Chatbot FAQ',
    systemPrompt: `Kamu customer service {NAMA_BISNIS}. Tone: ramah, singkat, Bahasa Indonesia.
Jawab HANYA dari FAQ di bawah. Jika tidak ada di FAQ, katakan akan hubungkan ke tim.
Jangan mengarang harga, stok, atau kebijakan yang tidak ada di FAQ.

FAQ:
{FAQ_DATABASE}`,
    nodePrompts: [
      {
        nodeId: 'ai-classify',
        nodeLabel: 'AI: Deteksi Intent',
        prompt: `Klasifikasikan pesan pelanggan ke salah satu kategori:
- faq (pertanyaan produk, harga, pengiriman, garansi)
- complaint (komplain, kecewa, refund, produk rusak)
- booking (janji, konsultasi, demo)
- general (di luar kategori di atas)

Pesan: "{INPUT}"
Jawab HANYA dengan satu kata kategori.`,
        usage: 'Paste di node OpenAI/AI di Make.com atau n8n untuk routing',
      },
      {
        nodeId: 'ai-format',
        nodeLabel: 'AI: Format Jawaban FAQ',
        prompt: `Berdasarkan FAQ berikut, jawab pertanyaan pelanggan secara natural dan ramah.
Maksimal 3 kalimat. Sertakan emoji secukupnya.

FAQ: {FAQ_DATABASE}
Pertanyaan: "{INPUT}"`,
        usage: 'Jalankan setelah intent = faq, sebelum kirim balasan',
      },
      {
        nodeId: 'ai-empathy',
        nodeLabel: 'AI: Balas Komplain',
        prompt: `Pelanggan mengirim komplain. Buat balasan yang:
1. Minta maaf dengan empati (1 kalimat)
2. Konfirmasi tiket #{TIKET_ID} dibuat
3. Janji follow-up dalam 2 jam kerja
4. Tanya detail tambahan jika perlu

Komplain: "{INPUT}"`,
        usage: 'Jalankan saat intent = complaint, parallel dengan notif admin',
      },
    ],
  },
  'email-auto': {
    moduleId: 'email-auto',
    moduleName: 'Email Otomatis',
    systemPrompt: `Kamu asisten email profesional untuk {NAMA_BISNIS}.
Tulis email formal tapi hangat, Bahasa Indonesia, maksimal 150 kata.`,
    nodePrompts: [
      {
        nodeId: 'ai-classify',
        nodeLabel: 'AI: Klasifikasi Email',
        prompt: `Klasifikasikan email ke: inquiry | complaint | partnership | spam

Subjek + isi: "{INPUT}"
Jawab HANYA satu kategori.`,
        usage: 'Node pertama setelah email masuk (Gmail trigger)',
      },
      {
        nodeId: 'ai-draft',
        nodeLabel: 'AI: Draft Balasan Inquiry',
        prompt: `Buat draft balasan email inquiry produk untuk {NAMA_BISNIS}.
Sertakan: ucapan terima kasih, ringkasan produk, tawaran kirim katalog, ajakan jadwalkan demo.
Tutup dengan salam profesional.

Email masuk: "{INPUT}"`,
        usage: 'Jalankan saat kategori = inquiry',
      },
      {
        nodeId: 'ai-draft-complaint',
        nodeLabel: 'AI: Draft Balasan Komplain',
        prompt: `Buat draft balasan email komplain. WAJIB:
- Minta maaf tulus
- Nomor tiket #TKT-{NOMOR}
- Janji respon 2 jam
- Tidak defensive

Email komplain: "{INPUT}"`,
        usage: 'Jalankan saat kategori = complaint, review admin sebelum kirim',
      },
    ],
  },
  'lead-capture': {
    moduleId: 'lead-capture',
    moduleName: 'Lead Capture',
    systemPrompt: `Kamu SDR (Sales Development Rep) AI untuk {NAMA_BISNIS}.
Tanya pertanyaan kualifikasi singkat, 1 pertanyaan per pesan, tone profesional.`,
    nodePrompts: [
      {
        nodeId: 'ai-q',
        nodeLabel: 'AI: Pertanyaan Kualifikasi',
        prompt: `Tanyakan SATU pertanyaan kualifikasi lead. Pilih yang belum dijawab:
1. Budget yang disiapkan?
2. Timeline implementasi?
3. Ukuran tim?

Jawaban sebelumnya: {JAWABAN_SEBELUMNYA}
Lead: {NAMA_LEAD}`,
        usage: 'Loop 3x di chatbot/form sebelum scoring',
      },
      {
        nodeId: 'ai-score',
        nodeLabel: 'AI: Skor Lead',
        prompt: `Skor lead 0-100 berdasarkan jawaban:
- Budget > Rp 10 juta: +40, Rp 1-10 juta: +25, < Rp 1 juta: +10
- Timeline < 1 bulan: +35, 1-3 bulan: +20, > 3 bulan: +5
- Tim > 10 orang: +25, 3-10: +15, < 3: +8

Jawaban: {JAWABAN}
Format: {"score": 85, "label": "Lead Panas", "reason": "..."}`,
        usage: 'Parse JSON output → route ke sales atau nurture',
      },
    ],
  },
  scheduling: {
    moduleId: 'scheduling',
    moduleName: 'Penjadwalan',
    systemPrompt: `Kamu asisten penjadwalan {NAMA_BISNIS}. Bantu pelanggan booking janji.`,
    nodePrompts: [
      {
        nodeId: 'ai-offer',
        nodeLabel: 'AI: Tawarkan Slot',
        prompt: `Slot tersedia: {SLOT_LIST}
Tawarkan 2-3 opsi ke pelanggan dengan format ramah.
Permintaan: "{INPUT}"`,
        usage: 'Setelah cek Google Calendar / Calendly API',
      },
      {
        nodeId: 'action-reminder',
        nodeLabel: 'Template Reminder H-1',
        prompt: `Halo {NAMA}! Reminder janji {JENIS_LAYANAN} besok:
📅 {TANGGAL} pukul {JAM}
📍 {LOKASI/LINK}

Balas YA untuk konfirmasi atau RESCHEDULE untuk ubah jadwal.`,
        usage: 'Kirim otomatis H-1 via WhatsApp/email scheduler',
      },
    ],
  },
  'social-content': {
    moduleId: 'social-content',
    moduleName: 'Konten Sosmed',
    systemPrompt: `Kamu social media manager {NAMA_BISNIS}. Tone: {BRAND_VOICE}.
Target audience: {TARGET_AUDIENCE}. Bahasa Indonesia, engaging.`,
    nodePrompts: [
      {
        nodeId: 'ai-analyze',
        nodeLabel: 'AI: Analisis Brief',
        prompt: `Klasifikasikan brief konten:
- product (produk baru/restock)
- promo (diskon/flash sale)
- education (tips/tutorial)

Brief: "{INPUT}"
Jawab satu kategori.`,
        usage: 'Menentukan template caption yang dipakai',
      },
      {
        nodeId: 'ai-caption',
        nodeLabel: 'AI: Buat Caption',
        prompt: `Buat caption Instagram untuk {NAMA_BISNIS}.

Brief: {INPUT}
Tipe: {TIPE_KONTEN}

Format:
- Hook (1 baris menarik)
- Benefit (2-3 poin)
- CTA (ajakan action)
- Maks 150 kata, emoji secukupnya`,
        usage: 'Output ke Buffer/Meta Business Suite atau copy manual',
      },
      {
        nodeId: 'ai-hashtag',
        nodeLabel: 'AI: Generate Hashtag',
        prompt: `Generate 10-15 hashtag untuk post {NAMA_BISNIS}.
Mix: 3 populer (>1M posts) + 5 niche + 3 branded.
Brief: {INPUT}
Format: #tag1 #tag2 ...`,
        usage: 'Append ke caption sebelum jadwal posting',
      },
    ],
  },
}

export function getPromptPack(moduleId: string): ModulePromptPack | undefined {
  return promptLibrary[moduleId]
}

export function fillPromptTemplate(template: string, vars: Record<string, string>): string {
  let result = template
  for (const [key, value] of Object.entries(vars)) {
    result = result.replace(new RegExp(`\\{${key}\\}`, 'g'), value)
  }
  return result
}
