export type BusinessType = 'toko-online' | 'jasa' | 'fnb' | 'salon'
export type MainChannel = 'whatsapp' | 'instagram' | 'email' | 'website'
export type MainProblem = 'chat' | 'content' | 'lead' | 'scheduling' | 'email'
export type BudgetTier = 'free' | 'basic' | 'pro'

export interface WizardAnswers {
  businessType: BusinessType | null
  channel: MainChannel | null
  problem: MainProblem | null
  messagesPerDay: number
  minutesPerMessage: number
  budget: BudgetTier | null
}

export const businessTypes: { id: BusinessType; label: string; desc: string }[] = [
  { id: 'toko-online', label: 'Toko Online', desc: 'E-commerce, Shopee, Tokopedia, Instagram shop' },
  { id: 'jasa', label: 'Jasa / Konsultasi', desc: 'Freelancer, agency, konsultan, coach' },
  { id: 'fnb', label: 'F&B / Kuliner', desc: 'Warung, cafe, catering, cloud kitchen' },
  { id: 'salon', label: 'Salon / Kecantikan', desc: 'Salon, barbershop, spa, klinik kecantikan' },
]

export const channels: { id: MainChannel; label: string; desc: string }[] = [
  { id: 'whatsapp', label: 'WhatsApp', desc: 'Channel #1 UMKM Indonesia' },
  { id: 'instagram', label: 'Instagram DM', desc: 'DM & komentar produk' },
  { id: 'email', label: 'Email', desc: 'Inquiry formal & kemitraan' },
  { id: 'website', label: 'Website / Form', desc: 'Form contact & live chat' },
]

export const problems: { id: MainProblem; label: string; desc: string; moduleId: string }[] = [
  { id: 'chat', label: 'Balas chat pelanggan', desc: 'Pertanyaan berulang, slow response', moduleId: 'chatbot-faq' },
  { id: 'email', label: 'Balas email', desc: 'Inquiry & komplain menumpuk', moduleId: 'email-auto' },
  { id: 'content', label: 'Buat konten sosmed', desc: 'Caption & posting rutin', moduleId: 'social-content' },
  { id: 'lead', label: 'Filter calon pelanggan', desc: 'Banyak inquiry, sedikit yang beli', moduleId: 'lead-capture' },
  { id: 'scheduling', label: 'Jadwalkan janji', desc: 'Booking manual via chat', moduleId: 'scheduling' },
]

/** Module recommendations by business type */
const businessModuleMap: Record<BusinessType, string[]> = {
  'toko-online': ['chatbot-faq', 'social-content', 'lead-capture'],
  jasa: ['scheduling', 'lead-capture', 'email-auto'],
  fnb: ['chatbot-faq', 'social-content', 'scheduling'],
  salon: ['scheduling', 'chatbot-faq', 'social-content'],
}

/** Channel boosts certain modules */
const channelModuleBoost: Record<MainChannel, string> = {
  whatsapp: 'chatbot-faq',
  instagram: 'social-content',
  email: 'email-auto',
  website: 'lead-capture',
}

export function getRecommendations(answers: WizardAnswers): {
  primary: string
  secondary: string[]
  workflowSummary: string
} {
  const primary = answers.problem
    ? problems.find((p) => p.id === answers.problem)!.moduleId
    : 'chatbot-faq'

  const fromBusiness = answers.businessType ? businessModuleMap[answers.businessType] : []
  const channelBoost = answers.channel ? channelModuleBoost[answers.channel] : null

  const secondary = [...new Set([
    ...fromBusiness.filter((id) => id !== primary),
    ...(channelBoost && channelBoost !== primary ? [channelBoost] : []),
  ])].slice(0, 2)

  const biz = businessTypes.find((b) => b.id === answers.businessType)?.label ?? 'Bisnis Anda'
  const ch = channels.find((c) => c.id === answers.channel)?.label ?? 'channel utama'
  const prob = problems.find((p) => p.id === answers.problem)?.label ?? 'otomasi'

  const workflowSummary = `Workflow untuk ${biz}: fokus ${prob} via ${ch}, dengan orkestrasi AI yang menangani langkah rutin otomatis dan eskalasi ke manusia saat diperlukan.`

  return { primary, secondary, workflowSummary }
}

export function calculateROI(messagesPerDay: number, minutesPerMessage: number): {
  hoursPerWeek: number
  hoursSaved: number
  rupiahSaved: number
  automationRate: number
} {
  const automationRate = 0.7
  const hourlyRate = 25000 // estimasi biaya jam kerja CS/admin UMKM
  const hoursPerWeek = (messagesPerDay * minutesPerMessage * 6) / 60 // 6 hari kerja
  const hoursSaved = hoursPerWeek * automationRate
  const rupiahSaved = Math.round(hoursSaved * 4.33 * hourlyRate) // per bulan

  return {
    hoursPerWeek: Math.round(hoursPerWeek * 10) / 10,
    hoursSaved: Math.round(hoursSaved * 10) / 10,
    rupiahSaved,
    automationRate,
  }
}

export const defaultWizardAnswers: WizardAnswers = {
  businessType: null,
  channel: null,
  problem: null,
  messagesPerDay: 30,
  minutesPerMessage: 5,
  budget: null,
}
