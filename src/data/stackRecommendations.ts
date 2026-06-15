import type { BudgetTier } from './wizardConfig'

export interface StackTool {
  name: string
  role: string
  price: string
  url?: string
}

export interface StackRecommendation {
  tier: BudgetTier
  label: string
  monthlyCost: string
  description: string
  tools: StackTool[]
  steps: string[]
  bestFor: string
}

export const stackRecommendations: StackRecommendation[] = [
  {
    tier: 'free',
    label: 'Gratis / Manual Hybrid',
    monthlyCost: 'Rp 0',
    description: 'Mulai tanpa biaya — kombinasikan tools gratis dengan ChatGPT manual.',
    bestFor: 'UMKM baru, volume chat < 20/hari',
    tools: [
      { name: 'Google Form', role: 'Trigger form & lead capture', price: 'Gratis' },
      { name: 'Google Sheets', role: 'Database FAQ & log chat', price: 'Gratis' },
      { name: 'ChatGPT Free', role: 'Draft balasan & caption', price: 'Gratis' },
      { name: 'WhatsApp Business', role: 'Channel chat (balas manual)', price: 'Gratis' },
    ],
    steps: [
      'Buat Google Sheet berisi 10-20 FAQ bisnis Anda',
      'Copy prompt dari Prompt Library di app ini',
      'Paste pertanyaan pelanggan ke ChatGPT + prompt + FAQ sheet',
      'Copy jawaban AI, review 10 detik, kirim via WhatsApp',
      'Catat pertanyaan baru yang belum ada di FAQ',
    ],
  },
  {
    tier: 'basic',
    label: 'Otomatis Dasar',
    monthlyCost: 'Rp 150.000 – 350.000/bln',
    description: 'Otomasi nyata dengan no-code — cukup untuk kebanyakan UMKM.',
    bestFor: 'Volume 20-100 pesan/hari, 1-3 admin',
    tools: [
      { name: 'Make.com', role: 'Orkestrasi workflow visual', price: '~$9/bln' },
      { name: 'WhatsApp Business API', role: 'Chat otomatis (via provider)', price: '~Rp 100rb/bln' },
      { name: 'OpenAI API', role: 'AI klasifikasi & jawaban', price: 'Pay per use ~Rp 50rb' },
      { name: 'Google Sheets', role: 'Database FAQ & log', price: 'Gratis' },
    ],
    steps: [
      'Daftar Make.com → buat scenario baru',
      'Import workflow JSON dari app ini sebagai referensi alur',
      'Hubungkan WhatsApp (via Fonnte/Wablas/360dialog) ke Make',
      'Hubungkan OpenAI module untuk klasifikasi intent',
      'Setup Google Sheets sebagai FAQ database',
      'Test 3 skenario: FAQ, komplain, eskalasi',
    ],
  },
  {
    tier: 'pro',
    label: 'Otomatis Pro',
    monthlyCost: 'Rp 500.000 – 1.500.000/bln',
    description: 'Full otomasi multi-channel dengan kontrol penuh.',
    bestFor: 'Volume 100+ pesan/hari, tim CS dedicated',
    tools: [
      { name: 'n8n (self-host/cloud)', role: 'Orkestrasi advanced + custom logic', price: '~$20/bln' },
      { name: 'WhatsApp Business API', role: 'Chat otomatis + broadcast', price: 'Variable' },
      { name: 'OpenAI / Claude API', role: 'AI multi-step reasoning', price: 'Pay per use' },
      { name: 'Airtable / Notion', role: 'CRM + FAQ + lead database', price: '~$10/bln' },
      { name: 'Buffer / Meta Business', role: 'Jadwal posting sosmed', price: 'Gratis–$15/bln' },
    ],
    steps: [
      'Deploy n8n (cloud atau VPS)',
      'Rebuild workflow dari template Playground',
      'Integrasikan WhatsApp + Instagram DM + email',
      'Setup CRM di Airtable untuk lead & komplain',
      'Konfigurasi AI agent dengan brand voice di system prompt',
      'Monitor dashboard + review eskalasi harian',
    ],
  },
]

export function getStackForBudget(tier: BudgetTier): StackRecommendation {
  return stackRecommendations.find((s) => s.tier === tier) ?? stackRecommendations[0]
}

export function suggestBudget(messagesPerDay: number): BudgetTier {
  if (messagesPerDay < 20) return 'free'
  if (messagesPerDay < 80) return 'basic'
  return 'pro'
}
