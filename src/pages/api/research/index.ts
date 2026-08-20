import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '../../../lib/prisma'

function normalizeResearchPayload(body: any) {
  const status = body.status || 'ACTIVE'

  return {
    title: body.title,
    owner: body.owner,
    ideaId: body.ideaId || null,
    planId: body.planId || null,
    question: body.question || null,
    status,
    nextStep: body.nextStep || null,
    cadence: body.cadence || null,
    priority: body.priority === '' || body.priority === null || body.priority === undefined ? null : Number(body.priority),
    dueDate: body.dueDate ? new Date(body.dueDate) : null,
    findings: body.findings || null,
    notes: body.notes || null,
    links: body.links || null,
    completedAt: status === 'COMPLETE' ? (body.completedAt ? new Date(body.completedAt) : new Date()) : null,
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    const items = await prisma.researchItem.findMany({
      include: {
        idea: { select: { id: true, name: true, category: true } },
        plan: { select: { id: true, title: true, planningStage: true, startDate: true, endDate: true } },
      },
      orderBy: [
        { status: 'asc' },
        { dueDate: 'asc' },
        { createdAt: 'desc' },
      ],
    })
    return res.json(items)
  }
  if (req.method === 'POST') {
    const created = await prisma.researchItem.create({
      data: normalizeResearchPayload(req.body),
      include: {
        idea: { select: { id: true, name: true, category: true } },
        plan: { select: { id: true, title: true, planningStage: true, startDate: true, endDate: true } },
      },
    })
    return res.status(201).json(created)
  }
  res.setHeader('Allow', ['GET', 'POST'])
  res.status(405).end(`Method ${req.method} Not Allowed`)
}
