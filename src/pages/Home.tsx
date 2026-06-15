import React from 'react'
import { Link } from 'react-router-dom'
import {
  MessageCircle,
  Mail,
  UserPlus,
  Calendar,
  Share2,
  ArrowRight,
  Sparkles,
  Zap,
  Brain,
  GitBranch,
  Play,
  Database,
} from 'lucide-react'
import { Layout } from '@/components/layout/Layout'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Progress } from '@/components/ui/Progress'
import { Button } from '@/components/ui/Button'
import { modules, introContent } from '@/data/modules'
import { useProgressStore } from '@/stores/progressStore'

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  MessageCircle,
  Mail,
  UserPlus,
  Calendar,
  Share2,
}

const blockIcons = [Zap, Brain, GitBranch, Play, Database]

export function Home() {
  const getProgress = useProgressStore((s) => s.getProgress)
  const isComplete = useProgressStore((s) => s.isComplete)
  const overallProgress = useProgressStore((s) => s.overallProgress())

  return (
    <Layout>
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-indigo-600" />
          <Badge>Belajar Interaktif</Badge>
        </div>
        <h1 className="mb-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Belajar Orkestrasi AI untuk Bisnis
        </h1>
        <p className="max-w-2xl text-slate-600">
          Kuasai workflow AI paling dibutuhkan UMKM: chatbot, email otomatis, lead capture, penjadwalan, dan konten sosmed — tanpa perlu coding.
        </p>
      </div>

      <Card className="mb-8 overflow-hidden border-indigo-200 bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <CardContent className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Belum tahu mulai dari mana?</h2>
            <p className="mt-1 text-sm text-indigo-100">
              Wizard 5 menit → rekomendasi workflow, stack tools, estimasi ROI, dan paket implementasi siap download.
            </p>
          </div>
          <Link to="/wizard">
            <Button size="lg" className="bg-white text-indigo-700 hover:bg-indigo-50">
              Mulai Wizard Bisnis <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </CardContent>
      </Card>

      <Card className="mb-8 border-indigo-100 bg-gradient-to-br from-indigo-50 to-white">
        <CardContent className="p-6">
          <h2 className="mb-3 text-lg font-semibold">{introContent.title}</h2>
          {introContent.paragraphs.map((p, i) => (
            <p key={i} className="mb-2 text-sm text-slate-600 leading-relaxed">{p}</p>
          ))}
          <div className="mt-4 grid gap-3 sm:grid-cols-5">
            {introContent.blocks.map((block, i) => {
              const Icon = blockIcons[i]
              return (
                <div key={block.name} className="rounded-lg border border-indigo-100 bg-white p-3 text-center">
                  <Icon className="mx-auto mb-1 h-5 w-5 text-indigo-600" />
                  <p className="text-xs font-semibold">{block.name}</p>
                  <p className="text-[11px] text-slate-500">{block.desc}</p>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Modul Pembelajaran</h2>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <span>Total progress</span>
          <span className="font-semibold text-indigo-600">{overallProgress}%</span>
        </div>
      </div>

      <div className="mb-4">
        <Progress value={overallProgress} className="h-2" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((mod) => {
          const Icon = iconMap[mod.icon]
          const progress = getProgress(mod.id)
          const done = isComplete(mod.id)

          return (
            <Link key={mod.id} to={`/modul/${mod.id}`}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
                      {Icon
                        ? <Icon className="h-5 w-5 text-indigo-600" />
                        : <span className="text-xl">{mod.icon}</span>
                      }
                    </div>
                    {done && <Badge variant="success">Selesai</Badge>}
                  </div>
                  <CardTitle className="mt-2">{mod.title}</CardTitle>
                  <CardDescription>{mod.subtitle}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="mb-3 text-sm text-slate-500">{mod.description}</p>
                  <div className="mb-3 flex items-center gap-2">
                    <Progress value={progress} className="flex-1" />
                    <span className="text-xs text-slate-500">{progress}%</span>
                  </div>
                  <div className="flex items-center text-sm font-medium text-indigo-600">
                    Mulai belajar <ArrowRight className="ml-1 h-4 w-4" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      <div className="mt-8 text-center">
        <Link to="/playground">
          <Button variant="outline" size="lg">
            Buka Playground Workflow Builder
          </Button>
        </Link>
      </div>
    </Layout>
  )
}
