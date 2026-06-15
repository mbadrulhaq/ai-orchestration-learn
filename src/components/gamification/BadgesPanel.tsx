import { BADGE_DEFINITIONS } from '@/data/gamification'
import { useGamificationStore } from '@/stores/gamificationStore'
import { cn } from '@/lib/utils'

export function BadgesPanel() {
  const earnedBadges = useGamificationStore((s) => s.earnedBadges)
  const earnedIds = new Set(earnedBadges.map((b) => b.badgeId))

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {BADGE_DEFINITIONS.map((badge) => {
        const earned = earnedIds.has(badge.id)
        return (
          <div
            key={badge.id}
            className={cn(
              'flex flex-col items-center gap-1.5 rounded-xl border p-4 text-center transition-all',
              earned
                ? 'border-amber-200 bg-amber-50 shadow-sm'
                : 'border-slate-100 bg-slate-50 opacity-50'
            )}
          >
            <span className={cn('text-3xl', !earned && 'grayscale')}>{badge.icon}</span>
            <p className="text-xs font-semibold text-slate-800">{badge.title}</p>
            <p className="text-[11px] text-slate-500 leading-tight">{badge.description}</p>
            {earned && (
              <span className="mt-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                Diperoleh ✓
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}
