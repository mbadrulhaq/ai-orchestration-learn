import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { WizardAnswers } from '@/data/wizardConfig'
import { defaultWizardAnswers } from '@/data/wizardConfig'

interface WizardStore {
  answers: WizardAnswers
  businessName: string
  completed: boolean
  setAnswer: <K extends keyof WizardAnswers>(key: K, value: WizardAnswers[K]) => void
  setBusinessName: (name: string) => void
  markCompleted: () => void
  reset: () => void
}

export const useWizardStore = create<WizardStore>()(
  persist(
    (set) => ({
      answers: { ...defaultWizardAnswers },
      businessName: '',
      completed: false,

      setAnswer: (key, value) =>
        set((state) => ({
          answers: { ...state.answers, [key]: value },
        })),

      setBusinessName: (name) => set({ businessName: name }),

      markCompleted: () => set({ completed: true }),

      reset: () =>
        set({
          answers: { ...defaultWizardAnswers },
          businessName: '',
          completed: false,
        }),
    }),
    { name: 'ai-orchestration-wizard' }
  )
)
