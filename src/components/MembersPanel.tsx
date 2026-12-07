import { useMemo, useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { TeamMember } from '@/lib/types';

interface MembersPanelProps {
  members: TeamMember[];
  onAdd: (name: string) => Promise<string | null>;
}

export function MembersPanel({ members, onAdd }: MembersPanelProps) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);

  const initials = useMemo(
    () =>
      Object.fromEntries(
        members.map((m) => {
          const parts = m.name.trim().split(/\s+/);
          const init = (parts[0][0] + (parts[1]?.[0] ?? '')).toUpperCase();
          return [m.id, init];
        })
      ),
    [members]
  );

  async function submit() {
    if (!name.trim() || busy) return;
    setBusy(true);
    await onAdd(name);
    setBusy(false);
    setName('');
    setAdding(false);
  }

  return (
    <section className="card p-5">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="text-sm font-semibold text-surface-900">Team members</h2>
          <p className="text-xs text-surface-700">{members.length} people</p>
        </div>
        <button
          type="button"
          className="btn-secondary !px-2.5 !py-1.5"
          onClick={() => setAdding((v) => !v)}
          aria-label={adding ? 'Cancel' : 'Add team member'}
        >
          {adding ? <X size={14} /> : <Plus size={14} />}
        </button>
      </div>

      {adding && (
        <form
          className="flex gap-2 mb-3"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <input
            className="input"
            placeholder="Full name"
            value={name}
            autoFocus
            onChange={(e) => setName(e.target.value)}
          />
          <button type="submit" className="btn-primary !px-3" disabled={busy || !name.trim()}>
            <Check size={14} />
          </button>
        </form>
      )}

      <ul className="space-y-1.5 max-h-64 overflow-y-auto">
        {members.map((m) => (
          <li key={m.id} className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-full bg-surface-900 text-white text-[10px] font-semibold flex items-center justify-center shrink-0">
              {initials[m.id]}
            </span>
            <span className="text-sm text-surface-900 truncate">{m.name}</span>
          </li>
        ))}
        {members.length === 0 && (
          <li className="text-sm text-surface-700 py-2">No team members yet.</li>
        )}
      </ul>
    </section>
  );
}
