import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'
import * as path from 'path'

const prisma = new PrismaClient()

const csvPath = path.resolve(process.cwd(), 'data', 'Craig_and_Madalinas_Planner_Ideas_and_Options.csv')

function parseCsvLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
      continue
    }
    if (char === ',' && !inQuotes) {
      result.push(current)
      current = ''
      continue
    }
    current += char
  }
  result.push(current)
  return result.map((value) => value.trim())
}

function parseCsv(text: string): Record<string, string>[] {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)

  if (lines.length < 2) return []

  const headers = parseCsvLine(lines[0])
  const rows: Record<string, string>[] = []

  for (let i = 1; i < lines.length; i++) {
    const values = parseCsvLine(lines[i])
    if (values.length < headers.length) continue

    const row: Record<string, string> = {}
    headers.forEach((header, index) => {
      row[header] = values[index] ?? ''
    })

    if (!row.Idea || row.Idea.trim() === '') continue
    rows.push(row)
  }

  return rows
}

function splitTags(input: string): string[] {
  if (!input) return []
  return input
    .split(/[\/|,]+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const normalized = part.replace(/\s+/g, ' ')
      if (normalized === 'At Home') return 'At Home'
      if (normalized === 'Indoor / Outdoor') return 'Indoor'
      return normalized
    })
}

function normalizeIdeaTag(tag: string): string {
  const value = tag.trim()
  const map: Record<string, string> = {
    'Full Day': 'Full Day',
    'Full-day': 'Full Day',
    'Full day': 'Full Day',
    'At Home': 'At Home',
    'Indoor / Outdoor': 'Indoor',
    'Indoor / Outdoor / At Home': 'Indoor',
  }
  return map[value] || value
}

function normalizeCost(value: string): number | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  const cleaned = trimmed.replace(/[$,]/g, '')
  const parsed = Number(cleaned)
  if (!Number.isFinite(parsed)) return null
  return parsed
}

async function createOrUpdateIdeaForRow(row: Record<string, string>) {
  const ideaName = row.Idea?.trim()
  if (!ideaName) return

  const existing = await prisma.idea.findFirst({ where: { name: ideaName } })
  const idea = existing ?? await prisma.idea.create({
    data: {
      name: ideaName,
      category: row.Category || null,
      status: (row['Idea Status'] || 'ACTIVE').trim() || 'ACTIVE',
      notes: [row['Idea Notes'], row['Source / Creator'], row['Idea Source Link']].filter(Boolean).join(' | ') || null,
      energy: row.Energy || null,
      links: row['Idea Source Link'] || null,
    }
  })

  const tags = splitTags(row.Timing || '')
  for (const tag of tags) {
    const normalized = normalizeIdeaTag(tag)
    if (!normalized) continue
    await prisma.ideaTiming.upsert({
      where: { ideaId_tag: { ideaId: idea.id, tag: normalized } },
      update: {},
      create: { ideaId: idea.id, tag: normalized },
    }).catch(() => undefined)
  }

  const settings = splitTags(row.Setting || '')
  for (const tag of settings) {
    const normalized = tag.trim()
    if (!normalized) continue
    await prisma.ideaSetting.upsert({
      where: { ideaId_tag: { ideaId: idea.id, tag: normalized } },
      update: {},
      create: { ideaId: idea.id, tag: normalized },
    }).catch(() => undefined)
  }

  const seasons = splitTags(row.Season || '')
  for (const tag of seasons) {
    const normalized = tag.trim()
    if (!normalized) continue
    await prisma.ideaSeason.upsert({
      where: { ideaId_tag: { ideaId: idea.id, tag: normalized } },
      update: {},
      create: { ideaId: idea.id, tag: normalized },
    }).catch(() => undefined)
  }

  if (row.Option && row.Option.trim()) {
    await prisma.ideaOption.create({
      data: {
        ideaId: idea.id,
        name: row.Option.trim(),
        cost: normalizeCost(row['Option Cost'] || row['Idea Cost'] || ''),
        location: row['Option Location'] || null,
        details: row['Option Details'] || null,
        link: row['Option Source / Link'] || null,
        status: row['Option Status'] || null,
        notes: [row['Option Notes'], row['Option Who Added'], row['Option Rating']].filter(Boolean).join(' | ') || null,
      }
    }).catch(() => undefined)
  }

  if (!existing) {
    await prisma.idea.update({
      where: { id: idea.id },
      data: {
        category: row.Category || idea.category,
        status: (row['Idea Status'] || idea.status || 'ACTIVE').trim() || 'ACTIVE',
        energy: row.Energy || idea.energy,
        notes: [idea.notes, row['Idea Notes']].filter(Boolean).join(' | ') || null,
        links: row['Idea Source Link'] || idea.links,
      }
    })
  }
}

async function main() {
  if (!fs.existsSync(csvPath)) {
    throw new Error(`CSV not found: ${csvPath}`)
  }

  const csvText = fs.readFileSync(csvPath, 'utf8')
  const rows = parseCsv(csvText)

  console.log(`Parsed ${rows.length} idea rows from CSV.`)

  let count = 0
  for (const row of rows) {
    await createOrUpdateIdeaForRow(row)
    count += 1
  }

  console.log(`Imported ${count} rows into Prisma ideas database.`)
}

main()
  .catch((error) => {
    console.error('Import failed:', error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
