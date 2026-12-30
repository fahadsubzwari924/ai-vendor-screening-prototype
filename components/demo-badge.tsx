// The one place the "Demo data" note is rendered. Keep it visible on every page.
export function DemoBadge() {
  return (
    <span
      className="inline-flex items-center gap-2 rounded-sm border border-border bg-surface px-3 py-1 text-xs font-medium text-muted"
      title="Sample records only. Data resets when the server restarts."
    >
      <span aria-hidden className="size-2 rounded-sm bg-success" />
      Demo data: not connected to live systems
    </span>
  );
}
