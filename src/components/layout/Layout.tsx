import { Link, useLocation } from 'react-router-dom'
import { Brain, Home, LayoutGrid, Wand2, Trophy } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useGamificationStore } from '@/stores/gamificationStore'
import { getLevelForXP, getLevelProgress } from '@/data/gamification'
import { BadgeToast } from '@/components/gamification/BadgeToast'

export function Header() {
  const location = useLocation()
  const totalXP = useGamificationStore((s) => s.totalXP)
  const earnedBadges = useGamificationStore((s) => s.earnedBadges)
  const level = getLevelForXP(totalXP)
  const progressPct = getLevelProgress(totalXP)
  // SVG ring: r=12, circumference = 2π×12 ≈ 75.4
  const circumference = 75.4
  const strokeDash = (progressPct / 100) * circumference

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-semibold text-slate-900">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
            <Brain className="h-4 w-4 text-white" />
          </div>
          <span className="hidden sm:inline">Orkestrasi AI</span>
        </Link>

        <nav className="flex items-center gap-1">
          <Link
            to="/"
            className={cn(
              'flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              location.pathname === '/' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'
            )}
          >
            <Home className="h-4 w-4" />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>
          <Link
            to="/wizard"
            className={cn(
              'flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              location.pathname === '/wizard' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'
            )}
          >
            <Wand2 className="h-4 w-4" />
            <span className="hidden sm:inline">Wizard</span>
          </Link>
          <Link
            to="/playground"
            className={cn(
              'flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              location.pathname === '/playground' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'
            )}
          >
            <LayoutGrid className="h-4 w-4" />
            <span className="hidden sm:inline">Playground</span>
          </Link>
        </nav>

        {/* XP / Level Display */}
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1 sm:flex">
            <Trophy className="h-3.5 w-3.5 text-amber-500" />
            <span className="text-xs text-slate-500">{earnedBadges.length} lencana</span>
          </div>
          <div className="hidden flex-col items-end sm:flex">
            <span className={cn('text-xs font-semibold', level.textClass)}>{level.name}</span>
            <span className="text-[11px] text-slate-400">{totalXP} XP</span>
          </div>
          {/* Circular progress ring */}
          <div className="relative h-9 w-9">
            <svg className="h-9 w-9 -rotate-90" viewBox="0 0 32 32">
              <circle
                cx="16" cy="16" r="12"
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="3"
              />
              <circle
                cx="16" cy="16" r="12"
                fill="none"
                stroke="#6366f1"
                strokeWidth="3"
                strokeDasharray={`${strokeDash} ${circumference}`}
                strokeLinecap="round"
                className="transition-all duration-500"
              />
            </svg>
            <span className={cn(
              'absolute inset-0 flex items-center justify-center text-[8px] font-bold',
              level.textClass
            )}>
              {level.name.slice(0, 3)}
            </span>
          </div>
        </div>
      </div>
    </header>
  )
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      <BadgeToast />
    </div>
  )
}
