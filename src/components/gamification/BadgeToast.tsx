import { useEffect } from 'react'
import { useGamificationStore } from '@/stores/gamificationStore'
import { getBadgeDefinition } from '@/data/gamification'

export function BadgeToast() {
  const pendingBadgeToast = useGamificationStore((s) => s.pendingBadgeToast)
  const clearToast = useGamificationStore((s) => s.clearToast)

  useEffect(() => {
    if (!pendingBadgeToast) return
    const timer = setTimeout(() => clearToast(), 4000)
    return () => clearTimeout(timer)
  }, [pendingBadgeToast, clearToast])

  if (!pendingBadgeToast) return null

  const badge = getBadgeDefinition(pendingBadgeToast)
  if (!badge) return null

  return (
    <div className="animate-fade-in-up fixed bottom-6 right-6 z-[60] flex items-center gap-3 rounded-2xl border border-amber-200 bg-white px-5 py-4 shadow-xl">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-2xl">
        {badge.icon}
      </div>
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-600">
          🏅 Lencana Baru!
        </p>
        <p className="font-semibold text-slate-800">{badge.title}</p>
        <p className="text-xs text-slate-500">{badge.description}</p>
      </div>
    </div>
  )
}
