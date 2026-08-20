import React, { useEffect, useState } from 'react'
import CalendarMonth from '../components/CalendarMonth'
import { PlansCard } from '../components/PlansCard'
import { ResearchCard } from '../components/ResearchCard'
import ManageWorkspace from '../components/ManageWorkspace'

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function addRecurrence(date: Date, recurrence?: string | null) {
  const next = new Date(date)
  if (recurrence === 'DAILY') next.setDate(next.getDate() + 1)
  else if (recurrence === 'WEEKLY') next.setDate(next.getDate() + 7)
  else if (recurrence === 'MONTHLY') next.setMonth(next.getMonth() + 1)
  else next.setDate(next.getDate() + 10000)
  return next
}

function forEachBusyOccurrence(item: any, rangeStart: Date, rangeEnd: Date, callback: (occurrenceStart: Date, occurrenceEnd: Date) => void) {
  const baseStart = startOfDay(new Date(item.startDate))
  const baseEnd = startOfDay(new Date(item.endDate || item.startDate))
  const durationMs = baseEnd.getTime() - baseStart.getTime()
  const recurrenceUntil = item.recurrenceUntil ? startOfDay(new Date(item.recurrenceUntil)) : rangeEnd
  let occurrenceStart = new Date(baseStart)

  while (occurrenceStart <= rangeEnd && occurrenceStart <= recurrenceUntil) {
    const occurrenceEnd = new Date(occurrenceStart.getTime() + durationMs)
    if (occurrenceEnd >= rangeStart) {
      callback(new Date(occurrenceStart), occurrenceEnd)
    }

    if (!item.recurrence) break
    occurrenceStart = addRecurrence(occurrenceStart, item.recurrence)
  }
}

function busyCoversDate(item: any, targetDate: Date) {
  const target = startOfDay(targetDate)
  let matches = false

  forEachBusyOccurrence(item, target, target, (occurrenceStart, occurrenceEnd) => {
    if (target >= startOfDay(occurrenceStart) && target <= startOfDay(occurrenceEnd)) {
      matches = true
    }
  })

  return matches
}

function forEachPlanOccurrence(item: any, rangeStart: Date, rangeEnd: Date, callback: (occurrenceStart: Date, occurrenceEnd: Date) => void) {
  if (item.dateTbd) return

  const baseStart = startOfDay(new Date(item.startDate))
  const baseEnd = startOfDay(new Date(item.endDate || item.startDate))
  const durationMs = baseEnd.getTime() - baseStart.getTime()
  const recurrenceUntil = item.recurrenceUntil ? startOfDay(new Date(item.recurrenceUntil)) : rangeEnd
  let occurrenceStart = new Date(baseStart)

  while (occurrenceStart <= rangeEnd && occurrenceStart <= recurrenceUntil) {
    const occurrenceEnd = new Date(occurrenceStart.getTime() + durationMs)
    if (occurrenceEnd >= rangeStart) {
      callback(new Date(occurrenceStart), occurrenceEnd)
    }

    if (!item.recurrence) break
    occurrenceStart = addRecurrence(occurrenceStart, item.recurrence)
  }
}

function planCoversDate(item: any, targetDate: Date) {
  if (item.dateTbd) return false

  const target = startOfDay(targetDate)
  let matches = false

  forEachPlanOccurrence(item, target, target, (occurrenceStart, occurrenceEnd) => {
    if (target >= startOfDay(occurrenceStart) && target <= startOfDay(occurrenceEnd)) {
      matches = true
    }
  })

  return matches
}

