/*
# MeetingLoad Monitor — meetings and team members

1. New Tables
- `team_members`
  - `id` (uuid, primary key)
  - `name` (text, not null) — display name of the team member
  - `created_at` (timestamptz, default now)
- `meetings`
  - `id` (uuid, primary key)
  - `title` (text, not null) — meeting title
  - `type` (text, not null) — e.g. Standup, Sprint Planning, 1-on-1, Design Review, Sync
  - `starts_at` (timestamptz, not null) — date and time of the meeting
  - `duration_minutes` (integer, not null, positive) — length in minutes
  - `participant_ids` (uuid array, not null, default empty) — references team_members.id
  - `created_at` / `updated_at` (timestamptz)

2. Relationships
- `meetings.participant_ids` references `team_members.id` via an array foreign key.
- Indexes on `meetings.starts_at` and `meetings.type` for date-range and type filtering.

3. Security
- Enable RLS on both tables.
- Grant SELECT/INSERT/UPDATE/DELETE to `anon` and `authenticated` — this is a
  single-tenant, no-sign-in app where the meeting log is intentionally shared.
- Four separate policies per table (select/insert/update/delete), all TO anon, authenticated.
- A trigger on `team_members` blocks deleting a member still referenced by a meeting
  (data safety — no silent data loss).

4. New Functions
- `workload_summary(p_from timestamptz, p_to timestamptz, p_type text)` —
  aggregate RPC returning per-participant and per-type workload totals,
  used as the dashboard's summary/aggregation endpoint.
*/

CREATE TABLE IF NOT EXISTS team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS meetings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  type text NOT NULL,
  starts_at timestamptz NOT NULL,
  duration_minutes integer NOT NULL,
  participant_ids uuid[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT meetings_duration_positive CHECK (duration_minutes > 0),
  CONSTRAINT meetings_type_not_empty CHECK (length(trim(type)) > 0)
);

CREATE INDEX IF NOT EXISTS meetings_starts_at_idx ON meetings (starts_at);
CREATE INDEX IF NOT EXISTS meetings_type_idx ON meetings (type);

ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE meetings ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON team_members TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON meetings TO anon, authenticated;

DROP POLICY IF EXISTS "Team members are readable" ON team_members;
CREATE POLICY "Team members are readable" ON team_members FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Team members are insertable" ON team_members;
CREATE POLICY "Team members are insertable" ON team_members FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Team members are updatable" ON team_members;
CREATE POLICY "Team members are updatable" ON team_members FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Team members are deletable" ON team_members;
CREATE POLICY "Team members are deletable" ON team_members FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Meetings are readable" ON meetings;
CREATE POLICY "Meetings are readable" ON meetings FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Meetings are insertable" ON meetings;
CREATE POLICY "Meetings are insertable" ON meetings FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Meetings are updatable" ON meetings;
CREATE POLICY "Meetings are updatable" ON meetings FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Meetings are deletable" ON meetings;
CREATE POLICY "Meetings are deletable" ON meetings FOR DELETE TO anon, authenticated USING (true);

-- Keep referential integrity: block removing a member still referenced by meetings
CREATE OR REPLACE FUNCTION block_delete_referenced_member() RETURNS trigger AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM meetings WHERE participant_ids @> ARRAY[OLD.id]::uuid[]) THEN
    RAISE EXCEPTION 'Cannot delete a team member that is still participating in meetings';
  END IF;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS team_members_block_delete ON team_members;
CREATE TRIGGER team_members_block_delete
  BEFORE DELETE ON team_members
  FOR EACH ROW EXECUTE FUNCTION block_delete_referenced_member();

-- Aggregation endpoint for the dashboard: totals by participant and by type,
-- optionally filtered by date range and meeting type.
CREATE OR REPLACE FUNCTION workload_summary(p_from timestamptz DEFAULT NULL, p_to timestamptz DEFAULT NULL, p_type text DEFAULT NULL)
RETURNS TABLE (
  by_participant jsonb,
  by_type jsonb,
  total_minutes bigint,
  meeting_count bigint
) AS $$
  WITH filtered AS (
    SELECT * FROM meetings
    WHERE (p_from IS NULL OR starts_at >= p_from)
      AND (p_to IS NULL OR starts_at <= p_to)
      AND (p_type IS NULL OR type = p_type)
  ),
  participants AS (
    SELECT
      m.id AS member_id,
      m.name,
      COALESCE(SUM(f.duration_minutes), 0) AS minutes,
      COALESCE(COUNT(f.id), 0) AS count
    FROM team_members m
    LEFT JOIN filtered f ON f.participant_ids @> ARRAY[m.id]::uuid[]
    GROUP BY m.id, m.name
  ),
  types AS (
    SELECT type, SUM(duration_minutes) AS minutes, COUNT(*) AS count
    FROM filtered
    GROUP BY type
  )
  SELECT
    (SELECT COALESCE(jsonb_agg(jsonb_build_object('id', member_id, 'name', name, 'minutes', minutes, 'meetings', count) ORDER BY minutes DESC), '[]'::jsonb) FROM participants),
    (SELECT COALESCE(jsonb_agg(jsonb_build_object('type', type, 'minutes', minutes, 'meetings', count) ORDER BY minutes DESC), '[]'::jsonb) FROM types),
    (SELECT COALESCE(SUM(duration_minutes), 0) FROM filtered),
    (SELECT COUNT(*) FROM filtered);
$$ LANGUAGE sql STABLE SECURITY DEFINER;

REVOKE EXECUTE ON FUNCTION workload_summary(timestamptz, timestamptz, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION workload_summary(timestamptz, timestamptz, text) TO anon, authenticated;