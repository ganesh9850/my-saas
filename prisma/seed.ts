import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  const saltRounds = 10
  const passwordHash = await bcrypt.hash('password', saltRounds)

  const acme = await prisma.tenant.upsert({
    where: { slug: 'acme' },
    update: {},
    create: {
      slug: 'acme',
      name: 'Acme',
      subscriptionPlan: 'free',
    },
  })

  const globex = await prisma.tenant.upsert({
    where: { slug: 'globex' },
    update: {},
    create: {
      slug: 'globex',
      name: 'Globex',
      subscriptionPlan: 'free',
    },
  })

  await prisma.user.upsert({
    where: { email_tenantId: { email: 'admin@acme.test', tenantId: acme.id } },
    update: {},
    create: {
      email: 'admin@acme.test',
      passwordHash,
      tenantId: acme.id,
      role: 'admin',
    },
  })

  await prisma.user.upsert({
    where: { email_tenantId: { email: 'user@acme.test', tenantId: acme.id } },
    update: {},
    create: {
      email: 'user@acme.test',
      passwordHash,
      tenantId: acme.id,
      role: 'member',
    },
  })

  await prisma.user.upsert({
    where: { email_tenantId: { email: 'admin@globex.test', tenantId: globex.id } },
    update: {},
    create: {
      email: 'admin@globex.test',
      passwordHash,
      tenantId: globex.id,
      role: 'admin',
    },
  })

  await prisma.user.upsert({
    where: { email_tenantId: { email: 'user@globex.test', tenantId: globex.id } },
    update: {},
    create: {
      email: 'user@globex.test',
      passwordHash,
      tenantId: globex.id,
      role: 'member',
    },
  })
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
