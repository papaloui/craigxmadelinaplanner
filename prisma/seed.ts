import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  // Create people
  let craig = await prisma.person.findFirst({ where: { name: 'Craig' } })
  if (!craig) craig = await prisma.person.create({ data: { name: 'Craig', color: '#1E4E8C' } })
  let madalina = await prisma.person.findFirst({ where: { name: 'Madalina' } })
  if (!madalina) madalina = await prisma.person.create({ data: { name: 'Madalina', color: '#2A8C82' } })

  // Seed Plans
  const planPainting = await prisma.plan.create({
    data: {
      id: 'plan-painting',
      title: 'Painting',
      planningStage: 'CONFIRMED',
      startDate: new Date('2026-08-19T00:00:00'),
      endDate: new Date('2026-08-19T00:00:00'),
      allDay: true,
      location: "Craig's Place"
    }
  }).catch(()=>null)
  const planCottage = await prisma.plan.upsert({
    where: { id: 'plan-cottage-weekend' },
    update: {
      title: 'Cottage Weekend',
      planningStage: 'CONFIRMED',
      startDate: new Date('2026-08-20T00:00:00'),
      endDate: new Date('2026-08-23T00:00:00'),
      allDay: true
    },
    create: {
      id: 'plan-cottage-weekend',
      title: 'Cottage Weekend',
      planningStage: 'CONFIRMED',
      startDate: new Date('2026-08-20T00:00:00'),
      endDate: new Date('2026-08-23T00:00:00'),
      allDay: true
    }
  }).catch(()=>null)

  // Seed Ideas & Options (parent-child)
  const ideaGolf = await prisma.idea.upsert({
    where: { id: 'idea-golf' },
    update: {},
    create: {
      id: 'idea-golf',
      name: 'Golf',
      category: 'Sports',
      status: 'ACTIVE',
      energy: 'MEDIUM',
      notes: 'Options: driving range, course, simulator',
      links: null
    }
  })

  const optGolfVic = await prisma.ideaOption.upsert({
    where: { id: 'opt-golf-vic' },
    update: {},
    create: {
      id: 'opt-golf-vic',
      ideaId: ideaGolf.id,
      name: 'Driving range',
      cost: 30,
      location: 'Vic Hadfield Golf & Learning Centre',
      details: 'Covered bays, lessons available',
      link: null
    }
  })

  const optGolfJoshua = await prisma.ideaOption.upsert({
    where: { id: 'opt-golf-joshua' },
    update: {},
    create: {
      id: 'opt-golf-joshua',
      ideaId: ideaGolf.id,
      name: 'Driving range',
      cost: 25,
      location: 'Joshua Creek',
      details: 'Outdoor range, scenic',
      link: null
    }
  })

  const ideaDinner = await prisma.idea.upsert({
    where: { id: 'idea-dinner' },
    update: {},
    create: {
      id: 'idea-dinner',
      name: 'Dinner',
      category: 'Food',
      status: 'ACTIVE',
      notes: 'Tasting menus, casual, takeout options',
      links: null
    }
  })

  const optTasting = await prisma.ideaOption.upsert({
    where: { id: 'opt-dinner-tasting' },
    update: {},
    create: {
      id: 'opt-dinner-tasting',
      ideaId: ideaDinner.id,
      name: 'Tasting menu',
      cost: 100,
      location: null,
      details: 'Reservation recommended',
      link: null
    }
  })

  // attach idea/option ids to existing plans when present
  if (planPainting) {
    await prisma.plan.update({ where: { id: planPainting.id }, data: { ideaId: ideaDinner.id, optionId: optTasting.id } }).catch(()=>{})
  }

  if (planCottage) {
    await prisma.plan.update({ where: { id: planCottage.id }, data: { ideaId: ideaGolf.id, optionId: optGolfVic.id } }).catch(()=>{})
  }

  // attach participants (both Craig and Madalina) when plans were created
  if (planPainting) {
    await prisma.planParticipant.create({ data: { planId: planPainting.id, personId: craig.id } }).catch(()=>{})
    await prisma.planParticipant.create({ data: { planId: planPainting.id, personId: madalina.id } }).catch(()=>{})
  }
  if (planCottage) {
    await prisma.planParticipant.create({ data: { planId: planCottage.id, personId: craig.id } }).catch(()=>{})
    await prisma.planParticipant.create({ data: { planId: planCottage.id, personId: madalina.id } }).catch(()=>{})
  }

  // Seed Busy
  const busyItems = [
    {
      id: 'busy-cottage-craig',
      title: 'Cottage Weekend',
      person: 'CRAIG',
      startDate: new Date('2026-08-20T00:00:00'),
      endDate: new Date('2026-08-23T00:00:00'),
      allDay: true
    },
    {
      id: 'busy-volleyball-madalina',
      title: 'Volleyball',
      person: 'MADALINA',
      startDate: new Date('2026-08-24T00:00:00'),
      endDate: new Date('2026-08-24T00:00:00'),
      allDay: true
    },
    {
      id: 'busy-volleyball-craig-8pm',
      title: 'Volleyball at 8',
      person: 'CRAIG',
      startDate: new Date('2026-08-25T12:00:00'),
      endDate: new Date('2026-08-25T12:00:00'),
      allDay: false,
      startTime: '20:00',
      endTime: '21:30'
    },
    {
      id: 'busy-volleyball-craig-27',
      title: 'Volleyball',
      person: 'CRAIG',
      startDate: new Date('2026-08-27T00:00:00'),
      endDate: new Date('2026-08-27T00:00:00'),
      allDay: true,
      recurrence: 'WEEKLY',
      recurrenceUntil: new Date('2026-10-29T12:00:00')
    }
  ]
  for (const b of busyItems) {
    await prisma.busy.create({ data: b }).catch(()=>{})
  }

  // Seed Research
  const researchItems = [
    {
      id: 'research-volleyball-leagues',
      title: 'Volleyball Leagues',
      owner: 'CRAIG',
      ideaId: ideaGolf.id,
      status: 'ACTIVE',
      cadence: 'ONE_TIME',
      question: 'Which league options fit our location, schedule, and budget?',
      nextStep: 'Craig to research options',
      priority: 1,
      dueDate: new Date('2026-08-22T00:00:00'),
      notes: 'Focus on fall leagues with beginner-friendly divisions.',
      links: null
    },
    {
      id: 'research-tennis-cardio',
      title: 'Tennis Cardio',
      owner: 'MADALINA',
      planId: planPainting?.id,
      status: 'ACTIVE',
      cadence: 'ONE_TIME',
      question: 'Can Craig be added to the family plan for Tennis Cardio?',
      nextStep: 'Madalina to add Craig to family',
      priority: 2,
      links: null
    },
    {
      id: 'research-couch-feet',
      title: "Madalina's Couch Feet",
      owner: 'CRAIG',
      status: 'ACTIVE',
      cadence: 'ONE_TIME',
      question: 'What replacement feet will fit the couch and match the finish?',
      nextStep: 'Craig to measure the current feet and compare options online',
      links: null
    },
    {
      id: 'research-road-trip-playlist',
      title: 'Road Trip Playlist',
      owner: 'MADALINA',
      status: 'ACTIVE',
      cadence: 'ONE_TIME',
      nextStep: 'Madalina to help Craig with his road trip playlist',
      findings: 'Current list needs more upbeat songs for the first driving block.',
      links: null
    }
  ]
  for (const r of researchItems) {
    await prisma.researchItem.create({ data: r }).catch(()=>{})
  }

  // Additional sample Plans for testing filters
  // await prisma.plan.create({ data: { id: 'plan-date-night', title: 'Date Night', planningStage: 'CONFIRMED', startDate: new Date('2026-08-21T00:00:00'), endDate: new Date('2026-08-21T00:00:00'), allDay: false, location: 'Downtown Bistro' } }).catch(()=>{})
  // await prisma.plan.create({ data: { id: 'plan-hike', title: 'Morning Hike', planningStage: 'IN_PROGRESS', startDate: new Date('2026-08-22T00:00:00'), endDate: new Date('2026-08-22T00:00:00'), allDay: true, location: 'Rattlesnake Point' } }).catch(()=>{})
  // await prisma.plan.create({ data: { id: 'plan-museum', title: 'Museum Visit', planningStage: 'EXPLORING', startDate: new Date('2026-08-23T00:00:00'), endDate: new Date('2026-08-23T00:00:00'), allDay: false, location: 'City Museum' } }).catch(()=>{})
  // await prisma.plan.create({ data: { id: 'plan-aspiration', title: 'Overnight Getaway', planningStage: 'ASPIRATIONAL', startDate: new Date('2026-09-01T00:00:00'), endDate: new Date('2026-09-02T00:00:00'), allDay: true } }).catch(()=>{})

  // Additional Research for testing research card filter
  const extraResearch = [
    { id: 'research-hike-trails', title: 'Nearby Hike Trails', owner: 'BOTH', status: 'ACTIVE', cadence: 'ONE_TIME', nextStep: 'Pick a trail', links: null },
    { id: 'research-restaurant-sushi', title: 'Sushi places', owner: 'CRAIG', status: 'ACTIVE', cadence: 'ONE_TIME', nextStep: 'Check menus', links: null },
    { id: 'research-yoga-classes', title: 'Yoga Classes', owner: 'MADALINA', status: 'PENDING', cadence: 'ONGOING', nextStep: '', links: null }
  ]
  for (const r of extraResearch) await prisma.researchItem.create({ data: r }).catch(()=>{})

  console.log('Seed complete')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
