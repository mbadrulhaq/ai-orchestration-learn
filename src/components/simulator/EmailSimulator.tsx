import { useState } from 'react'
import { Mail, Send } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { ExecutionLog } from './ExecutionLog'
import { runWorkflow } from '@/engine/workflowRunner'
import { getTemplate } from '@/data/templates'
import type { ExecutionStep } from '@/types'
import { useProgressStore } from '@/stores/progressStore'
import { useGamificationStore, awardModuleCompleteBonus } from '@/stores/gamificationStore'
import { XP_REWARDS } from '@/data/gamification'

interface EmailSimulatorProps {
  moduleId: string
  sampleInputs: string[]
}

export function EmailSimulator({ moduleId, sampleInputs }: EmailSimulatorProps) {
  const [subject, setSubject] = useState('Inquiry Produk')
  const [body, setBody] = useState('')
  const [draft, setDraft] = useState('')
  const [steps, setSteps] = useState<ExecutionStep[]>([])
  const [activeIndex, setActiveIndex] = useState(-1)
  const [isRunning, setIsRunning] = useState(false)
  const markSimulatorComplete = useProgressStore((s) => s.markSimulatorComplete)
  const awardXPForEvent = useGamificationStore((s) => s.awardXPForEvent)
  const checkAndAwardBadges = useGamificationStore((s) => s.checkAndAwardBadges)

  async function handleProcess(text?: string) {
    const emailBody = text ?? body.trim()
    if (!emailBody || isRunning) return

    setBody(emailBody)
    setDraft('')
    setSteps([])
    setActiveIndex(-1)
    setIsRunning(true)

    const template = getTemplate(moduleId)
    const result = await runWorkflow(moduleId, template, { input: emailBody, context: 'email' })

    for (let i = 0; i < result.steps.length; i++) {
      setSteps(result.steps.slice(0, i + 1))
      setActiveIndex(i)
      await new Promise((r) => setTimeout(r, 400))
    }

    setDraft(result.output)
    setIsRunning(false)
    markSimulatorComplete(moduleId)
    awardXPForEvent(`simulator:${moduleId}`, XP_REWARDS.simulatorRun)
    setTimeout(() => {
      const modules = useProgressStore.getState().modules
      awardModuleCompleteBonus(moduleId, modules)
      checkAndAwardBadges(modules)
    }, 50)
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Mail className="h-4 w-4" /> Inbox Simulator
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Subjek</label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Isi Email Masuk</label>
            <Textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Tulis atau paste email dari pelanggan..."
              rows={5}
              disabled={isRunning}
            />
          </div>
          <Button onClick={() => handleProcess()} disabled={isRunning || !body.trim()} className="w-full">
            <Send className="mr-2 h-4 w-4" /> Proses dengan Orkestrasi AI
          </Button>

          <div className="flex flex-wrap gap-2">
            {sampleInputs.map((sample) => (
              <button
                key={sample}
                onClick={() => { setBody(sample); handleProcess(sample) }}
                disabled={isRunning}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600 hover:bg-slate-50"
              >
                {sample.slice(0, 35)}...
              </button>
            ))}
          </div>

          {draft && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
              <p className="mb-2 text-xs font-semibold text-emerald-800">Draft Balasan AI:</p>
              <p className="text-sm text-emerald-900">{draft}</p>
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
