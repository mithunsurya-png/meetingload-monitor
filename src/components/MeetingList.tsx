import { useState } from 'react';
import { Trash2, Pencil, Clock } from 'lucide-react';
import type { Meeting, TeamMember } from '@/lib/types';
import { formatDateTime, formatMinutes, typeColor } from '@/utils/format';

interface MeetingListProps {
  meetings: Meeting[];
  members: TeamMember[];
  onEdit: (meeting: Meeting) => void;
  onDelete: (meeting: Meeting) => void;
  deletingId: string | null;
}

export function MeetingList({
  meetings,
  members,
  onEdit,
  onDelete,
  deletingId,
}: MeetingListProps) {
  const [confirmId, setConfirmId] = useState<string | null>(null);

  if (meetings.length === 0) {
    return (
      <section className="card p-10 text-center">
        <p className="text-sm font-medium text-surface-900">No meetings found</p>
        <p className="text-sm text-surface-700 mt-1">
          Log your first meeting or loosen the filters above.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-3">
      {meetings.map((m) => {
        const participants = members.filter((mem) =>
          m.participant_ids.includes(mem.id)
        );
        return (
          <article key={m.id} className="card p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold text-white"
                    style={{ backgroundColor: typeColor(m.type) }}
                  >
                    {m.type}
                  </span>
                  <h3 className="text-sm font-semibold text-surface-900 truncate">
                    {m.title}
                  </h3>
                </div>
                <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-surface-700">
                  <span>{formatDateTime(m.starts_at)}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock size={12} />
                    {formatMinutes(m.duration_minutes)}
                  </span>
                </p>
                {participants.length > 0 && (
                  <ul className="mt-2.5 flex flex-wrap gap-1.5">
                    {participants.map((p) => (
                      <li key={p.id} className="chip">
                        {p.name}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {confirmId === m.id ? (
                  <>
                    <span className="text-xs text-surface-700 mr-1">Delete?</span>
                    <button
                      type="button"
                      className="btn-danger !px-2.5 !py-1.5"
                      onClick={() => {
                        setConfirmId(null);
                        onDelete(m);
                      }}
                    >
                      <Trash2 size={14} />
                      Yes
                    </button>
                    <button
                      type="button"
                      className="btn-secondary !px-2.5 !py-1.5"
                      onClick={() => setConfirmId(null)}
                    >
                      No
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="btn-secondary !px-2.5 !py-1.5"
                      onClick={() => onEdit(m)}
                      aria-label={`Edit ${m.title}`}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn-secondary !px-2.5 !py-1.5 text-red-600 border-red-200 hover:bg-red-50"
                      onClick={() => setConfirmId(m.id)}
                      disabled={deletingId === m.id}
                      aria-label={`Delete ${m.title}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}
