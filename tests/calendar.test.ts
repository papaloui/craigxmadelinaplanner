import { describe, it, expect } from 'vitest'
import { dateIncludedInRange, highestPriority } from '../src/utils/calendar'

describe('calendar utils', () => {
  it('includes multi-day events for every covered day', () => {
    const start = new Date('2026-08-28')
    const end = new Date('2026-08-30')
    expect(dateIncludedInRange(new Date('2026-08-28'), start, end)).toBe(true)
    expect(dateIncludedInRange(new Date('2026-08-29'), start, end)).toBe(true)
    expect(dateIncludedInRange(new Date('2026-08-30'), start, end)).toBe(true)
    expect(dateIncludedInRange(new Date('2026-08-31'), start, end)).toBe(false)
  })

  it('selects highest priority correctly', () => {
    const events = [{ type: 'EXPLORING' }, { type: 'CONFIRMED' }]
    expect(highestPriority(events)).toBe('CONFIRMED')
    expect(highestPriority([{ type: 'BUSY' }, { type: 'EXPLORING' }])).toBe('BUSY')
  })
})
