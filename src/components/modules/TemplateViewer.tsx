import { Link } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { WorkflowDiagram, NodeTypeLegend } from '@/components/workflow/WorkflowDiagram'
import { getTemplate } from '@/data/templates'
import { useProgressStore } from '@/stores/progressStore'
import { useEffect } from 'react'
import { ExportPanel } from '@/components/wizard/ExportPanel'
import { PromptLibraryPanel } from '@/components/wizard/PromptLibraryPanel'
import { useWizardStore } from '@/stores/wizardStore'
import { useGamificationStore, awardModuleCompleteBonus } from '@/stores/gamificationStore'
import { XP_REWARDS } from '@/data/gamification'

interface TemplateViewerProps {
  moduleId: string
}

export function TemplateViewer({ moduleId }: TemplateViewerProps) {
  const template = getTemplate(moduleId)
  const markTemplateViewed = useProgressStore((s) => s.markTemplateViewed)
  const { businessName, answers } = useWizardStore()
  const awardXPForEvent = useGamificationStore((s) => s.awardXPForEvent)
  const checkAndAwardBadges = useGamificationStore((s) => s.checkAndAwardBadges)

  useEffect(() => {
    markTemplateViewed(moduleId)
    awardXPForEvent(`template:${moduleId}`, XP_REWARDS.templateViewed)
    setTimeout(() => {
      const modules = useProgressStore.getState().modules
      awardModuleCompleteBonus(moduleId, modules)
      checkAndAwardBadges(modules)
    }, 50)
  }, [moduleId, markTemplateViewed, awardXPForEvent, checkAndAwardBadges])

  const displayNodes = template.nodes.slice(0, 8)

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{template.name}</CardTitle>
          <CardDescription>Template workflow siap pakai — edit di Playground</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <NodeTypeLegend />
          <div className="overflow-x-auto rounded-lg border border-slate-100 bg-slate-50 p-4">
            <WorkflowDiagram nodes={displayNodes} />
          </div>
          <p className="text-sm text-slate-500">
            Workflow ini punya {template.nodes.length} node dan {template.edges.length} koneksi.
            Setiap node mewakili langkah orkestrasi yang berjalan otomatis.
          </p>
          <Link to={`/playground?template=${moduleId}`}>
            <Button variant="outline">
              <ExternalLink className="mr-2 h-4 w-4" /> Edit di Playground
            </Button>
          </Link>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Detail Node</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 sm:grid-cols-2">
            {template.nodes.map((node) => (
              <div key={node.id} className="rounded-lg border border-slate-100 p-3">
                <p className="text-sm font-medium">{node.label}</p>
                {node.description && (
                  <p className="text-xs text-slate-500">{node.description}</p>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <ExportPanel
        moduleId={moduleId}
        businessName={businessName || 'Bisnis Saya'}
        answers={answers}
      />

      <PromptLibraryPanel
        moduleId={moduleId}
        businessName={businessName || 'Bisnis Saya'}
      />
    </div>
  )
}
