import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '../../../lib/prisma'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    const items = await prisma.ideaOption.findMany()
    return res.json(items)
  }
  if (req.method === 'POST') {
    const created = await prisma.ideaOption.create({ data: req.body })
    return res.status(201).json(created)
  }
  res.setHeader('Allow', ['GET', 'POST'])
  res.status(405).end(`Method ${req.method} Not Allowed`)
}
