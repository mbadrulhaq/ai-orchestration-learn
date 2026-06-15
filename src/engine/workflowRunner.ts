import type { ExecutionResult, ExecutionStep, Intent, WorkflowTemplate } from '@/types'
import { classifyIntent, explainIntent, mockAIRespond, scoreLead, getNextLeadQuestion, AVAILABLE_SLOTS, classifySocialContent, generateSocialContent, classifyWAIntent, mockWARespond, explainWAIntent } from './mockAI'
import { delay } from '@/lib/utils'

export interface RunOptions {
  input: string
  context?: 'chat' | 'email' | 'form' | 'booking' | 'social'
  leadAnswers?: string[]
  selectedSlotId?: string
  platform?: string
  scheduleDay?: string
}

function makeStep(
  nodeId: string,
  nodeLabel: string,
  nodeType: ExecutionStep['nodeType'],
  message: string,
  explanation?: string
): ExecutionStep {
  return { nodeId, nodeLabel, nodeType, message, explanation, timestamp: Date.now() }
}

export async function runChatbotWorkflow(
  template: WorkflowTemplate,
  options: RunOptions
): Promise<ExecutionResult> {
  const steps: ExecutionStep[] = []
  const { input } = options

  steps.push(makeStep('trigger', 'Pesan Masuk', 'trigger', `Menerima pesan: "${input}"`, 'Ini pemicu workflow — setiap pesan pelanggan memulai alur orkestrasi.'))
  await delay(600)

  const intent = classifyIntent(input, 'chat')
  steps.push(makeStep('ai-classify', 'AI: Deteksi Intent', 'ai', `Intent terdeteksi: ${intent}`, explainIntent(intent)))
  await delay(600)

  if (intent === 'faq' || intent === 'pricing') {
    steps.push(makeStep('cond-faq', 'IF: FAQ?', 'condition', 'Ya — pertanyaan bisa dijawab dari FAQ', 'Kondisi ini memisahkan pertanyaan rutin dari yang perlu manusia.'))
    await delay(500)
    steps.push(makeStep('action-faq', 'Cari FAQ Database', 'action', 'Mencocokkan pertanyaan dengan database FAQ...', 'AI tidak menebak — ia cari jawaban terverifikasi dari data bisnis Anda.'))
    await delay(500)
    const output = await mockAIRespond(input, intent, 'chat')
    steps.push(makeStep('ai-format', 'AI: Format Jawaban', 'ai', 'Memformat jawaban ramah pelanggan', 'AI menyusun jawaban FAQ menjadi percakapan natural.'))
    await delay(400)
    steps.push(makeStep('action-send', 'Kirim Balasan', 'action', 'Balasan terkirim ke pelanggan ✓'))
    return { steps, output, intent }
  }

  if (intent === 'complaint') {
    steps.push(makeStep('cond-faq', 'IF: FAQ?', 'condition', 'Tidak — bukan pertanyaan FAQ'))
    await delay(400)
    steps.push(makeStep('cond-complaint', 'IF: Komplain?', 'condition', 'Ya — terdeteksi sentimen negatif/komplain', 'Orkestrasi penting: komplain tidak boleh dijawab template FAQ.'))
    await delay(500)
    steps.push(makeStep('action-notify', 'Notif Admin', 'action', 'Admin dinotifikasi via WhatsApp + email', 'Manusia tetap terlibat untuk kasus sensitif.'))
    await delay(500)
    const output = await mockAIRespond(input, intent, 'chat')
    steps.push(makeStep('ai-empathy', 'AI: Balas Empati + Tiket', 'ai', 'Draft balasan empati + tiket #TKT-2847 dibuat'))
    steps.push(makeStep('memory', 'Simpan ke Memori', 'memory', 'Konteks komplain disimpan untuk follow-up', 'Memori memungkinkan AI ingat riwayat percakapan pelanggan.'))
    return { steps, output, intent }
  }

  if (intent === 'booking') {
    steps.push(makeStep('cond-faq', 'IF: FAQ?', 'condition', 'Tidak'))
    steps.push(makeStep('cond-complaint', 'IF: Komplain?', 'condition', 'Tidak'))
    steps.push(makeStep('action-schedule', 'Cek Slot Jadwal', 'action', 'Memeriksa kalender ketersediaan...'))
    const output = await mockAIRespond(input, intent, 'chat')
    steps.push(makeStep('action-send', 'Kirim Opsi Jadwal', 'action', 'Opsi jadwal dikirim ke pelanggan ✓'))
    return { steps, output, intent }
  }

  steps.push(makeStep('cond-faq', 'IF: FAQ?', 'condition', 'Tidak — pertanyaan di luar FAQ'))
  await delay(400)
  steps.push(makeStep('cond-complaint', 'IF: Komplain?', 'condition', 'Tidak'))
  await delay(400)
  steps.push(makeStep('action-escalate', 'Eskalasi ke Manusia', 'action', 'Chat diteruskan ke customer service', 'Safety net: jika AI tidak yakin, manusia ambil alih.'))
  const output = await mockAIRespond(input, intent, 'chat')
  return { steps, output, intent }
}

