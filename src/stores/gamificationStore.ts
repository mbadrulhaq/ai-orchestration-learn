import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { BadgeId, EarnedBadge, ProgressState } from '@/types'
import { isModuleComplete } from '@/types'
import { BADGE_DEFINITIONS, XP_REWARDS } from '@/data/gamification'

const ALL_MODULE_IDS = [
  'chatbot-faq',
  'email-auto',
  'lead-capture',
  'scheduling',
  'social-content',
  'whatsapp-bot',
]

const MODULE_BADGE_MAP: Record<string, BadgeId> = {
  'chatbot-faq':    'chatbot-faq-done',
  'email-auto':     'email-auto-done',
  'lead-capture':   'lead-capture-done',
  'scheduling':     'scheduling-done',
  'social-content': 'social-content-done',
  'whatsapp-bot':   'whatsapp-bot-done',
}

interface GamificationStore {
  totalXP: number
  earnedBadges: EarnedBadge[]
  pendingBadgeToast: BadgeId | null
  recordedEvents: string[]

  awardXPForEvent: (eventKey: string, amount: number) => void
  checkAndAwardBadges: (modules: ProgressState) => void
  markWizardDone: () => void
  markPlaygroundUsed: () => void
  clearToast: () => void
  hasBadge: (id: BadgeId) => boolean
}

export const useGamificationStore = create<GamificationStore>()(
  persist(
    (set, get) => ({
      totalXP: 0,
      earnedBadges: [],
      pendingBadgeToast: null,
      recordedEvents: [],

      awardXPForEvent: (eventKey, amount) => {
        if (get().recordedEvents.includes(eventKey)) return
        set((s) => ({
          totalXP: s.totalXP + amount,
          recordedEvents: [...s.recordedEvents, eventKey],
        }))
      },

      hasBadge: (id) => get().earnedBadges.some((b) => b.badgeId === id),

      checkAndAwardBadges: (modules) => {
        const { hasBadge, earnedBadges } = get()
        const newBadges: EarnedBadge[] = []
        let lastBadge: BadgeId | null = null

        function maybeAward(id: BadgeId) {
          if (!hasBadge(id) && !newBadges.some((b) => b.badgeId === id)) {
            newBadges.push({ badgeId: id, earnedAt: Date.now() })
            lastBadge = id
          }
        }

        // Per-module badges
        for (const moduleId of ALL_MODULE_IDS) {
          const p = modules[moduleId]
          if (p && isModuleComplete(p)) {
            const badgeId = MODULE_BADGE_MAP[moduleId]
            if (badgeId) maybeAward(badgeId)
          }
        }

        // first-module: at least one module complete
        const anyComplete = ALL_MODULE_IDS.some((id) => {
          const p = modules[id]
          return p && isModuleComplete(p)
        })
        if (anyComplete) maybeAward('first-module')

        // all-modules-done
        const allComplete = ALL_MODULE_IDS.every((id) => {
          const p = modules[id]
          return p && isModuleComplete(p)
        })
        if (allComplete) maybeAward('all-modules-done')

        // all-quizzes-done
        const allQuizPassed = ALL_MODULE_IDS.every((id) => {
          const p = modules[id]
          return p?.quizPassed === true
        })
        if (allQuizPassed) maybeAward('all-quizzes-done')

        if (newBadges.length > 0) {
          set((s) => ({
            earnedBadges: [...s.earnedBadges, ...newBadges],
            pendingBadgeToast: lastBadge,
          }))
        }
      },

      markWizardDone: () => {
        const id: BadgeId = 'wizard-done'
        if (get().hasBadge(id)) return
        set((s) => ({
          earnedBadges: [...s.earnedBadges, { badgeId: id, earnedAt: Date.now() }],
          pendingBadgeToast: id,
        }))
      },

      markPlaygroundUsed: () => {
        const id: BadgeId = 'playground-used'
        if (get().hasBadge(id)) return
        set((s) => ({
          earnedBadges: [...s.earnedBadges, { badgeId: id, earnedAt: Date.now() }],
          pendingBadgeToast: id,
        }))
      },

      clearToast: () => set({ pendingBadgeToast: null }),
    }),
    {
      name: 'ai-orchestration-gamification',
    }
  )
)

// Convenience: award XP for module complete bonus (called from components)
export function awardModuleCompleteBonus(
  moduleId: string,
  modules: ProgressState
) {
  const store = useGamificationStore.getState()
  const eventKey = `module-complete:${moduleId}`
  if (!store.recordedEvents.includes(eventKey)) {
    const p = modules[moduleId]
    if (p && isModuleComplete(p)) {
      store.awardXPForEvent(eventKey, XP_REWARDS.moduleComplete)
      store.checkAndAwardBadges(modules)
    }
  }
}
