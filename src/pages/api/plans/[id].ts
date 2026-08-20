import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '../../../lib/prisma'

function toDateOnly(value: string | Date) {
  const source = typeof value === 'string' ? value.slice(0, 10) : `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`
  return new Date(`${source}T12:00:00`)
}

function safeDate(value: any, fallback: Date) {
  if (!value) return toDateOnly(fallback)
  return toDateOnly(value)
}

function normalizePlanPayload(body: any) {
  const allDay = Boolean(body.allDay)
  const dateTbd = Boolean(body.dateTbd)
  const startDate = dateTbd ? safeDate(null, new Date()) : safeDate(body.startDate, new Date())

  return {
    title: (body.title || 'Untitled Plan').trim() || 'Untitled Plan',
    planningStage: body.planningStage || 'CONFIRMED',
    dateTbd,
    startDate,
    endDate: dateTbd ? startDate : (body.endDate ? toDateOnly(body.endDate) : startDate),
    startTime: allDay || dateTbd ? null : (body.startTime || null),
    endTime: allDay || dateTbd ? null : (body.endTime || null),
    allDay,
    recurrence: dateTbd ? null : (body.recurrence || null),
    recurrenceUntil: dateTbd ? null : (body.recurrenceUntil ? toDateOnly(body.recurrenceUntil) : null),
    ideaId: body.ideaId || null,
    optionId: body.optionId || null,
    location: body.location || null,
    notes: body.notes || null,
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query as { id: string }

  if (req.method === 'GET') {
    const p = await prisma.plan.findUnique({ where: { id } })
    return res.json(p)
  }

  if (req.method === 'PUT') {
    const updated = await prisma.plan.update({ where: { id }, data: normalizePlanPayload(req.body) })
    return res.json(updated)
  }

  if (req.method === 'DELETE') {
    await prisma.plan.delete({ where: { id } })
    return res.status(204).end()
  }

  res.setHeader('Allow', ['GET', 'PUT', 'DELETE'])
  res.status(405).end(`Method ${req.method} Not Allowed`)
}
