import { useState } from 'react'
import { Copy, Check, FileText } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { getPromptPack, fillPromptTemplate } from '@/data/promptLibrary'
import { cn } from '@/lib/utils'

interface PromptLibraryPanelProps {
  moduleId: string
  businessName?: string
  className?: string
}

export function PromptLibraryPanel({ moduleId, businessName = 'Bisnis Saya', className }: PromptLibraryPanelProps) {
  const pack = getPromptPack(moduleId)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  if (!pack) return null

  const vars = {
    NAMA_BISNIS: businessName,
    FAQ_DATABASE: '[Isi FAQ Anda]',
    INPUT: '[Input pelanggan]',
    BRAND_VOICE: 'ramah dan profesional',
    TARGET_AUDIENCE: 'pelanggan UMKM',
    TIKET_ID: '2847',
    NOMOR: '2847',
    JAWABAN: '[Jawaban lead]',
    JAWABAN_SEBELUMNYA: '[Riwayat jawaban]',
    NAMA_LEAD: '[Nama lead]',
    SLOT_LIST: '[Slot dari kalender]',
    TANGGAL: '[Tanggal]',
    JAM: '[Jam]',
    LOKASI: '[Lokasi/link]',
    JENIS_LAYANAN: '[Jenis layanan]',
    NAMA: '[Nama pelanggan]',
    TIPE_KONTEN: '[product/promo/education]',
  }

  async function copyText(text: string, id: string) {
    await navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const systemPrompt = fillPromptTemplate(pack.systemPrompt, vars)

  return (
    <div className={cn('space-y-4', className)}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <FileText className="h-4 w-4" /> Prompt Library
          </CardTitle>
          <CardDescription>
            Copy prompt ke ChatGPT, Make.com, atau n8n — ganti teks dalam {'{kurung kurawal}'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border border-indigo-100 bg-indigo-50 p-4">
            <div className="mb-2 flex items-center justify-between">
              <Badge>System Prompt</Badge>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => copyText(systemPrompt, 'system')}
              >
                {copiedId === 'system' ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <pre className="whitespace-pre-wrap text-xs text-indigo-900">{systemPrompt}</pre>
          </div>

          {pack.nodePrompts.map((np) => {
            const filled = fillPromptTemplate(np.prompt, vars)
            return (
              <div key={np.nodeId} className="rounded-lg border border-slate-100 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{np.nodeLabel}</p>
                    <p className="text-xs text-slate-500">{np.usage}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyText(filled, np.nodeId)}
                  >
                    {copiedId === np.nodeId ? (
                      <> <Check className="mr-1 h-3 w-3 text-emerald-600" /> Tersalin</>
                    ) : (
                      <> <Copy className="mr-1 h-3 w-3" /> Copy</>
                    )}
                  </Button>
                </div>
                <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap rounded bg-slate-50 p-3 text-xs text-slate-700">
                  {filled}
                </pre>
              </div>
            )
          })}
        </CardContent>
      </Card>
    </div>
  )
}
