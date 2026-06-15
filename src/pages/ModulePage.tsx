import { useParams, Navigate } from 'react-router-dom'
import { useState } from 'react'
import { Layout } from '@/components/layout/Layout'
import { Badge } from '@/components/ui/Badge'
import { Progress } from '@/components/ui/Progress'
import { LessonViewer } from '@/components/modules/LessonViewer'
import { TemplateViewer } from '@/components/modules/TemplateViewer'
import { ChatSimulator } from '@/components/simulator/ChatSimulator'
import { EmailSimulator } from '@/components/simulator/EmailSimulator'
import { LeadSimulator } from '@/components/simulator/LeadSimulator'
import { SchedulingSimulator } from '@/components/simulator/SchedulingSimulator'
import { SimulatorWrapper } from '@/components/simulator/SimulatorWrapper'
import { SocialContentSimulator } from '@/components/simulator/SocialContentSimulator'
import { QuizTab } from '@/components/modules/QuizTab'
import { WhatsAppSimulator } from '@/components/simulator/WhatsAppSimulator'
import { getModule } from '@/data/modules'
import { useProgressStore } from '@/stores/progressStore'
import { cn } from '@/lib/utils'

type Tab = 'belajar' | 'simulator' | 'template' | 'kuis'

export function ModulePage() {
  const { moduleId } = useParams<{ moduleId: string }>()
  const mod = moduleId ? getModule(moduleId) : undefined
  const [tab, setTab] = useState<Tab>('belajar')
  const getProgress = useProgressStore((s) => s.getProgress)

  if (!mod) return <Navigate to="/" replace />

  const tabs: { id: Tab; label: string }[] = [
    { id: 'belajar', label: 'Belajar' },
    { id: 'simulator', label: 'Simulator' },
    { id: 'template', label: 'Template' },
    { id: 'kuis', label: 'Kuis' },
  ]

  function renderSimulator() {
    const m = mod!
    const interactive = (() => {
      switch (m.id) {
        case 'chatbot-faq':
          return <ChatSimulator moduleId={m.id} sampleInputs={m.sampleInputs} />
        case 'email-auto':
          return <EmailSimulator moduleId={m.id} sampleInputs={m.sampleInputs} />
        case 'lead-capture':
          return <LeadSimulator />
        case 'scheduling':
          return <SchedulingSimulator sampleInputs={m.sampleInputs} />
        case 'social-content':
          return <SocialContentSimulator moduleId={m.id} sampleInputs={m.sampleInputs} />
        case 'whatsapp-bot':
          return <WhatsAppSimulator moduleId={m.id} />
        default:
          return null
      }
    })()

    return (
      <SimulatorWrapper moduleId={m.id}>
        {interactive}
      </SimulatorWrapper>
    )
  }

  return (
    <Layout>
      <div className="mb-6">
        <Badge variant="secondary" className="mb-2">{mod.businessExample}</Badge>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{mod.title}</h1>
        <p className="mt-1 text-slate-600">{mod.description}</p>
        <div className="mt-3 flex items-center gap-2">
          <Progress value={getProgress(mod.id)} className="max-w-xs flex-1" />
          <span className="text-sm text-slate-500">{getProgress(mod.id)}%</span>
        </div>
      </div>

      <div className="mb-6 flex gap-1 rounded-lg border border-slate-200 bg-white p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'flex-1 rounded-md px-4 py-2 text-sm font-medium transition-colors',
              tab === t.id ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'belajar' && <LessonViewer moduleId={mod.id} lessons={mod.lessons} />}
      {tab === 'simulator' && renderSimulator()}
      {tab === 'template' && <TemplateViewer moduleId={mod.id} />}
      {tab === 'kuis' && <QuizTab moduleId={mod.id} />}
    </Layout>
  )
}
