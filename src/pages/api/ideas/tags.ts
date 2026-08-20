import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '../../../lib/prisma'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET'])
    return res.status(405).end()
  }

  const timings = await prisma.ideaTiming.findMany({ select: { tag: true }, distinct: ['tag'] })
  const settings = await prisma.ideaSetting.findMany({ select: { tag: true }, distinct: ['tag'] })
  const seasons = await prisma.ideaSeason.findMany({ select: { tag: true }, distinct: ['tag'] })

  return res.json({
    timings: timings.map((t: { tag: string }) => t.tag),
    settings: settings.map((s: { tag: string }) => s.tag),
    seasons: seasons.map((s: { tag: string }) => s.tag)
  })
}