export default function Home() {
  const [plans, setPlans] = useState<any[]>([])
  const [research, setResearch] = useState<any[]>([])
  const [busy, setBusy] = useState<any[]>([])
  const [month, setMonth] = useState(new Date())
  const [selectedDay, setSelectedDay] = useState<Date | null>(null)

  async function refreshPlans() {
    const response = await fetch('/api/plans')
    const data = await response.json()
    setPlans(data)
    return data
  }

  async function refreshResearch() {
    const response = await fetch('/api/research')
    const data = await response.json()
    setResearch(data)
    return data
  }

  async function refreshBusy() {
    const response = await fetch('/api/busy')
    const data = await response.json()
    setBusy(data)
    return data
  }

  useEffect(() => {
    refreshPlans()
    refreshResearch()
    refreshBusy()
  }, [])

  // build highlights map for calendar
  const highlights: Record<string,string> = {}
  const visibleStart = new Date(month.getFullYear(), month.getMonth(), 1)
  const visibleEnd = new Date(month.getFullYear(), month.getMonth() + 1, 0)
  // busy renders orange for Craig, red for Madalina
  busy.forEach((b)=>{
    forEachBusyOccurrence(b, visibleStart, visibleEnd, (start, end) => {
      for (let d = new Date(start); d <= end; d.setDate(d.getDate()+1)) {
        const iso = d.toISOString().slice(0,10)
        const color = b.person === 'CRAIG' ? '#FED7AA' : '#FECACA'
        highlights[iso] = color
      }
    })
  })

  plans.forEach((p)=>{
    forEachPlanOccurrence(p, visibleStart, visibleEnd, (start, end) => {
      for (let d = new Date(start); d <= end; d.setDate(d.getDate()+1)) {
        const iso = d.toISOString().slice(0,10)
        if (!highlights[iso]) {
          if (p.planningStage === 'CONFIRMED') highlights[iso] = '#93C5FD'
          if (p.planningStage === 'IN_PROGRESS') highlights[iso] = '#86EFAC'
          if (p.planningStage === 'EXPLORING') highlights[iso] = '#E9D5FF'
          if (p.planningStage === 'ASPIRATIONAL') highlights[iso] = '#FEF08A'
        }
      }
    })
  })

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="max-w-4xl mx-auto">
        <header className="mb-6 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg p-6 text-white shadow-lg">
          <h1 className="text-3xl font-bold">Craig and Madalina's Planner ❤️</h1>
          <p className="text-blue-50 text-sm mt-1">Sharing plans, research, and availability</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <PlansCard plans={plans} />
          <ResearchCard items={research.filter(r=>r.status==='ACTIVE')} />
        </div>

        <div className="mb-6 card">
          <div className="flex items-center justify-between mb-4">
            <div className="font-semibold text-lg text-slate-900">Availability Calendar</div>
            <div className="flex items-center gap-2">
              <button onClick={()=> setMonth(new Date(month.getFullYear(), month.getMonth()-1, 1))} className="btn-secondary text-sm">← Prev</button>
              <div className="px-3 font-medium text-slate-700 min-w-40 text-center">{month.toLocaleString(undefined, { month: 'long', year: 'numeric' })}</div>
              <button onClick={()=> setMonth(new Date(month.getFullYear(), month.getMonth()+1, 1))} className="btn-secondary text-sm">Next →</button>
            </div>
          </div>
          <div className="mb-4 flex flex-wrap gap-3 text-xs text-slate-600">
            <div className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-blue-300 inline-block" />Confirmed plan</div>
            <div className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-emerald-300 inline-block" />Plan in progress</div>
            <div className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-violet-200 inline-block" />Exploring plan</div>
            <div className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-yellow-200 inline-block" />Aspirational plan</div>
            <div className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-orange-200 inline-block" />Craig busy</div>
            <div className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-red-200 inline-block" />Madalina busy</div>
            <div className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-slate-100 border border-slate-200 inline-block" />Past day</div>
            <div className="flex items-center gap-2"><span className="h-3 w-3 rounded border-2 border-blue-500 inline-block" />Today</div>
          </div>
          <CalendarMonth month={month} highlights={highlights} onDayClick={d=>setSelectedDay(d)} />
        </div>

        <div className="card mb-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Day Details</h2>
          {selectedDay ? (
            <div>
              <div className="text-sm font-medium text-blue-600 mb-3">{selectedDay.toDateString()}</div>
              <div className="mt-3">
                <div className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-2">Plans & Busy Times:</div>
                <ul className="space-y-2">
                  {plans.filter((p) => selectedDay ? planCoversDate(p, selectedDay) : false).map(p=> (
                    <li key={p.id} className="text-sm bg-blue-50 p-2 rounded border-l-3 border-blue-400">
                      <span className="font-medium text-blue-900">{p.title}</span> {p.location ? ` — ${p.location}` : ''} — <span className="text-blue-700 text-xs">{p.allDay ? 'All day' : (p.startTime ?? 'Whenever')}{p.recurrence ? ` · ${p.recurrence}` : ''}</span>
                    </li>
                  ))}
                  {busy.filter((b) => selectedDay ? busyCoversDate(b, selectedDay) : false).map(b=> {
                    const iscraig = b.person === 'CRAIG'
                    return (
                      <li key={b.id} className={`text-sm p-2 rounded border-l-3 ${iscraig ? 'bg-orange-50 border-orange-400' : 'bg-red-50 border-red-400'}`}>
                        <span className={`font-medium ${iscraig ? 'text-orange-900' : 'text-red-900'}`}>{b.title}</span> <span className={`text-xs ${iscraig ? 'text-orange-700' : 'text-red-700'}`}>({b.person})</span> <span className={`text-xs ${iscraig ? 'text-orange-700' : 'text-red-700'}`}>— {b.allDay ? 'All day' : (b.startTime ?? 'Busy')}</span>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>
          ) : (
            <div className="text-sm text-slate-500 italic">Tap a day on the calendar to see details.</div>
          )}
        </div>

        <div className="mb-6">
          <ManageWorkspace onPlansUpdated={setPlans} onBusyUpdated={setBusy} onResearchUpdated={setResearch} />
        </div>
      </div>
    </div>
  )
}
