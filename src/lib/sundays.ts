export function toDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function dateKeyToDate(key: string): Date {
  return new Date(`${key}T00:00:00.000Z`);
}

export function isValidDateKey(key: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(key) && !Number.isNaN(dateKeyToDate(key).getTime());
}

export function getUpcomingSundays(count: number, from: Date = new Date()): Date[] {
  const start = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate()));
  const daysUntilSunday = (7 - start.getUTCDay()) % 7;
  start.setUTCDate(start.getUTCDate() + daysUntilSunday);

  const sundays: Date[] = [];
  for (let i = 0; i < count; i++) {
    sundays.push(new Date(start));
    start.setUTCDate(start.getUTCDate() + 7);
  }
  return sundays;
}

export function formatSundayLabel(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
