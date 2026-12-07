export const MEETING_TYPES = [
  'Standup',
  'Sprint Planning',
  '1-on-1',
  'Design Review',
  'Sync',
  'Retrospective',
] as const;

export type MeetingType = (typeof MEETING_TYPES)[number];

export interface TeamMember {
  id: string;
  name: string;
  created_at: string;
}

export interface Meeting {
  id: string;
  title: string;
  type: string;
  starts_at: string;
  duration_minutes: number;
  participant_ids: string[];
  created_at: string;
  updated_at: string;
}

export interface ParticipantWorkload {
  id: string;
  name: string;
  minutes: number;
  meetings: number;
}

export interface TypeWorkload {
  type: string;
  minutes: number;
  meetings: number;
}

export interface WorkloadSummary {
  by_participant: ParticipantWorkload[];
  by_type: TypeWorkload[];
  total_minutes: number;
  meeting_count: number;
}

export interface MeetingFilters {
  from?: string;
  to?: string;
  type?: string;
  participantId?: string;
}
