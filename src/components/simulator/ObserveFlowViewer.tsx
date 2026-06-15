import { useState } from 'react'
import { Eye, Play, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { ExecutionLog } from './ExecutionLog'
import { WorkflowDiagram } from '@/components/workflow/WorkflowDiagram'
import { runWorkflow, type RunOptions } from '@/engine/workflowRunner'
import { getTemplate } from '@/data/templates'
import type { ExecutionStep } from '@/types'
import { getObserveScenarios, type ObserveScenario } from '@/data/observeScenarios'
import { cn } from '@/lib/utils'

interface ObserveFlowViewerProps {
  moduleId: string
}

export function ObserveFlowViewer({ moduleId }: ObserveFlowViewerProps) {
  const scenarios = getObserveScenarios(moduleId)
  const [selectedId, setSelectedId] = useState(scenarios[0]?.id ?? '')
  const [steps, setSteps] = useState<ExecutionStep[]>([])
  const [activeIndex, setActiveIndex] = useState(-1)
  const [isRunning, setIsRunning] = useState(false)
  const [output, setOutput] = useState('')
  const [activeNodeId, setActiveNodeId] = useState<string | undefined>()
  const [hasPlayed, setHasPlayed] = useState(false)

  const scenario = scenarios.find((s) => s.id === selectedId) ?? scenarios[0]
  const template = getTemplate(moduleId)
  const displayNodes = template.nodes.slice(0, 6).map((n) => ({
    id: n.id,
    type: n.type,
    label: n.label,
  }))

  async function playScenario(sc?: ObserveScenario) {
    const s = sc ?? scenario
    if (!s || isRunning) return

    setSteps([])
    setActiveIndex(-1)
    setOutput('')
    setActiveNodeId(undefined)
    setIsRunning(true)
    setHasPlayed(true)

    const runOpts: RunOptions = {
      input: s.input,
      context: s.runOptions?.context,
      leadAnswers: s.runOptions?.leadAnswers,
      selectedSlotId: s.runOptions?.selectedSlotId,
      platform: s.runOptions?.platform,
      scheduleDay: s.runOptions?.scheduleDay,
    }

    const result = await runWorkflow(moduleId, template, runOpts)

    for (let i = 0; i < result.steps.length; i++) {
      const step = result.steps[i]
      setSteps(result.steps.slice(0, i + 1))
      setActiveIndex(i)
      setActiveNodeId(step.nodeId)
      await new Promise((r) => setTimeout(r, 700))
    }

    setOutput(result.output)
    setActiveNodeId(undefined)
    setIsRunning(false)
  }

  function selectScenario(id: string) {
    setSelectedId(id)
    setSteps([])
    setActiveIndex(-1)
    setOutput('')
    setActiveNodeId(undefined)
    setHasPlayed(false)
  }

  if (scenarios.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-sm text-slate-500">
          Belum ada skenario demo untuk modul ini.
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-indigo-100 bg-indigo-50 p-4">
        <div className="flex items-start gap-3">
          <Eye className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
          <div>
            <p className="font-medium text-indigo-900">Mode Lihat Alur</p>
            <p className="text-sm text-indigo-700">
              Pilih skenario di bawah, lalu tekan Putar untuk melihat orkestrasi berjalan otomatis — tanpa perlu input apapun.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {scenarios.map((s) => (
          <button
            key={s.id}
            onClick={() => selectScenario(s.id)}
            className={cn(
              'rounded-xl border p-4 text-left transition-all',
              selectedId === s.id
                ? 'border-indigo-400 bg-indigo-50 ring-2 ring-indigo-200'
                : 'border-slate-200 bg-white hover:border-indigo-200'
            )}
          >
            <p className="mb-1 text-sm font-semibold text-slate-900">{s.title}</p>
            <p className="text-xs text-slate-500">{s.description}</p>
          </button>
        ))}
      </div>

      {scenario && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base">{scenario.title}</CardTitle>
              <p className="mt-1 text-sm text-slate-500">{scenario.description}</p>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={() => playScenario()}
                disabled={isRunning}
              >
                <Play className="mr-1 h-4 w-4" />
                {isRunning ? 'Memutar...' : 'Putar Alur'}
              </Button>
              {hasPlayed && !isRunning && (
                <Button size="sm" variant="outline" onClick={() => playScenario()}>
                  <RotateCcw className="mr-1 h-4 w-4" /> Ulangi
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
              <Badge variant="secondary" className="mb-2">{scenario.inputLabel ?? 'Input'}</Badge>
              <p className="text-sm text-slate-800">"{scenario.input}"</p>
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-100 bg-white p-3">
              <p className="mb-2 text-xs font-medium text-slate-500">Diagram Alur (node aktif di-highlight)</p>
              <WorkflowDiagram nodes={displayNodes} activeNodeId={activeNodeId} compact />
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Log Orkestrasi</CardTitle>
        </CardHeader>
        <CardContent>
          <ExecutionLog steps={steps} activeIndex={activeIndex} isRunning={isRunning} />
          {output && !isRunning && (
            <div className="mt-4 animate-fade-in-up rounded-lg border border-emerald-200 bg-emerald-50 p-4">
              <p className="mb-1 text-xs font-semibold text-emerald-800">Hasil Akhir</p>
              <p className="whitespace-pre-line text-sm text-emerald-900">{output}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
