import { isBefore, isAfter, startOfDay, endOfDay, isWithinInterval } from 'date-fns'

export function dateIncludedInRange(date: Date, start: Date, end: Date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const s = startOfDay(start)
  const e = endOfDay(end)
  return !(isBefore(d, s) || isAfter(d, e))
}

export const priorityOrder = ['BUSY', 'CONFIRMED', 'IN_PROGRESS', 'EXPLORING', 'ASPIRATIONAL']

export function highestPriority(events: { type: string }[]) {
  if (!events || events.length === 0) return 'FREE'
  for (const p of priorityOrder) {
    if (events.some((e) => e.type === p)) return p
  }
  return 'FREE'
}

export function dateIncludedInRangeExact(day: Date, start: Date, end: Date) {
  const s = startOfDay(start)
  const e = endOfDay(end)
  return isWithinInterval(startOfDay(day), { start: s, end: e })
}
