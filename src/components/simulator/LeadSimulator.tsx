import { useState } from 'react'
import { UserPlus, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Progress } from '@/components/ui/Progress'
import { Badge } from '@/components/ui/Badge'
import { ExecutionLog } from './ExecutionLog'
import { runWorkflow } from '@/engine/workflowRunner'
import { getTemplate } from '@/data/templates'
import { getNextLeadQuestion } from '@/engine/mockAI'
import type { ExecutionStep } from '@/types'
import { useProgressStore } from '@/stores/progressStore'
import { useGamificationStore, awardModuleCompleteBonus } from '@/stores/gamificationStore'
import { XP_REWARDS } from '@/data/gamification'

export function LeadSimulator() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phase, setPhase] = useState<'form' | 'questions' | 'done'>('form')
  const [questionIndex, setQuestionIndex] = useState(0)
  const [currentAnswer, setCurrentAnswer] = useState('')
  const [answers, setAnswers] = useState<string[]>([])
  const [steps, setSteps] = useState<ExecutionStep[]>([])
  const [activeIndex, setActiveIndex] = useState(-1)
  const [isRunning, setIsRunning] = useState(false)
  const [score, setScore] = useState<{ score: number; label: string; reason: string } | null>(null)
  const markSimulatorComplete = useProgressStore((s) => s.markSimulatorComplete)
  const awardXPForEvent = useGamificationStore((s) => s.awardXPForEvent)
  const checkAndAwardBadges = useGamificationStore((s) => s.checkAndAwardBadges)

  function handleFormSubmit() {
    if (!name.trim() || !email.trim()) return
    setPhase('questions')
    setQuestionIndex(0)
    setAnswers([])
  }

  async function handleAnswerSubmit() {
    if (!currentAnswer.trim()) return
    const newAnswers = [...answers, currentAnswer]
    setAnswers(newAnswers)
    setCurrentAnswer('')

    if (questionIndex < 2) {
      setQuestionIndex(questionIndex + 1)
      return
    }

    setPhase('done')
    setIsRunning(true)
    setSteps([])
    setActiveIndex(-1)

    const template = getTemplate('lead-capture')
    const result = await runWorkflow('lead-capture', template, {
      input: `${name} — ${email}`,
      leadAnswers: newAnswers,
      context: 'form',
    })

    for (let i = 0; i < result.steps.length; i++) {
      setSteps(result.steps.slice(0, i + 1))
      setActiveIndex(i)
      await new Promise((r) => setTimeout(r, 400))
    }

    setScore(result.metadata as { score: number; label: string; reason: string })
    setIsRunning(false)
    markSimulatorComplete('lead-capture')
    awardXPForEvent('simulator:lead-capture', XP_REWARDS.simulatorRun)
    setTimeout(() => {
      const modules = useProgressStore.getState().modules
      awardModuleCompleteBonus('lead-capture', modules)
      checkAndAwardBadges(modules)
    }, 50)
  }

  function reset() {
    setPhase('form')
    setName('')
    setEmail('')
    setAnswers([])
    setQuestionIndex(0)
    setSteps([])
    setScore(null)
  }

  const currentQuestion = getNextLeadQuestion(questionIndex)

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <UserPlus className="h-4 w-4" /> Lead Capture Simulator
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {phase === 'form' && (
            <>
              <Input placeholder="Nama lengkap" value={name} onChange={(e) => setName(e.target.value)} />
              <Input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <Button onClick={handleFormSubmit} className="w-full" disabled={!name.trim() || !email.trim()}>
                Submit Form <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </>
          )}

          {phase === 'questions' && currentQuestion && (
            <>
              <div className="rounded-lg bg-indigo-50 p-3">
                <p className="text-xs text-indigo-600">AI bertanya ({questionIndex + 1}/3):</p>
                <p className="text-sm font-medium text-indigo-900">{currentQuestion}</p>
              </div>
              <Input
                placeholder="Jawaban lead..."
                value={currentAnswer}
                onChange={(e) => setCurrentAnswer(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAnswerSubmit()}
              />
              <Button onClick={handleAnswerSubmit} className="w-full" disabled={!currentAnswer.trim()}>
                Kirim Jawaban
              </Button>
              <div className="space-y-1">
                {answers.map((a, i) => (
                  <p key={i} className="text-xs text-slate-500">Q{i + 1}: {a}</p>
                ))}
              </div>
            </>
          )}

          {phase === 'done' && score && (
            <div className="space-y-4">
              <div className="text-center">
                <p className="text-3xl font-bold text-indigo-600">{score.score}/100</p>
                <Badge variant={score.score >= 70 ? 'success' : score.score >= 40 ? 'warning' : 'secondary'}>
                  {score.label}
                </Badge>
              </div>
              <Progress value={score.score} />
              <p className="text-sm text-slate-600">{score.reason}</p>
              <Button variant="outline" onClick={reset} className="w-full">Coba Lagi</Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Log Orkestrasi</CardTitle>
        </CardHeader>
        <CardContent>
          <ExecutionLog steps={steps} activeIndex={activeIndex} isRunning={isRunning} />
        </CardContent>
      </Card>
    </div>
  )
}
