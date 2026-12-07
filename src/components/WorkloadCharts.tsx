import { formatMinutes, typeColor } from '@/utils/format';
import type { ParticipantWorkload, TypeWorkload } from '@/lib/types';

interface WorkloadChartsProps {
  byParticipant: ParticipantWorkload[];
  byType: TypeWorkload[];
}

function BarRow({
  label,
  sublabel,
  value,
  maxValue,
  color,
}: {
  label: string;
  sublabel: string;
  value: number;
  maxValue: number;
  color: string;
}) {
  const pct = maxValue > 0 ? Math.max((value / maxValue) * 100, 2) : 0;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 mb-1">
        <span className="text-sm font-medium text-surface-900 truncate">{label}</span>
        <span className="text-xs font-semibold text-surface-700 whitespace-nowrap">
          {sublabel}
        </span>
      </div>
      <div className="h-2.5 rounded-full bg-surface-100 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

export function WorkloadCharts({ byParticipant, byType }: WorkloadChartsProps) {
  const maxParticipant = Math.max(...byParticipant.map((p) => p.minutes), 1);
  const maxType = Math.max(...byType.map((t) => t.minutes), 1);
  const activeParticipants = byParticipant.filter((p) => p.minutes > 0);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
      <section className="card p-5">
        <h2 className="text-sm font-semibold text-surface-900 mb-1">
          Time per participant
        </h2>
        <p className="text-xs text-surface-700 mb-4">
          Total meeting minutes each person is in
        </p>
        {activeParticipants.length === 0 ? (
          <p className="py-8 text-sm text-surface-700 text-center">
            No participant workload for this view yet.
          </p>
        ) : (
          <div className="space-y-4">
            {activeParticipants.map((p) => (
              <BarRow
                key={p.id}
                label={p.name}
                sublabel={`${formatMinutes(p.minutes)} · ${p.meetings} meeting${p.meetings === 1 ? '' : 's'}`}
                value={p.minutes}
                maxValue={maxParticipant}
                color="#0f172a"
              />
            ))}
          </div>
        )}
      </section>

      <section className="card p-5">
        <h2 className="text-sm font-semibold text-surface-900 mb-1">
          Time by meeting type
        </h2>
        <p className="text-xs text-surface-700 mb-4">
          Where the hours are going, by category
        </p>
        {byType.length === 0 ? (
          <p className="py-8 text-sm text-surface-700 text-center">
            No meetings match this view yet.
          </p>
        ) : (
          <div className="space-y-4">
            {byType.map((t) => (
              <BarRow
                key={t.type}
                label={t.type}
                sublabel={`${formatMinutes(t.minutes)} · ${t.meetings} meeting${t.meetings === 1 ? '' : 's'}`}
                value={t.minutes}
                maxValue={maxType}
                color={typeColor(t.type)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
