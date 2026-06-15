import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Sparkles,
  Clock,
  Coins,
  Layers,
} from 'lucide-react'
import { Layout } from '@/components/layout/Layout'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Progress } from '@/components/ui/Progress'
import { Input } from '@/components/ui/Input'
import { ExportPanel } from '@/components/wizard/ExportPanel'
import { PromptLibraryPanel } from '@/components/wizard/PromptLibraryPanel'
import {
  businessTypes,
  channels,
  problems,
  calculateROI,
  getRecommendations,
  type BudgetTier,
} from '@/data/wizardConfig'
import { stackRecommendations, getStackForBudget, suggestBudget } from '@/data/stackRecommendations'
import { useWizardStore } from '@/stores/wizardStore'
import { modules } from '@/data/modules'
import { cn } from '@/lib/utils'
import { useGamificationStore } from '@/stores/gamificationStore'

const STEPS = ['Bisnis', 'Channel', 'Masalah', 'Volume', 'Budget', 'Hasil']

export function Wizard() {
  const { answers, businessName, setAnswer, setBusinessName, markCompleted, completed } = useWizardStore()
  const markWizardDone = useGamificationStore((s) => s.markWizardDone)
  const [step, setStep] = useState(completed ? STEPS.length - 1 : 0)

  const isResult = step === STEPS.length - 1
  const progress = Math.round((step / (STEPS.length - 1)) * 100)

  const recommendations = getRecommendations(answers)
  const roi = calculateROI(answers.messagesPerDay, answers.minutesPerMessage)
  const suggestedBudget = suggestBudget(answers.messagesPerDay)
  const activeBudget = answers.budget ?? suggestedBudget
  const stack = getStackForBudget(activeBudget)

  const primaryModule = modules.find((m) => m.id === recommendations.primary)
  const secondaryModules = recommendations.secondary
    .map((id) => modules.find((m) => m.id === id))
    .filter(Boolean)

  function next() {
    if (step < STEPS.length - 1) {
      const nextStep = step + 1
      setStep(nextStep)
      if (nextStep === STEPS.length - 1) { markCompleted(); markWizardDone() }
    }
  }

  function back() {
    if (step > 0) setStep(step - 1)
  }

  function canNext(): boolean {
    switch (step) {
      case 0: return !!answers.businessType && businessName.trim().length > 0
      case 1: return !!answers.channel
      case 2: return !!answers.problem
      case 3: return answers.messagesPerDay > 0
      case 4: return !!answers.budget
      default: return true
    }
  }

  return (
    <Layout>
      <div className="mb-6">
        <Link to="/" className="mb-4 inline-flex items-center text-sm text-slate-500 hover:text-indigo-600">
          <ArrowLeft className="mr-1 h-4 w-4" /> Kembali ke Dashboard
        </Link>
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-indigo-600" />
          <Badge>Wizard Bisnis</Badge>
        </div>
        <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
          Bangun Workflow Bisnis Saya
        </h1>
        <p className="mt-1 text-slate-600">
          5 pertanyaan singkat → rekomendasi workflow, stack tools, estimasi ROI, dan paket implementasi.
        </p>
      </div>

      <div className="mb-6">
        <div className="mb-2 flex justify-between text-xs text-slate-500">
          <span>Langkah {step + 1} dari {STEPS.length}: {STEPS[step]}</span>
          <span>{progress}%</span>
        </div>
        <Progress value={progress} />
      </div>

      {!isResult && (
        <Card className="mb-6">
          <CardContent className="p-6">
            {step === 0 && (
              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium">Nama bisnis Anda</label>
                  <Input
                    placeholder="Contoh: Glow Skincare"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                  />
                </div>
                <p className="text-sm font-medium text-slate-700">Jenis bisnis</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {businessTypes.map((b) => (
                    <button
                      key={b.id}
                      onClick={() => setAnswer('businessType', b.id)}
                      className={cn(
                        'rounded-xl border p-4 text-left transition-all',
                        answers.businessType === b.id
                          ? 'border-indigo-400 bg-indigo-50 ring-2 ring-indigo-200'
                          : 'hover:border-indigo-200'
                      )}
                    >
                      <p className="font-semibold">{b.label}</p>
                      <p className="text-xs text-slate-500">{b.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-3">
                <p className="text-sm font-medium">Channel utama pelanggan</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {channels.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setAnswer('channel', c.id)}
                      className={cn(
                        'rounded-xl border p-4 text-left',
                        answers.channel === c.id ? 'border-indigo-400 bg-indigo-50 ring-2 ring-indigo-200' : 'hover:border-indigo-200'
                      )}
                    >
                      <p className="font-semibold">{c.label}</p>
                      <p className="text-xs text-slate-500">{c.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-3">
                <p className="text-sm font-medium">Masalah terbesar yang ingin diotomasi</p>
                {problems.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setAnswer('problem', p.id)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-xl border p-4 text-left',
                      answers.problem === p.id ? 'border-indigo-400 bg-indigo-50 ring-2 ring-indigo-200' : 'hover:border-indigo-200'
                    )}
                  >
                    <div className="flex-1">
                      <p className="font-semibold">{p.label}</p>
                      <p className="text-xs text-slate-500">{p.desc}</p>
                    </div>
                    {answers.problem === p.id && <Check className="h-5 w-5 text-indigo-600" />}
                  </button>
                ))}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <p className="text-sm text-slate-600">Untuk estimasi ROI — berapa volume pekerjaan repetitif Anda?</p>
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Pesan/chat/email per hari: <strong>{answers.messagesPerDay}</strong>
                  </label>
                  <input
                    type="range"
                    min={5}
                    max={200}
                    step={5}
                    value={answers.messagesPerDay}
                    onChange={(e) => setAnswer('messagesPerDay', Number(e.target.value))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>5</span><span>200</span>
                  </div>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Menit per pesan (balas manual): <strong>{answers.minutesPerMessage} menit</strong>
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={15}
                    value={answers.minutesPerMessage}
                    onChange={(e) => setAnswer('minutesPerMessage', Number(e.target.value))}
                    className="w-full"
                  />
                </div>
                <Card className="border-emerald-100 bg-emerald-50">
                  <CardContent className="p-4">
                    <p className="text-sm font-medium text-emerald-800">Estimasi awal (70% otomasi):</p>
                    <p className="text-2xl font-bold text-emerald-700">
                      Hemat ~{calculateROI(answers.messagesPerDay, answers.minutesPerMessage).hoursSaved} jam/minggu
                    </p>
                    <p className="text-sm text-emerald-600">
                      ≈ Rp {calculateROI(answers.messagesPerDay, answers.minutesPerMessage).rupiahSaved.toLocaleString('id-ID')}/bulan
                    </p>
                  </CardContent>
                </Card>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <p className="text-sm text-slate-600">
                  Budget bulanan untuk otomasi. Rekomendasi untuk volume Anda:{' '}
                  <Badge variant="success">{getStackForBudget(suggestedBudget).label}</Badge>
                </p>
                {stackRecommendations.map((s) => (
                  <button
                    key={s.tier}
                    onClick={() => setAnswer('budget', s.tier as BudgetTier)}
                    className={cn(
                      'flex w-full items-start gap-3 rounded-xl border p-4 text-left',
                      answers.budget === s.tier ? 'border-indigo-400 bg-indigo-50 ring-2 ring-indigo-200' : 'hover:border-indigo-200',
                      s.tier === suggestedBudget && answers.budget !== s.tier && 'border-emerald-200'
                    )}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold">{s.label}</p>
                        <Badge variant="secondary">{s.monthlyCost}</Badge>
                        {s.tier === suggestedBudget && <Badge variant="success">Rekomendasi</Badge>}
                      </div>
                      <p className="mt-1 text-xs text-slate-500">{s.description}</p>
                      <p className="mt-1 text-xs text-indigo-600">{s.bestFor}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            <div className="mt-6 flex justify-between">
              <Button variant="ghost" onClick={back} disabled={step === 0}>
                <ArrowLeft className="mr-1 h-4 w-4" /> Sebelumnya
              </Button>
              <Button onClick={next} disabled={!canNext()}>
                {step === 4 ? 'Lihat Hasil' : 'Lanjut'} <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {isResult && (
        <div className="space-y-6">
          <Card className="border-indigo-100 bg-gradient-to-br from-indigo-50 to-white">
            <CardHeader>
              <CardTitle>Rekomendasi untuk {businessName || 'Bisnis Anda'}</CardTitle>
              <CardDescription>{recommendations.workflowSummary}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="mb-2 text-sm font-medium text-slate-600">Modul prioritas</p>
                <Link to={`/modul/${recommendations.primary}`}>
                  <Card className="border-indigo-200 transition-shadow hover:shadow-md">
                    <CardContent className="flex items-center justify-between p-4">
                      <div>
                        <Badge className="mb-1">Mulai di sini</Badge>
                        <p className="font-semibold">{primaryModule?.title}</p>
                        <p className="text-sm text-slate-500">{primaryModule?.subtitle}</p>
                      </div>
                      <ArrowRight className="h-5 w-5 text-indigo-600" />
                    </CardContent>
                  </Card>
                </Link>
              </div>

              {secondaryModules.length > 0 && (
                <div>
                  <p className="mb-2 text-sm font-medium text-slate-600">Modul lanjutan</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {secondaryModules.map((mod) => mod && (
                      <Link key={mod.id} to={`/modul/${mod.id}`}>
                        <Card className="transition-shadow hover:shadow-sm">
                          <CardContent className="p-3">
                            <p className="text-sm font-medium">{mod.title}</p>
                            <p className="text-xs text-slate-500">{mod.subtitle}</p>
                          </CardContent>
                        </Card>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardContent className="flex items-center gap-3 p-4">
                <Clock className="h-8 w-8 text-indigo-600" />
                <div>
                  <p className="text-2xl font-bold">{roi.hoursSaved}j</p>
                  <p className="text-xs text-slate-500">Hemat/minggu ({Math.round(roi.automationRate * 100)}% otomasi)</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-3 p-4">
                <Coins className="h-8 w-8 text-emerald-600" />
                <div>
                  <p className="text-2xl font-bold">Rp {(roi.rupiahSaved / 1000).toFixed(0)}rb</p>
                  <p className="text-xs text-slate-500">Estimasi hemat/bulan</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-3 p-4">
                <Layers className="h-8 w-8 text-purple-600" />
                <div>
                  <p className="text-lg font-bold">{stack.label}</p>
                  <p className="text-xs text-slate-500">{stack.monthlyCost}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Layers className="h-4 w-4" /> Stack Builder — {stack.label}
              </CardTitle>
              <CardDescription>{stack.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2 sm:grid-cols-2">
                {stack.tools.map((t) => (
                  <div key={t.name} className="rounded-lg border border-slate-100 p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">{t.name}</p>
                      <Badge variant="secondary">{t.price}</Badge>
                    </div>
                    <p className="text-xs text-slate-500">{t.role}</p>
                  </div>
                ))}
              </div>
              <div>
                <p className="mb-2 text-sm font-medium">Langkah implementasi</p>
                <ol className="space-y-2">
                  {stack.steps.map((s, i) => (
                    <li key={i} className="flex gap-2 text-sm text-slate-600">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                        {i + 1}
                      </span>
                      {s}
                    </li>
                  ))}
                </ol>
              </div>
            </CardContent>
          </Card>

          <ExportPanel
            moduleId={recommendations.primary}
            businessName={businessName}
            answers={{ ...answers, budget: activeBudget }}
          />

          <PromptLibraryPanel
            moduleId={recommendations.primary}
            businessName={businessName}
          />

          <div className="flex flex-wrap gap-3">
            <Link to={`/modul/${recommendations.primary}`}>
              <Button size="lg">
                Mulai Belajar Modul Prioritas <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Button variant="outline" size="lg" onClick={() => setStep(0)}>
              Ulangi Wizard
            </Button>
          </div>
        </div>
      )}
    </Layout>
  )
}
