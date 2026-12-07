import { useEffect, useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { MEETING_TYPES } from '@/lib/types';
import type { Meeting, TeamMember } from '@/lib/types';
import { toDateInputValue, toTimeInputValue } from '@/utils/format';

export interface MeetingFormValues {
  title: string;
  type: string;
  starts_at: string;
  duration_minutes: number;
  participant_ids: string[];
}

interface MeetingFormProps {
  open: boolean;
  initial: Meeting | null;
  members: TeamMember[];
  submitting: boolean;
  onClose: () => void;
  onSubmit: (values: MeetingFormValues) => void;
}

function defaultDateTime(): { date: string; time: string } {
  const now = new Date();
  now.setMinutes(0, 0, 0);
  return {
    date: toDateInputValue(now.toISOString()),
    time: toTimeInputValue(now.toISOString()),
  };
}

export function MeetingForm({
  open,
  initial,
  members,
  submitting,
  onClose,
  onSubmit,
}: MeetingFormProps) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<string>(MEETING_TYPES[0]);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [duration, setDuration] = useState('30');
  const [participantIds, setParticipantIds] = useState<string[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setTitle(initial.title);
      setType(initial.type);
      setDate(toDateInputValue(initial.starts_at));
      setTime(toTimeInputValue(initial.starts_at));
      setDuration(String(initial.duration_minutes));
      setParticipantIds(initial.participant_ids);
    } else {
      const dt = defaultDateTime();
      setTitle('');
      setType(MEETING_TYPES[0]);
      setDate(dt.date);
      setTime(dt.time);
      setDuration('30');
      setParticipantIds([]);
    }
    setValidationError(null);
  }, [open, initial]);

  if (!open) return null;

  function toggleParticipant(id: string) {
    setParticipantIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  }

  function submit() {
    if (!title.trim()) {
      setValidationError('Please enter a meeting title.');
      return;
    }
    if (!date || !time) {
      setValidationError('Please pick a date and time.');
      return;
    }
    const dur = Number(duration);
    if (!Number.isFinite(dur) || dur <= 0 || !Number.isInteger(dur)) {
      setValidationError('Duration must be a whole number of minutes above zero.');
      return;
    }
    setValidationError(null);
    onSubmit({
      title: title.trim(),
      type,
      starts_at: new Date(`${date}T${time || '00:00'}`).toISOString(),
      duration_minutes: dur,
      participant_ids: participantIds,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={initial ? 'Edit meeting' : 'Log meeting'}
    >
      <div
        className="absolute inset-0 bg-surface-900/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl shadow-xl max-h-[92vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-surface-200 px-5 py-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-surface-900">
            {initial ? 'Edit meeting' : 'Log a meeting'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-surface-700 hover:bg-surface-100"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <form
          className="p-5 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <div>
            <label className="label" htmlFor="m-title">Title</label>
            <input
              id="m-title"
              className="input"
              placeholder="e.g. Q3 roadmap review"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="m-type">Meeting type</label>
              <select
                id="m-type"
                className="input"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                {MEETING_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="m-duration">Duration (minutes)</label>
              <input
                id="m-duration"
                className="input"
                type="number"
                min={1}
                step={1}
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="m-date">Date</label>
              <input
                id="m-date"
                className="input"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div>
              <label className="label" htmlFor="m-time">Time</label>
              <input
                id="m-time"
                className="input"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          </div>

          <div>
            <span className="label">Participants ({participantIds.length} selected)</span>
            {members.length === 0 ? (
              <p className="text-xs text-surface-700">
                Add team members first from the panel on the dashboard.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {members.map((m) => {
                  const selected = participantIds.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleParticipant(m.id)}
                      className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                        selected
                          ? 'bg-surface-900 text-white border-surface-900'
                          : 'bg-surface-50 text-surface-700 border-surface-200 hover:bg-surface-100'
                      }`}
                    >
                      {m.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {validationError && (
            <p className="text-sm text-red-600" role="alert">
              {validationError}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting && <Loader2 size={14} className="animate-spin" />}
              {initial ? 'Save changes' : 'Log meeting'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
