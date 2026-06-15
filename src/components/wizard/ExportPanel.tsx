import { Download, FileJson, FileText, CheckSquare } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { buildImplementationPack, packToJson, packToMarkdown, downloadFile } from '@/lib/exportPack'
import type { WizardAnswers } from '@/data/wizardConfig'
import { defaultWizardAnswers } from '@/data/wizardConfig'

interface ExportPanelProps {
  moduleId: string
  businessName?: string
  answers?: WizardAnswers
}

export function ExportPanel({ moduleId, businessName = 'Bisnis Saya', answers }: ExportPanelProps) {
  const wizardAnswers = answers ?? defaultWizardAnswers

  function handleExportJson() {
    const pack = buildImplementationPack(moduleId, wizardAnswers, businessName)
    downloadFile(packToJson(pack), `orkestrasi-${moduleId}.json`, 'application/json')
  }

  function handleExportMarkdown() {
    const pack = buildImplementationPack(moduleId, wizardAnswers, businessName)
    downloadFile(packToMarkdown(pack), `implementasi-${moduleId}.md`, 'text/markdown')
  }

  function handleExportChecklist() {
    const pack = buildImplementationPack(moduleId, wizardAnswers, businessName)
    downloadFile(pack.checklistMarkdown, `checklist-${moduleId}.md`, 'text/markdown')
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Export Paket Implementasi</CardTitle>
        <CardDescription>
          Download workflow, prompt, checklist, dan rekomendasi stack siap pakai
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={handleExportJson}>
          <FileJson className="mr-2 h-4 w-4" /> JSON Workflow
        </Button>
        <Button variant="outline" size="sm" onClick={handleExportMarkdown}>
          <FileText className="mr-2 h-4 w-4" /> Panduan Lengkap (.md)
        </Button>
        <Button variant="outline" size="sm" onClick={handleExportChecklist}>
          <CheckSquare className="mr-2 h-4 w-4" /> Checklist (.md)
        </Button>
        <Button size="sm" onClick={handleExportMarkdown}>
          <Download className="mr-2 h-4 w-4" /> Download Semua
        </Button>
      </CardContent>
    </Card>
  )
}
