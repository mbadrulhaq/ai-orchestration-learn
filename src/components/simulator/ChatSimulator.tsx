import { useState } from 'react'
import { Send, Bot, User } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { ExecutionLog } from './ExecutionLog'
import { runWorkflow } from '@/engine/workflowRunner'
import { getTemplate } from '@/data/templates'
import type { ExecutionStep } from '@/types'
import { useProgressStore } from '@/stores/progressStore'
import { useGamificationStore, awardModuleCompleteBonus } from '@/stores/gamificationStore'
import { XP_REWARDS } from '@/data/gamification'

interface Message {
  role: 'user' | 'bot'
  content: string
}

interface ChatSimulatorProps {
  moduleId: string
  sampleInputs: string[]
}

export function ChatSimulator({ moduleId, sampleInputs }: ChatSimulatorProps) {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [steps, setSteps] = useState<ExecutionStep[]>([])
  const [activeIndex, setActiveIndex] = useState(-1)
  const [isRunning, setIsRunning] = useState(false)
  const [explanation, setExplanation] = useState('')
  const markSimulatorComplete = useProgressStore((s) => s.markSimulatorComplete)
  const awardXPForEvent = useGamificationStore((s) => s.awardXPForEvent)
  const checkAndAwardBadges = useGamificationStore((s) => s.checkAndAwardBadges)

  async function handleSend(text?: string) {
    const msg = text ?? input.trim()
    if (!msg || isRunning) return

    setInput('')
    setMessages((prev) => [...prev, { role: 'user', content: msg }])
    setSteps([])
    setActiveIndex(-1)
    setExplanation('')
    setIsRunning(true)

    const template = getTemplate(moduleId)
    const result = await runWorkflow(moduleId, template, { input: msg, context: 'chat' })

    for (let i = 0; i < result.steps.length; i++) {
      setSteps(result.steps.slice(0, i + 1))
      setActiveIndex(i)
      await new Promise((r) => setTimeout(r, 400))
    }

    setMessages((prev) => [...prev, { role: 'bot', content: result.output }])
    setExplanation(result.steps.find((s) => s.explanation)?.explanation ?? `Intent: ${result.intent}`)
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
          <CardTitle className="text-base">Simulator Chat</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="h-64 space-y-3 overflow-y-auto rounded-lg border border-slate-100 bg-slate-50 p-3">
            {messages.length === 0 && (
              <p className="text-center text-sm text-slate-400">Ketik pesan pelanggan atau pilih contoh di bawah</p>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`flex gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.role === 'bot' && <Bot className="mt-1 h-5 w-5 shrink-0 text-indigo-600" />}
                <div
                  className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                    m.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200'
                  }`}
                >
                  {m.content}
                </div>
                {m.role === 'user' && <User className="mt-1 h-5 w-5 shrink-0 text-slate-400" />}
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ketik pesan pelanggan..."
              disabled={isRunning}
            />
            <Button onClick={() => handleSend()} disabled={isRunning || !input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {sampleInputs.map((sample) => (
              <button
                key={sample}
                onClick={() => handleSend(sample)}
                disabled={isRunning}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                {sample.slice(0, 40)}{sample.length > 40 ? '...' : ''}
              </button>
            ))}
          </div>

          {explanation && (
            <div className="rounded-lg bg-indigo-50 p-3 text-xs text-indigo-800">
              <strong>Kenapa jalur ini?</strong> {explanation}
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
