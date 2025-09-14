import { NextApiRequest, NextApiResponse } from 'next'
import { PrismaClient } from '@prisma/client'
import { authenticate } from '../../../../lib/auth'

const prisma = new PrismaClient()

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    res.setHeader('Access-Control-Allow-Origin', '*')
res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
if (req.method === 'OPTIONS') return res.status(200).end()

  if (req.method !== 'POST') return res.status(405).end()

  const user = authenticate(req, res)
  if (!user) return

  if (user.role !== 'admin') {
    return res.status(403).json({ error: 'Only admins can upgrade subscriptions' })
  }

  const { slug } = req.query
  const tenant = await prisma.tenant.findUnique({ where: { slug: String(slug) } })

  if (!tenant || tenant.id !== user.tenantId) {
    return res.status(403).json({ error: 'Tenant mismatch or not found' })
  }

  await prisma.tenant.update({
    where: { id: tenant.id },
    data: { subscriptionPlan: 'pro' },
  })

  res.status(200).json({ message: 'Tenant upgraded to Pro plan.' })
}
