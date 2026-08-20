import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '../../../lib/prisma'

// Very small CSV parser expecting headers: name,category,status,timing,setting,energy,season,notes,links,options
function parseCSV(text: string) {
  const lines = text.split(/\r?\n/).filter(Boolean)
  const headers = lines[0].split(',').map((h) => h.trim())
  const rows = lines.slice(1).map((line) => {
    const parts = line.split(',')
    const obj: any = {}
    headers.forEach((h, i) => obj[h] = (parts[i] ?? '').trim())
    return obj
  })
  return rows
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end()
  const { csv } = req.body
  if (!csv) return res.status(400).json({ error: 'Missing csv in body' })

  const rows = parseCSV(csv)
  const created: any[] = []

  for (const r of rows) {
    const noteParts: string[] = []
    if (r.timing) noteParts.push(`Timing: ${r.timing}`)
    if (r.setting) noteParts.push(`Setting: ${r.setting}`)
    if (r.season) noteParts.push(`Season: ${r.season}`)
    if (r.notes) noteParts.push(r.notes)

    const idea = await prisma.idea.create({
      data: {
        name: r.name || 'Unnamed',
        category: r.category || null,
        status: r.status || 'ACTIVE',
        energy: r.energy || null,
        notes: noteParts.length ? noteParts.join(' | ') : null,
        links: r.links ? r.links.split('|').map((s: string) => s.trim()).filter(Boolean).join('|') : null,
      }
    })

    if (r.options) {
      const opts = r.options.split('|').map((o: string) => o.trim()).filter(Boolean)
      for (const name of opts) {
        await prisma.ideaOption.create({ data: { ideaId: idea.id, name } })
      }
    }

    created.push(idea)
  }

  res.json({ createdCount: created.length })
}
