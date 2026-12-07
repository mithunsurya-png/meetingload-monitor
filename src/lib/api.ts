import { supabase } from './supabase';
import type {
  Meeting,
  MeetingFilters,
  TeamMember,
  WorkloadSummary,
} from './types';

export class ApiError extends Error {
  message: string;
  constructor(message: string) {
    super(message);
    this.name = 'ApiError';
    this.message = message;
  }
}

function toErrorMessage(error: { message?: string } | null | undefined): string {
  return error?.message ?? 'Something went wrong. Please try again.';
}

export async function fetchTeamMembers(): Promise<TeamMember[]> {
  const { data, error } = await supabase
    .from('team_members')
    .select('id, name, created_at')
    .order('name');
  if (error) throw new ApiError(toErrorMessage(error));
  return data ?? [];
}

export async function addTeamMember(name: string): Promise<TeamMember> {
  const { data, error } = await supabase
    .from('team_members')
    .insert({ name })
    .select('id, name, created_at')
    .single();
  if (error) throw new ApiError(toErrorMessage(error));
  return data;
}

function resolveRange(filters: MeetingFilters): { from?: string; to?: string } {
  return {
    from: filters.from
      ? new Date(`${filters.from}T00:00:00`).toISOString()
      : undefined,
    to: filters.to ? new Date(`${filters.to}T23:59:59.999`).toISOString() : undefined,
  };
}

export async function fetchMeetings(filters: MeetingFilters = {}): Promise<Meeting[]> {
  const { from, to } = resolveRange(filters);
  let query = supabase
    .from('meetings')
    .select('*')
    .order('starts_at', { ascending: false });

  if (from) query = query.gte('starts_at', from);
  if (to) query = query.lte('starts_at', to);
  if (filters.type) query = query.eq('type', filters.type);
  if (filters.participantId)
    query = query.contains('participant_ids', [filters.participantId]);

  const { data, error } = await query;
  if (error) throw new ApiError(toErrorMessage(error));
  return data ?? [];
}

export async function fetchWorkloadSummary(
  filters: MeetingFilters = {}
): Promise<WorkloadSummary> {
  const { from, to } = resolveRange(filters);
  const { data, error } = await supabase.rpc('workload_summary', {
    p_from: from ?? null,
    p_to: to ?? null,
    p_type: filters.type || null,
  });
  if (error) throw new ApiError(toErrorMessage(error));
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) {
    return { by_participant: [], by_type: [], total_minutes: 0, meeting_count: 0 };
  }
  return {
    by_participant: row.by_participant ?? [],
    by_type: row.by_type ?? [],
    total_minutes: Number(row.total_minutes ?? 0),
    meeting_count: Number(row.meeting_count ?? 0),
  };
}

function meetingToRecord(meeting: Omit<Meeting, 'id' | 'created_at' | 'updated_at'>) {
  return {
    title: meeting.title,
    type: meeting.type,
    starts_at: meeting.starts_at,
    duration_minutes: meeting.duration_minutes,
    participant_ids: meeting.participant_ids,
  };
}

export async function createMeeting(
  meeting: Omit<Meeting, 'id' | 'created_at' | 'updated_at'>
): Promise<Meeting> {
  const { data, error } = await supabase
    .from('meetings')
    .insert(meetingToRecord(meeting))
    .select('*')
    .single();
  if (error) throw new ApiError(toErrorMessage(error));
  return data;
}

export async function updateMeeting(
  id: string,
  meeting: Omit<Meeting, 'id' | 'created_at' | 'updated_at'>
): Promise<Meeting> {
  const { data, error } = await supabase
    .from('meetings')
    .update({ ...meetingToRecord(meeting), updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw new ApiError(toErrorMessage(error));
  return data;
}

export async function deleteMeeting(id: string): Promise<void> {
  const { error } = await supabase.from('meetings').delete().eq('id', id);
  if (error) throw new ApiError(toErrorMessage(error));
}
