import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '../../../lib/prisma'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query as { id: string }

  if (req.method === 'GET') {
    const item = await prisma.idea.findUnique({
      where: { id },
      include: { options: true, timings: true, settings: true, seasons: true }
    })
    return res.json(item)
  }
  if (req.method === 'PUT') {
    const body = req.body
    const { timings, settings, seasons, ...ideaFields } = body

    const updated = await prisma.idea.update({
      where: { id },
      data: {
        ...ideaFields,
        ...(timings ? { timings: { deleteMany: {}, create: Array.isArray(timings) ? timings.map((tag: any) => ({ tag: typeof tag === 'string' ? tag : tag.tag })) : [] } } : {}),
        ...(settings ? { settings: { deleteMany: {}, create: Array.isArray(settings) ? settings.map((tag: any) => ({ tag: typeof tag === 'string' ? tag : tag.tag })) : [] } } : {}),
        ...(seasons ? { seasons: { deleteMany: {}, create: Array.isArray(seasons) ? seasons.map((tag: any) => ({ tag: typeof tag === 'string' ? tag : tag.tag })) : [] } } : {}),
      },
      include: { options: true, timings: true, settings: true, seasons: true }
    })

    return res.json(updated)
  }
  if (req.method === 'DELETE') {
    await prisma.idea.delete({ where: { id } })
    return res.status(204).end()
  }
  res.setHeader('Allow', ['GET', 'PUT', 'DELETE'])
  res.status(405).end(`Method ${req.method} Not Allowed`)
}
