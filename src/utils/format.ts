export function formatMinutes(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function toDateInputValue(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function toTimeInputValue(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const TYPE_COLORS: Record<string, string> = {
  'Standup': '#0ea5e9',
  'Sprint Planning': '#f59e0b',
  '1-on-1': '#10b981',
  'Design Review': '#f43f5e',
  'Sync': '#6366f1',
  'Retrospective': '#14b8a6',
  'All Hands': '#a855f7',
  'Workshop': '#f97316',
};

const FALLBACK_COLORS = [
  '#0ea5e9',
  '#f59e0b',
  '#10b981',
  '#f43f5e',
  '#6366f1',
  '#14b8a6',
  '#a855f7',
  '#f97316',
];

export function typeColor(type: string): string {
  if (TYPE_COLORS[type]) return TYPE_COLORS[type];
  const keys = Object.keys(TYPE_COLORS);
  const idx = keys.length % FALLBACK_COLORS.length;
  return FALLBACK_COLORS[idx];
}
