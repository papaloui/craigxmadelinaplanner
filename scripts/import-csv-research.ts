import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'
import * as path from 'path'

const prisma = new PrismaClient()
const csvPath = path.resolve(process.cwd(), 'data', 'Craig_and_Madalinas_Planner_Research.csv')

function parseCsvLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false

  for (let index = 0; index < line.length; index++) {
    const char = line[index]

    if (char === '"') {
      if (inQuotes && line[index + 1] === '"') {
        current += '"'
        index += 1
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
    .filter(Boolean)

  if (lines.length < 2) return []

  const headers = parseCsvLine(lines[0])
  const rows: Record<string, string>[] = []

  for (let index = 1; index < lines.length; index++) {
    const values = parseCsvLine(lines[index])
    if (values.length < headers.length) continue

    const row: Record<string, string> = {}
    headers.forEach((header, headerIndex) => {
      row[header] = values[headerIndex] ?? ''
    })

    if (!row['Topic / Project']?.trim()) continue
    rows.push(row)
  }

  return rows
}

function normalizeOwner(value: string): string {
  const normalized = value.trim().toUpperCase()
  if (normalized === 'CRAIG' || normalized === 'MADALINA' || normalized === 'BOTH') return normalized
  return 'BOTH'
}

function normalizeCadence(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, '_') || 'ONE_TIME'
}

function normalizeStatus(bucket: string, status: string): string {
  const normalizedStatus = status.trim().toUpperCase()
  const normalizedBucket = bucket.trim().toUpperCase()

  if (normalizedStatus === 'COMPLETE' || normalizedStatus === 'COMPLETED' || normalizedStatus === 'DONE') return 'COMPLETE'
  if (normalizedStatus === 'PENDING') return 'PENDING'
  if (normalizedBucket.includes('LATER') || normalizedBucket.includes('MAYBE')) return 'PENDING'
  return 'ACTIVE'
}

function normalizePriority(value: string): number | null {
  const normalized = value.trim().toUpperCase()
  if (!normalized) return null
  if (normalized === 'HIGH') return 1
  if (normalized === 'MEDIUM') return 2
  if (normalized === 'LOW') return 3
  const parsed = Number(normalized)
  return Number.isFinite(parsed) ? parsed : null
}

function normalizeDate(value: string): Date | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  const parsed = new Date(trimmed)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

function buildNotes(row: Record<string, string>): string | null {
  const parts = [
    row['Research Bucket'] ? `Bucket: ${row['Research Bucket']}` : '',
    row['Research Type'] ? `Type: ${row['Research Type']}` : '',
    row['Findings / Notes'] || '',
  ].filter(Boolean)

  return parts.length ? parts.join('\n') : null
}

async function importRow(row: Record<string, string>) {
  const title = row['Topic / Project'].trim()
  const data = {
    title,
    owner: normalizeOwner(row.Owner || ''),
    question: row['Research Item / Question']?.trim() || null,
    status: normalizeStatus(row['Research Bucket'] || '', row.Status || ''),
    nextStep: row['Next Step']?.trim() || null,
    cadence: normalizeCadence(row.Cadence || ''),
    priority: normalizePriority(row.Priority || ''),
    dueDate: normalizeDate(row['Due Date'] || ''),
    findings: row['Findings / Notes']?.trim() || null,
    notes: buildNotes(row),
    links: row.Link?.trim() || null,
    createdAt: normalizeDate(row['Date Added'] || '') || new Date(),
    completedAt: normalizeStatus(row['Research Bucket'] || '', row.Status || '') === 'COMPLETE' ? new Date() : null,
  }

  const existing = await prisma.researchItem.findFirst({ where: { title } })
  if (existing) {
    await prisma.researchItem.update({ where: { id: existing.id }, data })
    return { updated: true }
  }

  await prisma.researchItem.create({ data })
  return { created: true }
}

async function main() {
  if (!fs.existsSync(csvPath)) {
    throw new Error(`CSV not found: ${csvPath}`)
  }

  const rows = parseCsv(fs.readFileSync(csvPath, 'utf8'))
  console.log(`Parsed ${rows.length} research rows from CSV.`)

  let created = 0
  let updated = 0

  for (const row of rows) {
    const result = await importRow(row)
    if (result.created) created += 1
    if (result.updated) updated += 1
  }

  console.log(`Imported research rows. Created: ${created}, Updated: ${updated}.`)
}

main()
  .catch((error) => {
    console.error('Research import failed:', error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
