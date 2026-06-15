import type { BadgeDefinition, LevelDefinition } from '@/types'

export const LEVELS: LevelDefinition[] = [
  { name: 'Pemula',     minXP: 0,    maxXP: 99,   color: 'slate',  bgClass: 'bg-slate-100',  textClass: 'text-slate-600' },
  { name: 'Penjelajah', minXP: 100,  maxXP: 249,  color: 'blue',   bgClass: 'bg-blue-100',   textClass: 'text-blue-600'  },
  { name: 'Praktisi',   minXP: 250,  maxXP: 499,  color: 'indigo', bgClass: 'bg-indigo-100', textClass: 'text-indigo-600'},
  { name: 'Ahli',       minXP: 500,  maxXP: 999,  color: 'violet', bgClass: 'bg-violet-100', textClass: 'text-violet-600'},
  { name: 'Master',     minXP: 1000, maxXP: 9999, color: 'amber',  bgClass: 'bg-amber-100',  textClass: 'text-amber-600' },
]

export const XP_REWARDS = {
  lessonComplete:  10,
  simulatorRun:    20,
  templateViewed:  15,
  quizPassed:      25,
  moduleComplete:  50,
} as const

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  { id: 'first-module',        title: 'Langkah Pertama',   description: 'Selesaikan modul pertamamu',          icon: '🌱' },
  { id: 'chatbot-faq-done',    title: 'Ahli Chatbot',      description: 'Selesaikan modul Chatbot FAQ',        icon: '🤖' },
  { id: 'email-auto-done',     title: 'Email Pro',         description: 'Selesaikan modul Email Otomatis',     icon: '📧' },
  { id: 'lead-capture-done',   title: 'Lead Hunter',       description: 'Selesaikan modul Lead Capture',       icon: '🎯' },
  { id: 'scheduling-done',     title: 'Penjadwal Handal',  description: 'Selesaikan modul Penjadwalan',        icon: '📅' },
  { id: 'social-content-done', title: 'Content Creator',   description: 'Selesaikan modul Konten Sosmed',      icon: '✨' },
  { id: 'whatsapp-bot-done',   title: 'WA Master',         description: 'Selesaikan modul WhatsApp Bot',       icon: '💬' },
  { id: 'wizard-done',         title: 'Perencana Bisnis',  description: 'Selesaikan Business Setup Wizard',    icon: '🧙' },
  { id: 'playground-used',     title: 'Builder',           description: 'Gunakan Playground Workflow Builder', icon: '🔧' },
  { id: 'all-modules-done',    title: 'Orkestrasi Master', description: 'Selesaikan semua 6 modul',            icon: '🏆' },
  { id: 'all-quizzes-done',    title: 'Quiz Champion',     description: 'Lulus semua kuis dengan nilai ≥ 60%', icon: '🎓' },
]

export function getLevelForXP(xp: number): LevelDefinition {
  return [...LEVELS].reverse().find((l) => xp >= l.minXP) ?? LEVELS[0]
}

export function getXPToNextLevel(xp: number): number {
  const current = getLevelForXP(xp)
  if (current.maxXP === 9999) return 0
  return current.maxXP + 1 - xp
}

export function getLevelProgress(xp: number): number {
  const level = getLevelForXP(xp)
  if (level.maxXP === 9999) return 100
  const range = level.maxXP - level.minXP + 1
  const earned = xp - level.minXP
  return Math.round((earned / range) * 100)
}

export function getBadgeDefinition(id: string): BadgeDefinition | undefined {
  return BADGE_DEFINITIONS.find((b) => b.id === id)
}
