# Project memory

## Product intent & audience

- **MeetingLoad Monitor** — internal tool for teams to track meeting load: manual meeting logging plus a workload dashboard.
- Audience: team leads/members wanting visibility into time spent by meeting type and participant.
- Single shared team log; no auth/login flow.

## Brand personality & voice

- Professional, analytical, productivity-focused; data clarity over decoration.
- UI copy is concise and action-oriented (e.g., "Log meeting", quick edit/delete).

## Visual design & UX direction

- Dashboard layout: summary stat cards (total time, avg per meeting, most-loaded person, people involved) on top, charts and meeting list below.
- Horizontal bar charts for time-per-participant and time-by-type distributions.
- Custom color palette (not default Tailwind shades — palette completeness matters; a missing shade caused a build error once).
- Filters bar (date range, participant, type) with reset; charts/summary update live on filter change.
- Empty and loading states for all data views; delete requires confirmation.
- Fully responsive; clean, production-quality feel (per `.bolt/prompt` aesthetic standards).
- Lucide icons for logos/icons; Tailwind for styling.

## Decisions, constraints & rationale

- Stack: Vite + React (JSX), Tailwind, `lucide-react` only (no extra UI packages unless necessary, per `.bolt/prompt`); `@/` path alias for imports.
- Backend: Supabase (Postgres) — chosen over Express/FastAPI; REST via Supabase client, RLS policies for full read/write protection without auth.
- Server-side aggregation function computes dashboard summary (summary endpoint pattern) rather than client-side aggregation.
- Seed data: 7 team members, 18 meetings spanning ~6 weeks, deletable once real data is entered.
- One meeting form component handles both create and edit.
- Meeting types: Standup, Sprint Planning, 1-on-1, Design Review, Sync, Retrospective.
- Participants stored as team members; team panel allows adding members who immediately become selectable.
- Run `typecheck` + production build to verify before delivery.

## Open questions & assumptions

- Assume single shared workspace (no multi-team or auth) is acceptable.
- Retrospective added beyond the originally listed meeting types — confirm whether more types or custom types are wanted.
- No editing/deleting of team members implemented yet; may be needed.
- Data retention/editing conventions (e.g., who can delete seeded data) unaddressed since there's no auth.