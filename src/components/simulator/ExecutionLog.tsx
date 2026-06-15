import { cn } from '@/lib/utils'
import type { ExecutionStep, NodeType } from '@/types'
import { Zap, Brain, GitBranch, Play, Database, ChevronRight } from 'lucide-react'

const icons: Record<NodeType, typeof Zap> = {
  trigger: Zap,
  ai: Brain,
  condition: GitBranch,
  action: Play,
  memory: Database,
}

const colors: Record<NodeType, string> = {
  trigger: 'border-amber-200 bg-amber-50',
  ai: 'border-indigo-200 bg-indigo-50',
  condition: 'border-purple-200 bg-purple-50',
  action: 'border-emerald-200 bg-emerald-50',
  memory: 'border-slate-200 bg-slate-50',
}

interface ExecutionLogProps {
  steps: ExecutionStep[]
  activeIndex?: number
  isRunning?: boolean
}

export function ExecutionLog({ steps, activeIndex = -1, isRunning }: ExecutionLogProps) {
  if (steps.length === 0 && !isRunning) {
    return (
      <div className="rounded-lg border border-dashed border-slate-200 p-8 text-center text-sm text-slate-400">
        Jalankan simulasi untuk melihat alur orkestrasi node-by-node
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {steps.map((step, i) => {
        const Icon = icons[step.nodeType]
        const isActive = i === activeIndex
        const isPast = i < activeIndex

        return (
          <div
            key={`${step.nodeId}-${i}`}
            className={cn(
              'animate-fade-in-up rounded-lg border p-3 transition-all',
              colors[step.nodeType],
              isActive && 'node-active ring-2 ring-indigo-400',
              isPast && 'opacity-70'
            )}
          >
            <div className="flex items-start gap-2">
              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-600" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-800">{step.nodeLabel}</span>
                  <ChevronRight className="h-3 w-3 text-slate-400" />
                  <span className="text-xs text-slate-600">{step.message}</span>
                </div>
                {step.explanation && (
                  <p className="mt-1 text-xs text-slate-500 italic">{step.explanation}</p>
                )}
              </div>
            </div>
          </div>
        )
      })}
      {isRunning && (
        <div className="flex items-center gap-2 px-3 py-2 text-xs text-indigo-600">
          <div className="h-2 w-2 animate-pulse rounded-full bg-indigo-600" />
          Menjalankan orkestrasi...
        </div>
      )}
    </div>
  )
}
