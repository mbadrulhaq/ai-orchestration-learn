import { cn } from '@/lib/utils'
import type { NodeType } from '@/types'
import { Zap, Brain, GitBranch, Play, Database } from 'lucide-react'

const nodeStyles: Record<NodeType, { bg: string; border: string; icon: typeof Zap }> = {
  trigger: { bg: 'bg-amber-50', border: 'border-amber-300', icon: Zap },
  ai: { bg: 'bg-indigo-50', border: 'border-indigo-300', icon: Brain },
  condition: { bg: 'bg-purple-50', border: 'border-purple-300', icon: GitBranch },
  action: { bg: 'bg-emerald-50', border: 'border-emerald-300', icon: Play },
  memory: { bg: 'bg-slate-100', border: 'border-slate-300', icon: Database },
}

interface WorkflowDiagramProps {
  nodes: { id: string; type: NodeType; label: string }[]
  activeNodeId?: string
  compact?: boolean
}

export function WorkflowDiagram({ nodes, activeNodeId, compact }: WorkflowDiagramProps) {
  return (
    <div className={cn('flex flex-wrap items-center gap-2', compact && 'gap-1.5')}>
      {nodes.map((node, i) => {
        const style = nodeStyles[node.type]
        const Icon = style.icon
        const isActive = activeNodeId === node.id

        return (
          <div key={node.id} className="flex items-center gap-2">
            <div
              className={cn(
                'flex items-center gap-1.5 rounded-lg border-2 px-2.5 py-1.5 text-xs font-medium transition-all',
                style.bg,
                style.border,
                isActive && 'node-active ring-2 ring-indigo-400',
                compact && 'px-2 py-1 text-[11px]'
              )}
            >
              <Icon className="h-3 w-3 shrink-0" />
              <span>{node.label}</span>
            </div>
            {i < nodes.length - 1 && (
              <span className="text-slate-300">→</span>
            )}
          </div>
        )
      })}
    </div>
  )
}

export function NodeTypeLegend() {
  const types: { type: NodeType; label: string }[] = [
    { type: 'trigger', label: 'Trigger' },
    { type: 'ai', label: 'AI Step' },
    { type: 'condition', label: 'Kondisi' },
    { type: 'action', label: 'Aksi' },
    { type: 'memory', label: 'Memori' },
  ]

  return (
    <div className="flex flex-wrap gap-3">
      {types.map(({ type, label }) => {
        const style = nodeStyles[type]
        const Icon = style.icon
        return (
          <div key={type} className="flex items-center gap-1.5 text-xs text-slate-600">
            <div className={cn('rounded p-1', style.bg, style.border, 'border')}>
              <Icon className="h-3 w-3" />
            </div>
            {label}
          </div>
        )
      })}
    </div>
  )
}
