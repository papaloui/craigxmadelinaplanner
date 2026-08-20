import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '../../../lib/prisma'

function toDateOnly(value: string | Date) {
  const source = typeof value === 'string' ? value.slice(0, 10) : `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`
  return new Date(`${source}T12:00:00`)
}

function normalizeBusyPayload(body: any) {
  const allDay = Boolean(body.allDay)

  return {
    title: body.title,
    person: (body.person || 'BOTH').toUpperCase(),
    startDate: toDateOnly(body.startDate),
    endDate: body.endDate ? toDateOnly(body.endDate) : toDateOnly(body.startDate),
    startTime: allDay ? null : (body.startTime || null),
    endTime: allDay ? null : (body.endTime || null),
    allDay,
    recurrence: body.recurrence || null,
    recurrenceUntil: body.recurrenceUntil ? toDateOnly(body.recurrenceUntil) : null,
    notes: body.notes || null,
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    const items = await prisma.busy.findMany({ orderBy: { startDate: 'asc' } })
    return res.json(items)
  }
  if (req.method === 'POST') {
    const created = await prisma.busy.create({ data: normalizeBusyPayload(req.body) })
    return res.status(201).json(created)
  }
  res.setHeader('Allow', ['GET', 'POST'])
  res.status(405).end(`Method ${req.method} Not Allowed`)
}
