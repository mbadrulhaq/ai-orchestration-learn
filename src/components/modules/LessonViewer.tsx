import { useState } from 'react'
import { ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import type { LessonSlide } from '@/types'
import { useProgressStore } from '@/stores/progressStore'
import { useGamificationStore, awardModuleCompleteBonus } from '@/stores/gamificationStore'
import { XP_REWARDS } from '@/data/gamification'

interface LessonViewerProps {
  moduleId: string
  lessons: LessonSlide[]
}

export function LessonViewer({ moduleId, lessons }: LessonViewerProps) {
  const [current, setCurrent] = useState(0)
  const markLessonComplete = useProgressStore((s) => s.markLessonComplete)
  const awardXPForEvent = useGamificationStore((s) => s.awardXPForEvent)
  const checkAndAwardBadges = useGamificationStore((s) => s.checkAndAwardBadges)

  const slide = lessons[current]
  const isLast = current === lessons.length - 1

  function handleNext() {
    if (isLast) {
      markLessonComplete(moduleId)
      awardXPForEvent(`lesson:${moduleId}`, XP_REWARDS.lessonComplete)
      // Check module complete bonus after state update
      setTimeout(() => {
        const modules = useProgressStore.getState().modules
        awardModuleCompleteBonus(moduleId, modules)
        checkAndAwardBadges(modules)
      }, 50)
    } else {
      setCurrent(current + 1)
    }
  }

  return (
    <Card>
      <CardContent className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <Badge variant="secondary">
            Slide {current + 1} / {lessons.length}
          </Badge>
          <div className="flex gap-1">
            {lessons.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 w-6 rounded-full transition-colors ${i <= current ? 'bg-indigo-600' : 'bg-slate-200'}`}
              />
            ))}
          </div>
        </div>

        <h3 className="mb-3 text-xl font-semibold text-slate-900">{slide.title}</h3>
        <p className="mb-4 text-slate-600 leading-relaxed">{slide.content}</p>

        {slide.example && (
          <div className="mb-4 rounded-lg border border-indigo-100 bg-indigo-50 p-4">
            <p className="mb-1 text-xs font-semibold uppercase text-indigo-600">Contoh Bisnis</p>
            <p className="text-sm text-indigo-900">{slide.example}</p>
          </div>
        )}

        {slide.tip && (
          <div className="mb-4 rounded-lg border border-amber-100 bg-amber-50 p-4">
            <p className="mb-1 text-xs font-semibold uppercase text-amber-600">Tips</p>
            <p className="text-sm text-amber-900">{slide.tip}</p>
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <Button
            variant="ghost"
            onClick={() => setCurrent(Math.max(0, current - 1))}
            disabled={current === 0}
          >
            <ChevronLeft className="mr-1 h-4 w-4" /> Sebelumnya
          </Button>

          <Button onClick={handleNext}>
            {isLast ? (
              <>
                <CheckCircle className="mr-1 h-4 w-4" /> Selesai Belajar
              </>
            ) : (
              <>
                Lanjut <ChevronRight className="ml-1 h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
