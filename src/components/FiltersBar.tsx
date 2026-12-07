import { Filter, RotateCcw } from 'lucide-react';
import { MEETING_TYPES } from '@/lib/types';
import type { MeetingFilters, TeamMember } from '@/lib/types';

interface FiltersBarProps {
  filters: MeetingFilters;
  members: TeamMember[];
  onChange: (filters: MeetingFilters) => void;
}

const inputClass =
  'rounded-lg border border-surface-200 bg-white px-3 py-2 text-sm text-surface-900 ' +
  'focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 transition';

export function FiltersBar({ filters, members, onChange }: FiltersBarProps) {
  const set = (patch: Partial<MeetingFilters>) => onChange({ ...filters, ...patch });
  const hasFilters = Boolean(filters.from || filters.to || filters.type || filters.participantId);

  return (
    <section className="card p-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex items-center gap-2 text-surface-700 pb-2 pr-1">
          <Filter size={16} />
          <span className="text-sm font-semibold">Filters</span>
        </div>

        <div>
          <label className="label" htmlFor="filter-from">From</label>
          <input
            id="filter-from"
            type="date"
            className={inputClass}
            value={filters.from ?? ''}
            onChange={(e) => set({ from: e.target.value || undefined })}
          />
        </div>

        <div>
          <label className="label" htmlFor="filter-to">To</label>
          <input
            id="filter-to"
            type="date"
            className={inputClass}
            value={filters.to ?? ''}
            onChange={(e) => set({ to: e.target.value || undefined })}
          />
        </div>

        <div>
          <label className="label" htmlFor="filter-participant">Participant</label>
          <select
            id="filter-participant"
            className={inputClass}
            value={filters.participantId ?? ''}
            onChange={(e) => set({ participantId: e.target.value || undefined })}
          >
            <option value="">All participants</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="filter-type">Meeting type</label>
          <select
            id="filter-type"
            className={inputClass}
            value={filters.type ?? ''}
            onChange={(e) => set({ type: e.target.value || undefined })}
          >
            <option value="">All types</option>
            {MEETING_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={() => onChange({})}
            className="btn-secondary pb-2"
          >
            <RotateCcw size={14} />
            Reset
          </button>
        )}
      </div>
    </section>
  );
}