export async function runEmailWorkflow(
  template: WorkflowTemplate,
  options: RunOptions
): Promise<ExecutionResult> {
  const steps: ExecutionStep[] = []
  const { input } = options

  steps.push(makeStep('trigger', 'Email Masuk', 'trigger', `Email baru: "${input.slice(0, 60)}..."`))
  await delay(600)

  const intent = classifyIntent(input, 'email')
  steps.push(makeStep('ai-classify', 'AI: Klasifikasi Email', 'ai', `Kategori: ${intent}`, explainIntent(intent)))
  await delay(600)

  if (intent === 'email_complaint') {
    steps.push(makeStep('cond-priority', 'IF: Komplain?', 'condition', 'Ya — prioritas tinggi'))
    steps.push(makeStep('action-ticket', 'Buat Tiket', 'action', 'Tiket #TKT-2847 dibuat otomatis'))
    steps.push(makeStep('action-notify', 'Notif Tim CS', 'action', 'Tim CS dinotifikasi'))
  } else if (intent === 'email_partnership') {
    steps.push(makeStep('cond-partner', 'IF: Kemitraan?', 'condition', 'Ya — forward ke tim bisnis'))
    steps.push(makeStep('action-forward', 'Forward ke Sales', 'action', 'Email diteruskan ke tim partnership'))
  } else {
    steps.push(makeStep('cond-inquiry', 'IF: Inquiry?', 'condition', 'Ya — inquiry produk/layanan'))
  }

  await delay(500)
  steps.push(makeStep('ai-draft', 'AI: Draft Balasan', 'ai', 'Menyusun draft email profesional...', 'AI buat draft, manusia bisa review sebelum kirim.'))
  const output = await mockAIRespond(input, intent, 'email')
  await delay(400)
  steps.push(makeStep('action-review', 'Kirim / Review', 'action', intent === 'email_complaint' ? 'Draft dikirim setelah review admin' : 'Draft siap kirim otomatis ✓'))
  return { steps, output, intent }
}

export async function runLeadWorkflow(
  template: WorkflowTemplate,
  options: RunOptions
): Promise<ExecutionResult> {
  const steps: ExecutionStep[] = []
  const { input, leadAnswers = [] } = options

  steps.push(makeStep('trigger', 'Form Dikirim', 'trigger', `Lead baru: ${input}`))
  await delay(500)

  steps.push(makeStep('memory', 'Simpan Data Lead', 'memory', 'Nama, email, dan sumber disimpan ke CRM'))
  await delay(500)

  for (let i = 0; i < leadAnswers.length; i++) {
    const q = getNextLeadQuestion(i)
    steps.push(makeStep(`ai-q${i}`, `AI: Pertanyaan ${i + 1}`, 'ai', `Ditanya: "${q}" → Jawaban: "${leadAnswers[i]}"`, 'AI menggali kebutuhan sebelum sales hubungi — menghemat waktu tim.'))
    await delay(500)
  }

  const scoring = scoreLead(leadAnswers)
  steps.push(makeStep('ai-score', 'AI: Skor Lead', 'ai', `Skor: ${scoring.score}/100 — ${scoring.label}`, scoring.reason))
  await delay(500)

  if (scoring.score >= 70) {
    steps.push(makeStep('action-hot', 'Notif Sales (Prioritas)', 'action', 'Sales dinotifikasi segera — lead panas! 🔥'))
  } else if (scoring.score >= 40) {
    steps.push(makeStep('action-warm', 'Masuk Nurture Sequence', 'action', 'Lead masuk email nurture 7 hari'))
  } else {
    steps.push(makeStep('action-cold', 'Follow-up Otomatis', 'action', 'Email edukasi dikirim, follow-up 30 hari'))
  }

  const output = `Lead "${input}" — Skor ${scoring.score}/100 (${scoring.label}). ${scoring.reason}`
  return { steps, output, intent: 'lead', metadata: scoring }
}

