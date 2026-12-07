import { Clock, Users, CalendarDays, TrendingUp } from 'lucide-react';
import { formatMinutes } from '@/utils/format';
import type { WorkloadSummary } from '@/lib/types';

interface StatCardsProps {
  summary: WorkloadSummary;
  participantCount: number;
}

export function StatCards({ summary, participantCount }: StatCardsProps) {
  const avgMinutes =
    summary.meeting_count > 0
      ? Math.round(summary.total_minutes / summary.meeting_count)
      : 0;
  const topParticipant = summary.by_participant[0];

  const stats = [
    {
      icon: Clock,
      label: 'Total meeting time',
      value: formatMinutes(summary.total_minutes),
      hint: `${summary.meeting_count} meeting${summary.meeting_count === 1 ? '' : 's'} logged`,
    },
    {
      icon: CalendarDays,
      label: 'Average per meeting',
      value: formatMinutes(avgMinutes),
      hint: 'Across current filters',
    },
    {
      icon: TrendingUp,
      label: 'Most loaded',
      value: topParticipant ? topParticipant.name : '—',
      hint: topParticipant
        ? `${formatMinutes(topParticipant.minutes)} in ${topParticipant.meetings} meeting${topParticipant.meetings === 1 ? '' : 's'}`
        : 'No participants yet',
    },
    {
      icon: Users,
      label: 'People involved',
      value: String(
        summary.by_participant.filter((p) => p.minutes > 0).length || participantCount
      ),
      hint: `${participantCount} on the team`,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {stats.map(({ icon: Icon, label, value, hint }) => (
        <div key={label} className="card p-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-surface-100 flex items-center justify-center text-surface-700">
              <Icon size={18} />
            </div>
            <span className="text-xs font-medium text-surface-700 uppercase tracking-wide">
              {label}
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-surface-900 truncate">{value}</p>
          <p className="mt-1 text-xs text-surface-700">{hint}</p>
        </div>
      ))}
    </div>
  );
}
