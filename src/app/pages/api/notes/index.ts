
import { NextApiRequest, NextApiResponse } from 'next'
import { PrismaClient } from '@prisma/client'
import { authenticate } from '../../../lib/auth'

const prisma = new PrismaClient()

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
   res.setHeader('Access-Control-Allow-Origin', '*')
res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
if (req.method === 'OPTIONS') return res.status(200).end()
  
  const user = authenticate(req, res)
  if (!user) return

  if (req.method === 'POST') {
    // Check subscription limit
    const { title, content } = req.body
    if (!title || !content) return res.status(400).json({ error: 'Title and content required' })

    const tenant = await prisma.tenant.findUnique({ where: { id: user.tenantId } })
    const notesCount = await prisma.note.count({ where: { tenantId: user.tenantId } })

    if (tenant?.subscriptionPlan === 'free' && notesCount >= 3) {
      return res.status(403).json({ error: 'Note limit reached. Upgrade to Pro to add more.' })
    }

    const note = await prisma.note.create({
      data: {
        title,
        content,
        tenantId: user.tenantId,
        userId: user.userId,
      },
    })

    return res.status(201).json(note)
  } else if (req.method === 'GET') {
    const notes = await prisma.note.findMany({
      where: { tenantId: user.tenantId },
      orderBy: { createdAt: 'desc' },
    })
    return res.status(200).json(notes)
  } else {
    res.setHeader('Allow', ['GET', 'POST'])
    res.status(405).end()
  }
}