export async function runSchedulingWorkflow(
  template: WorkflowTemplate,
  options: RunOptions
): Promise<ExecutionResult> {
  const steps: ExecutionStep[] = []
  const { input, selectedSlotId } = options

  steps.push(makeStep('trigger', 'Permintaan Janji', 'trigger', `Permintaan: "${input}"`))
  await delay(500)

  const intent = classifyIntent(input, 'booking')
  steps.push(makeStep('ai-intent', 'AI: Deteksi Intent', 'ai', `Intent: ${intent}`, explainIntent(intent)))
  await delay(500)

  steps.push(makeStep('action-check', 'Cek Slot Tersedia', 'action', `Ditemukan ${AVAILABLE_SLOTS.filter((s) => s.available).length} slot kosong`))
  await delay(500)

  if (selectedSlotId) {
    const slot = AVAILABLE_SLOTS.find((s) => s.id === selectedSlotId)
    steps.push(makeStep('cond-slot', 'IF: Slot Tersedia?', 'condition', slot?.available ? `Ya — ${slot.day} ${slot.time}` : 'Tidak — slot penuh'))
    await delay(400)
    steps.push(makeStep('action-book', 'Konfirmasi Booking', 'action', `Janji dikonfirmasi: ${slot?.day}, ${slot?.date} pukul ${slot?.time}`))
    steps.push(makeStep('action-reminder', 'Set Reminder', 'action', 'Reminder H-1 via email & WhatsApp dijadwalkan'))
    steps.push(makeStep('memory', 'Simpan ke Kalender', 'memory', 'Event ditambahkan ke Google Calendar tim'))
    const output = `✅ Janji terkonfirmasi!\n${slot?.day}, ${slot?.date} — ${slot?.time}\nReminder akan dikirim H-1.`
    return { steps, output, intent: 'booking', metadata: { slot } }
  }

  const slots = AVAILABLE_SLOTS.filter((s) => s.available)
    .map((s) => `${s.day} ${s.time}`)
    .join(', ')
  steps.push(makeStep('ai-offer', 'AI: Tawarkan Slot', 'ai', `Menawarkan: ${slots}`))
  const output = await mockAIRespond(input, intent, 'booking')
  return { steps, output, intent: 'booking' }
}

export async function runSocialContentWorkflow(
  template: WorkflowTemplate,
  options: RunOptions
): Promise<ExecutionResult> {
  const steps: ExecutionStep[] = []
  const { input, platform = 'Instagram', scheduleDay } = options

  steps.push(makeStep('trigger', 'Brief Konten Masuk', 'trigger', `Brief: "${input.slice(0, 60)}..."`, 'Pemicu bisa dari form, spreadsheet, atau chat internal tim marketing.'))
  await delay(500)

  const contentType = classifySocialContent(input)
  steps.push(makeStep('ai-analyze', 'AI: Analisis Brief', 'ai', `Tipe konten: ${contentType}`, explainIntent(contentType)))
  await delay(500)

  steps.push(makeStep('memory', 'Ambil Brand Voice', 'memory', 'Memuat gaya bahasa & warna brand dari memori', 'Memori menjaga konsistensi tone di semua posting.'))
  await delay(400)

  const content = await generateSocialContent(input, contentType)
  steps.push(makeStep('ai-caption', 'AI: Buat Caption', 'ai', 'Menyusun caption engaging...', 'AI sesuaikan hook, benefit, dan CTA dengan tipe konten.'))
  await delay(500)

  steps.push(makeStep('ai-hashtag', 'AI: Generate Hashtag', 'ai', `Hashtag: ${content.hashtags}`, 'Mix hashtag populer + niche untuk jangkauan optimal.'))
  await delay(400)

  if (contentType === 'social_promo') {
    steps.push(makeStep('cond-urgency', 'IF: Promo/Urgency?', 'condition', 'Ya — tambahkan elemen urgency & countdown'))
  } else {
    steps.push(makeStep('cond-urgency', 'IF: Promo/Urgency?', 'condition', 'Tidak — fokus edukasi/produk'))
  }
  await delay(400)

  const schedule = scheduleDay ?? 'Senin 09:00'
  steps.push(makeStep('action-schedule', 'Jadwal Posting', 'action', `Dijadwalkan: ${schedule} di ${platform}`))
  steps.push(makeStep('action-preview', 'Kirim Preview', 'action', 'Preview dikirim ke admin via WhatsApp untuk review ✓'))

  const output = `${content.caption}\n\n${content.hashtags}\n\n📅 Jadwal: ${schedule} | ${platform}`
  return { steps, output, intent: contentType, metadata: content as unknown as Record<string, unknown> }
}

