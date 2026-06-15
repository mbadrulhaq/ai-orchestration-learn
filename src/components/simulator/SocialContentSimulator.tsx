import { useState } from 'react'
import { Sparkles, Send } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { ExecutionLog } from './ExecutionLog'
import { runWorkflow } from '@/engine/workflowRunner'
import { getTemplate } from '@/data/templates'
import type { ExecutionStep } from '@/types'
import { useProgressStore } from '@/stores/progressStore'
import { useGamificationStore, awardModuleCompleteBonus } from '@/stores/gamificationStore'
import { XP_REWARDS } from '@/data/gamification'

interface SocialContentSimulatorProps {
  moduleId: string
  sampleInputs: string[]
}

export function SocialContentSimulator({ moduleId, sampleInputs }: SocialContentSimulatorProps) {
  const [brief, setBrief] = useState('')
  const [platform, setPlatform] = useState('Instagram')
  const [output, setOutput] = useState('')
  const [steps, setSteps] = useState<ExecutionStep[]>([])
  const [activeIndex, setActiveIndex] = useState(-1)
  const [isRunning, setIsRunning] = useState(false)
  const markSimulatorComplete = useProgressStore((s) => s.markSimulatorComplete)
  const awardXPForEvent = useGamificationStore((s) => s.awardXPForEvent)
  const checkAndAwardBadges = useGamificationStore((s) => s.checkAndAwardBadges)

  async function handleGenerate(text?: string) {
    const input = text ?? brief.trim()
    if (!input || isRunning) return

    setBrief(input)
    setOutput('')
    setSteps([])
    setActiveIndex(-1)
    setIsRunning(true)

    const template = getTemplate(moduleId)
    const result = await runWorkflow(moduleId, template, {
      input,
      context: 'social',
      platform,
    })

    for (let i = 0; i < result.steps.length; i++) {
      setSteps(result.steps.slice(0, i + 1))
      setActiveIndex(i)
      await new Promise((r) => setTimeout(r, 400))
    }

    setOutput(result.output)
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
            <Sparkles className="h-4 w-4" /> Generator Konten Sosmed
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Platform</label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              disabled={isRunning}
            >
              <option>Instagram</option>
              <option>TikTok</option>
              <option>Instagram + TikTok</option>
              <option>Facebook</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">Brief Konten</label>
            <Textarea
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              placeholder="Contoh: Serum Vitamin C 20ml, harga Rp 89.000, diskon 15% weekend..."
              rows={4}
              disabled={isRunning}
            />
          </div>

          <Button onClick={() => handleGenerate()} disabled={isRunning || !brief.trim()} className="w-full">
            <Send className="mr-2 h-4 w-4" /> Generate Caption & Hashtag
          </Button>

          <div className="flex flex-wrap gap-2">
            {sampleInputs.map((sample) => (
              <button
                key={sample}
                onClick={() => handleGenerate(sample)}
                disabled={isRunning}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600 hover:bg-slate-50"
              >
                {sample.slice(0, 35)}...
              </button>
            ))}
          </div>

          {output && (
            <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-4">
              <div className="mb-2 flex items-center gap-2">
                <Badge>Preview Posting</Badge>
                <Badge variant="secondary">{platform}</Badge>
              </div>
              <p className="whitespace-pre-line text-sm text-indigo-900">{output}</p>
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
