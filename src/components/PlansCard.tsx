import React, { useMemo, useState } from 'react'
import { format, isSameDay, isSameYear } from 'date-fns'

type Plan = any

export function PlansCard({ plans }: { plans: Plan[] }) {
  const stageOrder = {
    CONFIRMED: 0,
    IN_PROGRESS: 1,
    EXPLORING: 2,
    ASPIRATIONAL: 3,
  }

  const formatShortDate = (value: string | Date) => {
    const date = new Date(value)
    return format(date, 'EEE MMM d')
  }

  const formatRangeDate = (startValue: string | Date, endValue: string | Date) => {
    const start = new Date(startValue)
    const end = new Date(endValue)

    if (isSameDay(start, end)) {
      return formatShortDate(start)
    }

    const sameYear = isSameYear(start, end)
    const startLabel = format(start, sameYear ? 'EEE MMM d' : 'EEE MMM d, yyyy')
    const endLabel = format(end, sameYear ? 'EEE MMM d' : 'EEE MMM d, yyyy')
    return `${startLabel} - ${endLabel}`
  }

  const formatRecurringLabel = (plan: any) => {
    const start = new Date(plan.startDate)
    const end = plan.recurrenceUntil ? new Date(plan.recurrenceUntil) : null
    const weekday = format(start, 'EEEE')
    const weekdayPlural = `${weekday}${weekday.endsWith('s') ? '' : 's'}`
    const recurrenceLabel = plan.recurrence === 'DAILY'
      ? 'Daily'
      : plan.recurrence === 'WEEKLY'
        ? weekdayPlural
        : plan.recurrence === 'MONTHLY'
          ? 'Monthly'
          : 'Repeating'

    if (!end) {
      return `${recurrenceLabel} from ${format(start, 'MMM d')}`
    }

    const sameYear = isSameYear(start, end)
    const startLabel = format(start, sameYear ? 'MMM d' : 'MMM d, yyyy')
    const endLabel = format(end, sameYear ? 'MMM d' : 'MMM d, yyyy')
    return `${recurrenceLabel} from ${startLabel} - ${endLabel}`
  }

  const formatPlanDateLabel = (plan: any) => {
    if (plan.dateTbd) {
      return 'Date TBD'
    }

    if (plan.recurrence) {
      return formatRecurringLabel(plan)
    }

    if (plan.startDate && plan.endDate) {
      return formatRangeDate(plan.startDate, plan.endDate)
    }

    if (plan.startDate) {
      return formatShortDate(plan.startDate)
    }

    return 'No date set'
  }

  const getStatusColor = (stage: string) => {
    switch(stage) {
      case 'CONFIRMED': return 'bg-blue-100 text-blue-800'
      case 'IN_PROGRESS': return 'bg-green-100 text-green-800'
      case 'EXPLORING': return 'bg-purple-100 text-purple-800'
      case 'ASPIRATIONAL': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusLabel = (stage: string) => {
    switch(stage) {
      case 'CONFIRMED': return 'Confirmed'
      case 'IN_PROGRESS': return 'In Progress'
      case 'EXPLORING': return 'Exploring'
      case 'ASPIRATIONAL': return 'Aspirational'
      default: return stage
    }
  }

  const [filter, setFilter] = useState<string>('')
  const filtered = useMemo(() => {
    const visiblePlans = !filter ? plans : plans.filter((p:any) => p.planningStage === filter)

    return [...visiblePlans].sort((left: any, right: any) => {
      const leftStage = stageOrder[left.planningStage as keyof typeof stageOrder] ?? 99
      const rightStage = stageOrder[right.planningStage as keyof typeof stageOrder] ?? 99

      if (leftStage !== rightStage) {
        return leftStage - rightStage
      }

      const leftDate = left.dateTbd ? Number.MAX_SAFE_INTEGER : new Date(left.startDate || 0).getTime()
      const rightDate = right.dateTbd ? Number.MAX_SAFE_INTEGER : new Date(right.startDate || 0).getTime()
      if (leftDate !== rightDate) {
        return leftDate - rightDate
      }

      return String(left.title || '').localeCompare(String(right.title || ''))
    })
  }, [plans, filter])

  return (
    <div className="card bg-blue-50 border-l-4 border-blue-400">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-blue-900 text-lg">Plans</h3>
        <select value={filter} onChange={e=>setFilter(e.target.value)} className="border border-blue-200 rounded px-2 py-1 text-sm bg-white text-slate-700 hover:border-blue-300">
          <option value="">All</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="EXPLORING">Exploring</option>
          <option value="ASPIRATIONAL">Aspirational</option>
        </select>
      </div>

      <div className="space-y-2 max-h-48 overflow-auto">
        {filtered.slice(0, 50).map((p: any) => {
          const dateStr = formatPlanDateLabel(p)
          return (
            <div key={p.id} className="flex items-center justify-between hover:bg-blue-100 p-2 rounded transition-colors">
              <div className="flex-1">
                <div className="font-semibold text-sm text-slate-900">{p.title}</div>
                <div className="text-xs text-slate-500 mt-1">{dateStr}</div>
              </div>
              <div className="flex items-center gap-3 ml-2">
                {p.location && <div className="text-xs text-slate-600 truncate max-w-[10rem] text-right">{p.location}</div>}
                <span className={`text-xs font-medium px-2 py-1 rounded ${getStatusColor(p.planningStage)}`}>
                  {getStatusLabel(p.planningStage)}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