export async function runWhatsAppWorkflow(
  template: WorkflowTemplate,
  options: RunOptions
): Promise<ExecutionResult> {
  const steps: ExecutionStep[] = []
  const { input } = options

  steps.push(makeStep('wa-trigger', 'Pesan WA Masuk', 'trigger', `Pesan dari pelanggan: "${input}"`, 'Trigger: setiap pesan masuk ke nomor WhatsApp Business membuka sesi 24 jam.'))
  await delay(500)

  steps.push(makeStep('wa-memory', 'Cek Memori Sesi', 'memory', 'Memeriksa apakah pelanggan sudah punya sesi aktif...', 'Memori menyimpan state percakapan — di mana pelanggan berada dalam alur menu.'))
  await delay(400)

  const waIntent = classifyWAIntent(input)
  steps.push(makeStep('wa-ai-parse', 'AI: Klasifikasi WA Intent', 'ai', `Intent terdeteksi: ${waIntent}`, explainWAIntent(waIntent)))
  await delay(600)

  if (waIntent === 'wa_new_user') {
    steps.push(makeStep('wa-cond-new', 'IF: Pelanggan Baru?', 'condition', 'Ya — kirim menu selamat datang', 'Pelanggan baru mendapat menu utama dengan Quick Reply buttons.'))
    await delay(400)
    steps.push(makeStep('wa-action-welcome', 'Kirim Pesan Selamat Datang', 'action', 'Pesan sambutan + menu 4 pilihan dikirim ✓'))
  } else if (waIntent === 'wa_order_status') {
    steps.push(makeStep('wa-cond-new', 'IF: Pelanggan Baru?', 'condition', 'Tidak'))
    steps.push(makeStep('wa-cond-order', 'IF: Cek Order?', 'condition', 'Ya — query database order', 'AI ekstrak nomor order dari pesan pelanggan.'))
    await delay(400)
    steps.push(makeStep('wa-action-order', 'Query Status Order', 'action', 'Database order dicek otomatis...'))
    await delay(400)
    steps.push(makeStep('wa-action-reply', 'Kirim Status Pesanan', 'action', 'Status + nomor resi dikirim ke pelanggan ✓'))
  } else if (waIntent === 'wa_product_inquiry') {
    steps.push(makeStep('wa-cond-new', 'IF: Pelanggan Baru?', 'condition', 'Tidak'))
    steps.push(makeStep('wa-cond-order', 'IF: Cek Order?', 'condition', 'Tidak'))
    steps.push(makeStep('wa-cond-product', 'IF: Info Produk?', 'condition', 'Ya — kirim katalog', 'Bot kirim daftar produk dengan harga dari database.'))
    await delay(400)
    steps.push(makeStep('wa-action-catalog', 'Kirim Katalog Produk', 'action', 'Katalog + harga dikirim dengan CTA beli ✓'))
  } else if (waIntent === 'wa_complaint') {
    steps.push(makeStep('wa-cond-complaint', 'IF: Komplain?', 'condition', 'Ya — prioritas eskalasi!', 'Komplain memerlukan penanganan manusia untuk resolusi yang memuaskan.'))
    await delay(400)
    steps.push(makeStep('wa-action-ticket', 'Buat Tiket Komplain', 'action', 'Tiket #TKT-8823 dibuat, notif CS ✓'))
    steps.push(makeStep('wa-action-empathy', 'Kirim Respons Empati', 'action', 'Pesan empati + nomor tiket dikirim ke pelanggan ✓'))
  } else {
    steps.push(makeStep('wa-cond-escalate', 'IF: Minta CS Manusia?', 'condition', 'Ya — eskalasi ke agen', 'Pelanggan ingin berbicara dengan manusia — bot menyerahkan dengan sopan.'))
    await delay(400)
    steps.push(makeStep('wa-action-escalate', 'Eskalasi ke CS', 'action', 'Riwayat chat diteruskan ke CS ✓'))
    steps.push(makeStep('wa-memory-save', 'Simpan Konteks ke CS', 'memory', 'CS melihat riwayat lengkap tanpa pelanggan perlu ulang cerita'))
  }

  const output = await mockWARespond(waIntent)
  return { steps, output, intent: waIntent as unknown as Intent }
}

export async function runWorkflow(
  moduleId: string,
  template: WorkflowTemplate,
  options: RunOptions
): Promise<ExecutionResult> {
  switch (moduleId) {
    case 'chatbot-faq':
      return runChatbotWorkflow(template, options)
    case 'email-auto':
      return runEmailWorkflow(template, options)
    case 'lead-capture':
      return runLeadWorkflow(template, options)
    case 'scheduling':
      return runSchedulingWorkflow(template, options)
    case 'social-content':
      return runSocialContentWorkflow(template, options)
    case 'whatsapp-bot':
      return runWhatsAppWorkflow(template, options)
    default:
      return runChatbotWorkflow(template, options)
  }
}
