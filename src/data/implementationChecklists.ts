export interface ChecklistItem {
  id: string
  text: string
  category: 'setup' | 'content' | 'test' | 'launch'
}

export const implementationChecklists: Record<string, { title: string; items: ChecklistItem[] }> = {
  'chatbot-faq': {
    title: 'Checklist Implementasi Chatbot FAQ',
    items: [
      { id: '1', text: 'Kumpulkan 15-20 pertanyaan pelanggan paling sering (dari chat WA/IG)', category: 'content' },
      { id: '2', text: 'Tulis jawaban resmi untuk setiap FAQ (harga, ongkir, garansi, dll.)', category: 'content' },
      { id: '3', text: 'Simpan FAQ di Google Sheet atau Airtable', category: 'setup' },
      { id: '4', text: 'Copy system prompt dari Prompt Library, isi {NAMA_BISNIS} & {FAQ_DATABASE}', category: 'setup' },
      { id: '5', text: 'Setup trigger WhatsApp Business API (Fonnte/Wablas/360dialog)', category: 'setup' },
      { id: '6', text: 'Buat workflow: pesan masuk → AI klasifikasi → IF FAQ → jawab otomatis', category: 'setup' },
      { id: '7', text: 'Tambah jalur komplain → notif admin + balas empati + tiket', category: 'setup' },
      { id: '8', text: 'Test skenario: harga, komplain, booking, pertanyaan aneh', category: 'test' },
      { id: '9', text: 'Tentukan jam eskalasi ke manusia (misal: komplain selalu ke admin)', category: 'launch' },
      { id: '10', text: 'Monitor 1 minggu pertama, tambah FAQ baru ke database', category: 'launch' },
    ],
  },
  'email-auto': {
    title: 'Checklist Implementasi Email Otomatis',
    items: [
      { id: '1', text: 'Identifikasi 3 kategori email: inquiry, komplain, kemitraan', category: 'content' },
      { id: '2', text: 'Buat template balasan untuk masing-masing kategori', category: 'content' },
      { id: '3', text: 'Connect Gmail/Outlook ke Make.com atau n8n', category: 'setup' },
      { id: '4', text: 'Setup AI klasifikasi email (copy prompt dari library)', category: 'setup' },
      { id: '5', text: 'Draft otomatis untuk inquiry, review manual untuk komplain', category: 'setup' },
      { id: '6', text: 'Forward email kemitraan ke tim sales otomatis', category: 'setup' },
      { id: '7', text: 'Test dengan 3 email sample dari modul simulator', category: 'test' },
      { id: '8', text: 'Set SLA: komplain max 2 jam, inquiry max 24 jam', category: 'launch' },
    ],
  },
  'lead-capture': {
    title: 'Checklist Implementasi Lead Capture',
    items: [
      { id: '1', text: 'Definisikan 3 pertanyaan kualifikasi (budget, timeline, tim)', category: 'content' },
      { id: '2', text: 'Tentukan threshold skor: panas (≥70), hangat (40-69), dingin (<40)', category: 'content' },
      { id: '3', text: 'Buat form Google Form / Typeform / chat widget', category: 'setup' },
      { id: '4', text: 'Setup AI chatbot untuk tanya 3 pertanyaan otomatis', category: 'setup' },
      { id: '5', text: 'Notif WhatsApp sales saat lead panas', category: 'setup' },
      { id: '6', text: 'Email nurture sequence 7 hari untuk lead hangat', category: 'setup' },
      { id: '7', text: 'Test 3 profil lead: panas, hangat, dingin', category: 'test' },
      { id: '8', text: 'Review conversion rate setelah 2 minggu', category: 'launch' },
    ],
  },
  scheduling: {
    title: 'Checklist Implementasi Penjadwalan',
    items: [
      { id: '1', text: 'Setup Google Calendar / Calendly dengan slot tersedia', category: 'setup' },
      { id: '2', text: 'Tentukan durasi janji & buffer antar janji (15-30 menit)', category: 'content' },
      { id: '3', text: 'Buat workflow: permintaan → cek slot → tawarkan opsi', category: 'setup' },
      { id: '4', text: 'Konfirmasi otomatis setelah pelanggan pilih slot', category: 'setup' },
      { id: '5', text: 'Reminder H-1 via WhatsApp + email', category: 'setup' },
      { id: '6', text: 'Test booking + reschedule + slot penuh', category: 'test' },
      { id: '7', text: 'Follow-up otomatis 7 hari setelah janji selesai', category: 'launch' },
    ],
  },
  'social-content': {
    title: 'Checklist Implementasi Konten Sosmed',
    items: [
      { id: '1', text: 'Definisikan brand voice: formal/santai, emoji/no emoji', category: 'content' },
      { id: '2', text: 'Buat template brief: produk, promo, edukasi', category: 'content' },
      { id: '3', text: 'Copy prompt caption & hashtag dari Prompt Library', category: 'setup' },
      { id: '4', text: 'Setup form brief internal (Notion/Google Form) untuk tim', category: 'setup' },
      { id: '5', text: 'Workflow: brief masuk → AI caption → AI hashtag → preview WA admin', category: 'setup' },
      { id: '6', text: 'Jadwalkan via Buffer / Meta Business Suite', category: 'setup' },
      { id: '7', text: 'Test 3 tipe: produk, promo, tips', category: 'test' },
      { id: '8', text: 'Review engagement minggu pertama, adjust tone', category: 'launch' },
    ],
  },
}

export function getChecklist(moduleId: string) {
  return implementationChecklists[moduleId]
}

export function checklistToMarkdown(moduleId: string, businessName = 'Bisnis Saya'): string {
  const checklist = getChecklist(moduleId)
  if (!checklist) return ''

  const categories: Record<string, string> = {
    setup: '⚙️ Setup',
    content: '📝 Persiapan Konten',
    test: '🧪 Testing',
    launch: '🚀 Launch',
  }

  let md = `# ${checklist.title}\n**${businessName}**\n\n`

  for (const cat of ['content', 'setup', 'test', 'launch'] as const) {
    const items = checklist.items.filter((i) => i.category === cat)
    if (items.length === 0) continue
    md += `## ${categories[cat]}\n\n`
    items.forEach((item) => {
      md += `- [ ] ${item.text}\n`
    })
    md += '\n'
  }

  return md
}
