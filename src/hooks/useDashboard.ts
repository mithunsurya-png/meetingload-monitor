import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  addTeamMember,
  createMeeting,
  deleteMeeting,
  fetchMeetings,
  fetchTeamMembers,
  fetchWorkloadSummary,
  updateMeeting,
} from '@/lib/api';
import type {
  Meeting,
  MeetingFilters,
  TeamMember,
  WorkloadSummary,
} from '@/lib/types';

export function useDashboard() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [summary, setSummary] = useState<WorkloadSummary | null>(null);
  const [filters, setFilters] = useState<MeetingFilters>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const reload = useCallback(async (currentFilters: MeetingFilters) => {
    setLoading(true);
    setError(null);
    try {
      const [membersData, meetingsData, summaryData] = await Promise.all([
        fetchTeamMembers(),
        fetchMeetings(currentFilters),
        fetchWorkloadSummary(currentFilters),
      ]);
      setMembers(membersData);
      setMeetings(meetingsData);
      setSummary(summaryData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload(filters);
  }, [reload, filters]);

  const saveMeeting = useCallback(
    async (
      payload: Omit<Meeting, 'id' | 'created_at' | 'updated_at'>,
      id?: string
    ): Promise<boolean> => {
      setSubmitting(true);
      setError(null);
      try {
        if (id) {
          await updateMeeting(id, payload);
        } else {
          await createMeeting(payload);
        }
        await reload(filters);
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to save meeting');
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [filters, reload]
  );

  const removeMeeting = useCallback(
    async (id: string): Promise<boolean> => {
      setError(null);
      try {
        await deleteMeeting(id);
        await reload(filters);
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete meeting');
        return false;
      }
    },
    [filters, reload]
  );

  const ensureMember = useCallback(
    async (name: string): Promise<string | null> => {
      const trimmed = name.trim();
      if (!trimmed) return null;
      const existing = members.find(
        (m) => m.name.toLowerCase() === trimmed.toLowerCase()
      );
      if (existing) return existing.id;
      try {
        const created = await addTeamMember(trimmed);
        setMembers((prev) =>
          [...prev, created].sort((a, b) => a.name.localeCompare(b.name))
        );
        return created.id;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to add team member');
        return null;
      }
    },
    [members]
  );

  const memberNameById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const m of members) map[m.id] = m.name;
    return map;
  }, [members]);

  return {
    members,
    meetings,
    summary,
    filters,
    setFilters,
    loading,
    error,
    submitting,
    reload,
    saveMeeting,
    removeMeeting,
    ensureMember,
    memberNameById,
  };
}
