import { useState } from 'react'
import { CheckCircle2, XCircle, Trophy, RefreshCw, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent } from '@/components/ui/Card'
import { Progress } from '@/components/ui/Progress'
import { getQuiz } from '@/data/quizzes'
import { XP_REWARDS } from '@/data/gamification'
import { useProgressStore } from '@/stores/progressStore'
import { useGamificationStore, awardModuleCompleteBonus } from '@/stores/gamificationStore'
import { cn } from '@/lib/utils'

type Phase = 'idle' | 'answering' | 'results'

interface QuizTabProps {
  moduleId: string
}

export function QuizTab({ moduleId }: QuizTabProps) {
  const quiz = getQuiz(moduleId)
  const getProgress = useProgressStore((s) => s.getProgress)
  const markQuizPassed = useProgressStore((s) => s.markQuizPassed)
  const awardXPForEvent = useGamificationStore((s) => s.awardXPForEvent)
  const checkAndAwardBadges = useGamificationStore((s) => s.checkAndAwardBadges)

  const progressPercent = getProgress(moduleId)
  const alreadyPassed = useProgressStore((s) => s.modules[moduleId]?.quizPassed ?? false)

  const [phase, setPhase] = useState<Phase>('idle')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [answers, setAnswers] = useState<Record<string, string>>({})

  if (!quiz) return null

  const questions = quiz.questions
  const currentQ = questions[currentIndex]
  const totalQ = questions.length
  const score = Object.entries(answers).filter(([qId, aId]) => {
    const q = questions.find((q) => q.id === qId)
    return q?.correctId === aId
  }).length
  const passed = score >= 3

  function startQuiz() {
    setPhase('answering')
    setCurrentIndex(0)
    setSelectedId(null)
    setRevealed(false)
    setAnswers({})
  }

  function handleSelect(optionId: string) {
    if (revealed) return
    setSelectedId(optionId)
    setRevealed(true)
    setAnswers((prev) => ({ ...prev, [currentQ.id]: optionId }))
  }

  function handleNext() {
    if (currentIndex < totalQ - 1) {
      setCurrentIndex((i) => i + 1)
      setSelectedId(null)
      setRevealed(false)
    } else {
      setPhase('results')
      if (passed && !alreadyPassed) {
        markQuizPassed(moduleId)
        awardXPForEvent(`quiz:${moduleId}`, XP_REWARDS.quizPassed)
        setTimeout(() => {
          const modules = useProgressStore.getState().modules
          awardModuleCompleteBonus(moduleId, modules)
          checkAndAwardBadges(modules)
        }, 50)
      }
    }
  }

  if (phase === 'idle') {
    return (
      <div className="mx-auto max-w-xl space-y-6 py-4">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100">
            <BookOpen className="h-8 w-8 text-indigo-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Kuis Pemahaman</h2>
          <p className="mt-1 text-sm text-slate-500">
            {totalQ} soal pilihan ganda · Lulus jika benar ≥3 dari {totalQ}
          </p>
        </div>

        {alreadyPassed && (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
            <Trophy className="h-5 w-5 text-emerald-600" />
            <div>
              <p className="text-sm font-semibold text-emerald-800">Sudah Lulus!</p>
              <p className="text-xs text-emerald-600">XP +{XP_REWARDS.quizPassed} sudah diterima. Bisa mengulang untuk latihan.</p>
            </div>
          </div>
        )}

        <Card>
          <CardContent className="p-5">
            <p className="mb-3 text-sm font-medium text-slate-700">Topik yang diuji:</p>
            <ul className="space-y-1.5">
              {questions.map((q, i) => (
                <li key={q.id} className="flex items-start gap-2 text-sm text-slate-600">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                    {i + 1}
                  </span>
                  {q.question.length > 70 ? q.question.slice(0, 70) + '…' : q.question}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <div className="flex justify-center">
          <Button size="lg" onClick={startQuiz}>
            {alreadyPassed ? 'Ulangi Kuis' : 'Mulai Kuis'}
          </Button>
        </div>
      </div>
    )
  }

  if (phase === 'answering') {
    const isCorrect = revealed && selectedId === currentQ.correctId

    return (
      <div className="mx-auto max-w-xl space-y-5 py-4">
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Soal {currentIndex + 1} dari {totalQ}</span>
            <span>Benar: {Object.entries(answers).filter(([qId, aId]) => questions.find((q) => q.id === qId)?.correctId === aId).length}</span>
          </div>
          <Progress value={((currentIndex) / totalQ) * 100} />
        </div>

        <p className="text-base font-semibold text-slate-900">{currentQ.question}</p>

        <div className="space-y-2.5">
          {currentQ.options.map((opt) => {
            const isSelected = selectedId === opt.id
            const isCorrectOpt = opt.id === currentQ.correctId

            return (
              <button
                key={opt.id}
                onClick={() => handleSelect(opt.id)}
                disabled={revealed}
                className={cn(
                  'flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all',
                  !revealed && 'hover:border-indigo-300 hover:bg-indigo-50',
                  revealed && isCorrectOpt && 'border-emerald-400 bg-emerald-50 text-emerald-900',
                  revealed && isSelected && !isCorrect && 'border-red-400 bg-red-50 text-red-900',
                  !revealed && 'border-slate-200'
                )}
              >
                <span className={cn(
                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold',
                  revealed && isCorrectOpt && 'border-emerald-500 bg-emerald-500 text-white',
                  revealed && isSelected && !isCorrect && 'border-red-500 bg-red-500 text-white',
                  (!revealed || (!isCorrectOpt && !isSelected)) && 'border-slate-300 text-slate-600'
                )}>
                  {opt.id}
                </span>
                <span className="flex-1">{opt.text}</span>
                {revealed && isCorrectOpt && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />}
                {revealed && isSelected && !isCorrect && <XCircle className="h-5 w-5 shrink-0 text-red-500" />}
              </button>
            )
          })}
        </div>

        {revealed && (
          <div className={cn(
            'rounded-xl border p-4 text-sm',
            isCorrect ? 'border-emerald-200 bg-emerald-50' : 'border-amber-200 bg-amber-50'
          )}>
            <p className={cn('mb-1 font-semibold', isCorrect ? 'text-emerald-800' : 'text-amber-800')}>
              {isCorrect ? '✓ Benar!' : '✗ Belum tepat'}
            </p>
            <p className={cn(isCorrect ? 'text-emerald-700' : 'text-amber-700')}>
              {currentQ.explanation}
            </p>
          </div>
        )}

        {revealed && (
          <div className="flex justify-end">
            <Button onClick={handleNext}>
              {currentIndex < totalQ - 1 ? 'Soal Berikutnya →' : 'Lihat Hasil'}
            </Button>
          </div>
        )}
      </div>
    )
  }

  // phase === 'results'
  return (
    <div className="mx-auto max-w-xl space-y-6 py-4 text-center">
      <div className={cn(
        'mx-auto flex h-20 w-20 items-center justify-center rounded-full',
        passed ? 'bg-emerald-100' : 'bg-red-100'
      )}>
        {passed
          ? <Trophy className="h-10 w-10 text-emerald-600" />
          : <XCircle className="h-10 w-10 text-red-500" />
        }
      </div>

      <div>
        <p className="text-3xl font-bold text-slate-900">{score}/{totalQ}</p>
        <p className={cn('mt-1 text-lg font-semibold', passed ? 'text-emerald-700' : 'text-red-600')}>
          {passed ? 'Lulus!' : 'Belum Lulus'}
        </p>
        {passed && !alreadyPassed && (
          <Badge className="mt-2 bg-amber-500 text-white">+{XP_REWARDS.quizPassed} XP</Badge>
        )}
        {passed && alreadyPassed && (
          <p className="mt-2 text-sm text-slate-500">XP sudah diterima sebelumnya</p>
        )}
      </div>

      <div className="space-y-2 text-left">
        {questions.map((q, i) => {
          const userAns = answers[q.id]
          const correct = userAns === q.correctId
          return (
            <div key={q.id} className={cn(
              'flex items-start gap-2 rounded-lg border p-3 text-sm',
              correct ? 'border-emerald-100 bg-emerald-50' : 'border-red-100 bg-red-50'
            )}>
              {correct
                ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
              }
              <div className="flex-1">
                <p className="font-medium text-slate-700">Soal {i + 1}</p>
                <p className="text-xs text-slate-500">
                  Jawaban Anda: <strong>{userAns ?? '-'}</strong>
                  {!correct && <> · Benar: <strong>{q.correctId}</strong></>}
                </p>
              </div>
            </div>
          )
        })}
      </div>

      {!passed && (
        <p className="text-sm text-slate-600">
          Perlu benar ≥3 dari {totalQ} untuk lulus. Baca kembali materi lalu coba lagi!
        </p>
      )}

      <div className="flex justify-center gap-3">
        <Button variant="outline" onClick={startQuiz}>
          <RefreshCw className="mr-2 h-4 w-4" /> Coba Lagi
        </Button>
        {passed && (
          <Button onClick={() => setPhase('idle')}>
            Selesai
          </Button>
        )}
      </div>
    </div>
  )
}
