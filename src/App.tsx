import { useState } from 'react';
import { Plus, Loader2, AlertCircle, Users, LayoutDashboard, CalendarClock } from 'lucide-react';
import { useDashboard } from '@/hooks/useDashboard';
import { StatCards } from '@/components/StatCards';
import { WorkloadCharts } from '@/components/WorkloadCharts';
import { FiltersBar } from '@/components/FiltersBar';
import { MeetingList } from '@/components/MeetingList';
import { MeetingForm, type MeetingFormValues } from '@/components/MeetingForm';
import { MembersPanel } from '@/components/MembersPanel';
import type { Meeting } from '@/lib/types';

export default function App() {
  const {
    members,
    meetings,
    summary,
    filters,
    setFilters,
    loading,
    error,
    submitting,
    saveMeeting,
    removeMeeting,
    ensureMember,
  } = useDashboard();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Meeting | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleSubmit(values: MeetingFormValues) {
    const ok = await saveMeeting(values, editing?.id);
    if (ok) {
      setFormOpen(false);
      setEditing(null);
    }
  }

  async function handleDelete(meeting: Meeting) {
    setDeletingId(meeting.id);
    await removeMeeting(meeting.id);
    setDeletingId(null);
  }

  return (
    <div className="min-h-screen">
      <header className="bg-surface-900 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <CalendarClock size={20} className="text-sky-300" />
            </div>
            <div>
              <h1 className="text-xl font-bold leading-tight">MeetingLoad Monitor</h1>
              <p className="text-sm text-surface-200">
                Track meeting time by type and participant across the team
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {error && (
          <div
            className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            role="alert"
          >
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-surface-700">
            <Loader2 size={28} className="animate-spin mb-3" />
            <p className="text-sm">Loading your meeting data…</p>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-base font-semibold text-surface-900">
                <LayoutDashboard size={18} />
                Workload dashboard
              </h2>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  setEditing(null);
                  setFormOpen(true);
                }}
              >
                <Plus size={16} />
                Log meeting
              </button>
            </div>

            {summary && (
              <StatCards summary={summary} participantCount={members.length} />
            )}

            <FiltersBar filters={filters} members={members} onChange={setFilters} />

            {summary && (
              <WorkloadCharts
                byParticipant={summary.by_participant}
                byType={summary.by_type}
              />
            )}

            <div className="grid grid-cols-1 xl:grid-cols-[1fr_280px] gap-5 items-start">
              <div className="space-y-3">
                <h2 className="text-base font-semibold text-surface-900 px-1">
                  Meetings ({meetings.length})
                </h2>
                <MeetingList
                  meetings={meetings}
                  members={members}
                  onEdit={(m) => {
                    setEditing(m);
                    setFormOpen(true);
                  }}
                  onDelete={handleDelete}
                  deletingId={deletingId}
                />
              </div>
              <div className="xl:sticky xl:top-6">
                <div className="flex items-center gap-2 text-base font-semibold text-surface-900 px-1 mb-3">
                  <Users size={18} />
                  Team
                </div>
                <MembersPanel members={members} onAdd={ensureMember} />
              </div>
            </div>
          </>
        )}
      </main>

      <MeetingForm
        open={formOpen}
        initial={editing}
        members={members}
        submitting={submitting}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
