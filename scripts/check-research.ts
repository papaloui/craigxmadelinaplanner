import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const rows = await prisma.researchItem.findMany({
    orderBy: { createdAt: 'asc' },
    select: {
      title: true,
      owner: true,
      status: true,
      nextStep: true,
    },
  })

  console.log(JSON.stringify(rows, null, 2))
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
