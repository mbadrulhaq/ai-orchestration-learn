import { useState, type ReactNode } from 'react'
import { Eye, MousePointerClick } from 'lucide-react'
import { ObserveFlowViewer } from './ObserveFlowViewer'
import { cn } from '@/lib/utils'

type SimulatorMode = 'observe' | 'interactive'

interface SimulatorWrapperProps {
  moduleId: string
  children: ReactNode
}

export function SimulatorWrapper({ moduleId, children }: SimulatorWrapperProps) {
  const [mode, setMode] = useState<SimulatorMode>('observe')

  return (
    <div className="space-y-4">
      <div className="flex gap-1 rounded-lg border border-slate-200 bg-white p-1">
        <button
          onClick={() => setMode('observe')}
          className={cn(
            'flex flex-1 items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium transition-colors',
            mode === 'observe' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'
          )}
        >
          <Eye className="h-4 w-4" />
          Lihat Alur
        </button>
        <button
          onClick={() => setMode('interactive')}
          className={cn(
            'flex flex-1 items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium transition-colors',
            mode === 'interactive' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'
          )}
        >
          <MousePointerClick className="h-4 w-4" />
          Coba Sendiri
        </button>
      </div>

      {mode === 'observe' ? <ObserveFlowViewer moduleId={moduleId} /> : children}
    </div>
  )
}
