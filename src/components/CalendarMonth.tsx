import React from 'react'
import { startOfMonth, endOfMonth, startOfWeek, addDays, format, isSameMonth, isBefore, isToday, startOfDay } from 'date-fns'

type Props = {
  month: Date
  onDayClick?: (d: Date) => void
  highlights?: { [isoDate: string]: string }
}

export default function CalendarMonth({ month, onDayClick, highlights = {} }: Props) {
  const start = startOfWeek(startOfMonth(month), { weekStartsOn: 0 })
  const end = addDays(endOfMonth(month), (6 - endOfMonth(month).getDay()))
  const today = startOfDay(new Date())
  const weeks: Date[][] = []
  let cursor = start

  while (isBefore(cursor, end) || +cursor === +end) {
    const week: Date[] = []
    for (let i = 0; i < 7; i++) {
      week.push(cursor)
      cursor = addDays(cursor, 1)
    }
    weeks.push(week)
  }

  return (
    <div>
      <div className="grid grid-cols-7 gap-1 text-xs text-center text-slate-500">
        {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d) => <div key={d}>{d}</div>)}
      </div>
      <div className="grid gap-1 mt-2">
        {weeks.map((week, wi) => (
          <div key={wi} className="grid grid-cols-7 gap-1">
            {week.map((day) => {
              const iso = format(day, 'yyyy-MM-dd')
              const color = highlights[iso]
              const inCurrentMonth = isSameMonth(day, month)
              const dayIsToday = isToday(day)
              const isPastDay = startOfDay(day) < today

              const textClass = inCurrentMonth
                ? (isPastDay && !dayIsToday ? 'text-slate-400' : 'text-slate-700')
                : 'text-slate-300'
              const backgroundClass = color
                ? ''
                : inCurrentMonth
                  ? (isPastDay && !dayIsToday ? 'bg-slate-100' : 'bg-white')
                  : 'bg-slate-50'
              const borderClass = dayIsToday ? 'ring-2 ring-blue-500 ring-inset' : 'border border-transparent'

              return (
                <button
                  key={iso}
                  onClick={() => onDayClick?.(day)}
                  className={`p-2 rounded text-left h-14 transition-colors ${textClass} ${backgroundClass} ${borderClass}`}
                  style={{ backgroundColor: color ?? undefined }}
                >
                  <div className={`text-xs font-medium ${dayIsToday ? 'text-blue-700' : ''}`}>{day.getDate()}</div>
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
