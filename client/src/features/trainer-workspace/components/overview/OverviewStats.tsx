import { useNavigate } from '@tanstack/react-router'
import { CalendarDays, ClipboardList, FileText, Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { StatCard } from '@/components/data/StatCard'
import type { OverviewData } from '../../types'

/** The four §10 counts. Each tile opens the screen where the work happens. */
export function OverviewStats({ stats }: { stats: OverviewData['stats'] }) {
  const navigate = useNavigate()
  const { t } = useTranslation('trainer')
  return (
    <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
      <StatCard
        label={t('overview.stats.upcoming')}
        value={stats.upcomingSessions}
        icon={CalendarDays}
        description={t('overview.stats.seatsBooked', {
          booked: stats.seatsBooked,
          offered: stats.seatsOffered,
        })}
        onClick={() => navigate({ to: '/trainer/sessions' })}
      />
      <StatCard
        label={t('overview.stats.assigned')}
        value={stats.assignedLearners}
        icon={Users}
        tone="maroon"
        description={t('overview.stats.assignedHint')}
        onClick={() => navigate({ to: '/trainer/learners' })}
      />
      <StatCard
        label={t('overview.stats.outstanding')}
        value={stats.attendanceOutstanding}
        icon={ClipboardList}
        tone="gold"
        description={t('overview.stats.draftScores', { count: stats.draftScores })}
        onClick={() => navigate({ to: '/trainer/attendance' })}
      />
      <StatCard
        label={t('overview.stats.marking')}
        value={stats.markingQueue}
        icon={FileText}
        tone="sky"
        description={t('overview.stats.markingHint')}
        onClick={() => navigate({ to: '/trainer/assignments' as never })}
      />
    </div>
  )
}
