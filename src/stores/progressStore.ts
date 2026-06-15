import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ModuleProgress, ProgressState } from '@/types'
import { getModuleProgressPercent, isModuleComplete } from '@/types'

const defaultProgress = (): ModuleProgress => ({
  lessonCompleted: false,
  simulatorCompleted: false,
  templateViewed: false,
  quizPassed: false,
})

// Ensure old persisted data (missing quizPassed) is safely merged
function safeProgress(p: Partial<ModuleProgress> | undefined): ModuleProgress {
  const d = defaultProgress()
  if (!p) return d
  return {
    lessonCompleted: p.lessonCompleted ?? d.lessonCompleted,
    simulatorCompleted: p.simulatorCompleted ?? d.simulatorCompleted,
    templateViewed: p.templateViewed ?? d.templateViewed,
    quizPassed: p.quizPassed ?? d.quizPassed,
  }
}

interface ProgressStore {
  modules: ProgressState
  markLessonComplete: (moduleId: string) => void
  markSimulatorComplete: (moduleId: string) => void
  markTemplateViewed: (moduleId: string) => void
  markQuizPassed: (moduleId: string) => void
  getProgress: (moduleId: string) => number
  isComplete: (moduleId: string) => boolean
  overallProgress: () => number
  resetAll: () => void
}

export const useProgressStore = create<ProgressStore>()(
  persist(
    (set, get) => ({
      modules: {},

      markLessonComplete: (moduleId) =>
        set((state) => ({
          modules: {
            ...state.modules,
            [moduleId]: {
              ...safeProgress(state.modules[moduleId]),
              lessonCompleted: true,
            },
          },
        })),

      markSimulatorComplete: (moduleId) =>
        set((state) => ({
          modules: {
            ...state.modules,
            [moduleId]: {
              ...safeProgress(state.modules[moduleId]),
              simulatorCompleted: true,
            },
          },
        })),

      markTemplateViewed: (moduleId) =>
        set((state) => ({
          modules: {
            ...state.modules,
            [moduleId]: {
              ...safeProgress(state.modules[moduleId]),
              templateViewed: true,
            },
          },
        })),

      markQuizPassed: (moduleId) =>
        set((state) => ({
          modules: {
            ...state.modules,
            [moduleId]: {
              ...safeProgress(state.modules[moduleId]),
              quizPassed: true,
            },
          },
        })),

      getProgress: (moduleId) => {
        const p = safeProgress(get().modules[moduleId])
        return getModuleProgressPercent(p)
      },

      isComplete: (moduleId) => {
        const p = safeProgress(get().modules[moduleId])
        return isModuleComplete(p)
      },

      overallProgress: () => {
        const ids = [
          'chatbot-faq',
          'email-auto',
          'lead-capture',
          'scheduling',
          'social-content',
          'whatsapp-bot',
        ]
        const total = ids.reduce((sum, id) => sum + get().getProgress(id), 0)
        return Math.round(total / ids.length)
      },

      resetAll: () => set({ modules: {} }),
    }),
    { name: 'ai-orchestration-progress' }
  )
)
