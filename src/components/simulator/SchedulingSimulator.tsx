import { useState } from 'react'
import { Calendar, Check } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { ExecutionLog } from './ExecutionLog'
import { runWorkflow } from '@/engine/workflowRunner'
import { getTemplate } from '@/data/templates'
import { AVAILABLE_SLOTS } from '@/engine/mockAI'
import type { ExecutionStep } from '@/types'
import { useProgressStore } from '@/stores/progressStore'
import { useGamificationStore, awardModuleCompleteBonus } from '@/stores/gamificationStore'
import { XP_REWARDS } from '@/data/gamification'
import { cn } from '@/lib/utils'

interface SchedulingSimulatorProps {
  sampleInputs: string[]
}

export function SchedulingSimulator({ sampleInputs }: SchedulingSimulatorProps) {
  const [input, setInput] = useState('')
  const [phase, setPhase] = useState<'request' | 'select' | 'done'>('request')
  const [steps, setSteps] = useState<ExecutionStep[]>([])
  const [activeIndex, setActiveIndex] = useState(-1)
  const [isRunning, setIsRunning] = useState(false)
  const [output, setOutput] = useState('')
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null)
  const markSimulatorComplete = useProgressStore((s) => s.markSimulatorComplete)
  const awardXPForEvent = useGamificationStore((s) => s.awardXPForEvent)
  const checkAndAwardBadges = useGamificationStore((s) => s.checkAndAwardBadges)

  async function handleRequest(text?: string) {
    const msg = text ?? input.trim()
    if (!msg || isRunning) return

    setInput(msg)
    setPhase('select')
    setIsRunning(true)
    setSteps([])

    const template = getTemplate('scheduling')
    const result = await runWorkflow('scheduling', template, { input: msg, context: 'booking' })

    for (let i = 0; i < result.steps.length; i++) {
      setSteps(result.steps.slice(0, i + 1))
      setActiveIndex(i)
      await new Promise((r) => setTimeout(r, 400))
    }

    setOutput(result.output)
    setIsRunning(false)
  }

  async function handleSlotSelect(slotId: string) {
    setSelectedSlot(slotId)
    setIsRunning(true)
    setSteps([])

    const template = getTemplate('scheduling')
    const result = await runWorkflow('scheduling', template, {
      input: input,
      context: 'booking',
      selectedSlotId: slotId,
    })

    for (let i = 0; i < result.steps.length; i++) {
      setSteps(result.steps.slice(0, i + 1))
      setActiveIndex(i)
      await new Promise((r) => setTimeout(r, 400))
    }

    setOutput(result.output)
    setPhase('done')
    setIsRunning(false)
    markSimulatorComplete('scheduling')
    awardXPForEvent('simulator:scheduling', XP_REWARDS.simulatorRun)
    setTimeout(() => {
      const modules = useProgressStore.getState().modules
      awardModuleCompleteBonus('scheduling', modules)
      checkAndAwardBadges(modules)
    }, 50)
  }

  function reset() {
    setPhase('request')
    setInput('')
    setSteps([])
    setOutput('')
    setSelectedSlot(null)
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Calendar className="h-4 w-4" /> Booking Simulator
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {phase === 'request' && (
            <>
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Contoh: Saya mau jadwalkan konsultasi bisnis"
                disabled={isRunning}
              />
              <Button onClick={() => handleRequest()} disabled={isRunning || !input.trim()} className="w-full">
                Minta Jadwal
              </Button>
              <div className="flex flex-wrap gap-2">
                {sampleInputs.map((s) => (
                  <button
                    key={s}
                    onClick={() => handleRequest(s)}
                    disabled={isRunning}
                    className="rounded-full border border-slate-200 px-3 py-1 text-xs hover:bg-slate-50"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </>
          )}

          {(phase === 'select' || phase === 'done') && (
            <>
              {output && phase === 'select' && (
                <div className="rounded-lg bg-indigo-50 p-3 text-sm text-indigo-900">{output}</div>
              )}

              {phase !== 'done' && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Pilih slot tersedia:</p>
                  {AVAILABLE_SLOTS.map((slot) => (
                    <button
                      key={slot.id}
                      onClick={() => slot.available && handleSlotSelect(slot.id)}
                      disabled={!slot.available || isRunning}
                      className={cn(
                        'flex w-full items-center justify-between rounded-lg border p-3 text-left text-sm transition-colors',
                        slot.available ? 'hover:border-indigo-300 hover:bg-indigo-50' : 'opacity-50 cursor-not-allowed',
                        selectedSlot === slot.id && 'border-indigo-500 bg-indigo-50'
                      )}
                    >
                      <div>
                        <p className="font-medium">{slot.day}, {slot.date}</p>
                        <p className="text-slate-500">{slot.time}</p>
                      </div>
                      {slot.available ? (
                        <Badge variant="success">Tersedia</Badge>
                      ) : (
                        <Badge variant="secondary">Penuh</Badge>
                      )}
                    </button>
                  ))}
                </div>
              )}

              {phase === 'done' && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                  <div className="mb-2 flex items-center gap-2 text-emerald-800">
                    <Check className="h-5 w-5" />
                    <span className="font-semibold">Booking Berhasil!</span>
                  </div>
                  <p className="whitespace-pre-line text-sm text-emerald-900">{output}</p>
                  <Button variant="outline" onClick={reset} className="mt-3 w-full">Coba Lagi</Button>
                </div>
              )}
            </>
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
