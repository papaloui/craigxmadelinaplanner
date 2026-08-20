import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '../../../lib/prisma'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    const items = await prisma.idea.findMany({
      include: { options: true, timings: true, settings: true, seasons: true },
      orderBy: { createdAt: 'desc' }
    })
    return res.json(items)
  }
  if (req.method === 'POST') {
    const body = req.body
    const { timings, settings, seasons, ...ideaFields } = body
    const created = await prisma.idea.create({
      data: {
        ...ideaFields,
        ...(timings ? { timings: { create: timings.create || [] } } : {}),
        ...(settings ? { settings: { create: settings.create || [] } } : {}),
        ...(seasons ? { seasons: { create: seasons.create || [] } } : {})
      },
      include: { options: true, timings: true, settings: true, seasons: true }
    })
    return res.status(201).json(created)
  }
  res.setHeader('Allow', ['GET', 'POST'])
  res.status(405).end(`Method ${req.method} Not Allowed`)
}
