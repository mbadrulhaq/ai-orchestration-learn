import { getTemplate } from '../data/templates'
import { getPromptPack, fillPromptTemplate } from '../data/promptLibrary'
import { checklistToMarkdown } from '../data/implementationChecklists'
import type { WizardAnswers } from '../data/wizardConfig'
import { getRecommendations } from '../data/wizardConfig'
import { getStackForBudget, suggestBudget } from '../data/stackRecommendations'

export interface ImplementationPack {
  generatedAt: string
  businessName: string
  primaryModule: string
  workflow: ReturnType<typeof getTemplate>
  prompts: ReturnType<typeof getPromptPack>
  checklistMarkdown: string
  stack: ReturnType<typeof getStackForBudget>
  recommendations: ReturnType<typeof getRecommendations>
}

export function buildImplementationPack(
  moduleId: string,
  answers: WizardAnswers,
  businessName = 'Bisnis Saya'
): ImplementationPack {
  const budget = answers.budget ?? suggestBudget(answers.messagesPerDay)
  const vars = {
    NAMA_BISNIS: businessName,
    FAQ_DATABASE: '[Isi FAQ Anda di sini]',
    INPUT: '[Pesan pelanggan]',
    BRAND_VOICE: 'ramah dan profesional',
    TARGET_AUDIENCE: 'pelanggan UMKM',
  }

  const rawPrompts = getPromptPack(moduleId)
  const prompts = rawPrompts
    ? {
        ...rawPrompts,
        systemPrompt: fillPromptTemplate(rawPrompts.systemPrompt, vars),
        nodePrompts: rawPrompts.nodePrompts.map((np: { nodeId: string; nodeLabel: string; usage: string; prompt: string }) => ({
          ...np,
          prompt: fillPromptTemplate(np.prompt, vars),
        })),
      }
    : undefined

  return {
    generatedAt: new Date().toISOString(),
    businessName,
    primaryModule: moduleId,
    workflow: getTemplate(moduleId),
    prompts,
    checklistMarkdown: checklistToMarkdown(moduleId, businessName),
    stack: getStackForBudget(budget),
    recommendations: getRecommendations(answers),
  }
}

export function packToJson(pack: ImplementationPack): string {
  return JSON.stringify(pack, null, 2)
}

export function packToMarkdown(pack: ImplementationPack): string {
  let md = `# Paket Implementasi Orkestrasi AI\n`
  md += `**${pack.businessName}** | ${new Date(pack.generatedAt).toLocaleDateString('id-ID')}\n\n`
  md += `## Workflow: ${pack.workflow.name}\n\n`
  md += `### Node\n`
  pack.workflow.nodes.forEach((n: { label: string; type: string; description?: string }) => {
    md += `- **${n.label}** (${n.type})${n.description ? `: ${n.description}` : ''}\n`
  })
  md += `\n### Koneksi\n`
  pack.workflow.edges.forEach((e: { source: string; target: string; label?: string }) => {
    md += `- ${e.source} → ${e.target}${e.label ? ` [${e.label}]` : ''}\n`
  })

  if (pack.prompts) {
    md += `\n## System Prompt\n\`\`\`\n${pack.prompts.systemPrompt}\n\`\`\`\n\n`
    md += `## Prompt per Node\n\n`
    pack.prompts.nodePrompts.forEach((np: { nodeId: string; nodeLabel: string; usage: string; prompt: string }) => {
      md += `### ${np.nodeLabel}\n*${np.usage}*\n\`\`\`\n${np.prompt}\n\`\`\`\n\n`
    })
  }

  md += `\n## Stack Rekomendasi: ${pack.stack.label}\n`
  md += `${pack.stack.description} (${pack.stack.monthlyCost})\n\n`
  pack.stack.tools.forEach((t: { name: string; role: string; price: string }) => {
    md += `- **${t.name}** — ${t.role} (${t.price})\n`
  })
  md += `\n### Langkah Setup\n`
  pack.stack.steps.forEach((s: string, i: number) => {
    md += `${i + 1}. ${s}\n`
  })

  md += `\n---\n\n${pack.checklistMarkdown}`
  return md
}

export function downloadFile(content: string, filename: string, mime = 'text/plain') {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
