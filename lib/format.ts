// Dates are stored as ISO (YYYY-MM-DD) and shown as "D Mon YYYY" (for example "1 Jan 2027").
// Built by hand (no Intl, no time zone) so server and browser always agree.
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** "2026-12-01" -> "20261201" (PDF file names). */
export function compactDate(iso: string): string {
  return iso.slice(0, 10).replaceAll("-", "");
}
