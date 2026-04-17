/** Returns YYYY-MM for the current month */
export function getCurrentMonth(): string {
  return new Date().toISOString().slice(0, 7)
}

/** Returns YYYY-MM-DD for today in local time */
export function todayAsDateString(): string {
  const d = new Date()
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** Returns the first and last day of a given YYYY-MM month as date strings */
export function getMonthDateRange(month: string): { from: string; to: string } {
  const [year, mon] = month.split('-').map(Number)
  const from = `${month}-01`
  const lastDay = new Date(year, mon, 0).getDate()
  const to = `${month}-${String(lastDay).padStart(2, '0')}`
  return { from, to }
}

/** Formats a YYYY-MM-DD string to a human-readable IST display (e.g., "5 Apr 2026") */
export function toDisplayDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number)
  const d = new Date(year, month - 1, day)
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
