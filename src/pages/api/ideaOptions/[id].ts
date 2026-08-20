import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '../../../lib/prisma'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query as { id: string }
  if (req.method === 'GET') {
    const item = await prisma.ideaOption.findUnique({ where: { id } })
    return res.json(item)
  }
  if (req.method === 'PUT') {
    const updated = await prisma.ideaOption.update({ where: { id }, data: req.body })
    return res.json(updated)
  }
  if (req.method === 'DELETE') {
    await prisma.ideaOption.delete({ where: { id } })
    return res.status(204).end()
  }
  res.setHeader('Allow', ['GET', 'PUT', 'DELETE'])
  res.status(405).end(`Method ${req.method} Not Allowed`)
}
