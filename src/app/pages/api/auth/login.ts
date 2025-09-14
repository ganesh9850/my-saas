import { NextApiRequest, NextApiResponse } from 'next'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

const prisma = new PrismaClient()

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    res.setHeader('Access-Control-Allow-Origin', '*')
res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
if (req.method === 'OPTIONS') return res.status(200).end()

  if (req.method !== 'POST') return res.status(405).end()

  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ error: 'Missing email or password' })

  // Find user by email across tenants (emails must be unique per tenant)
  const user = await prisma.user.findFirst({ where: { email } })
  if (!user) return res.status(401).json({ error: 'Invalid credentials' })

  // Compare password
  const passwordValid = await bcrypt.compare(password, user.passwordHash)
  if (!passwordValid) return res.status(401).json({ error: 'Invalid credentials' })

  // Create JWT token with user ID, tenant ID, and role
  const token = jwt.sign(
    { userId: user.id, tenantId: user.tenantId, role: user.role, email: user.email },
    process.env.JWT_SECRET!,
    { expiresIn: '8h' }
  )

  res.status(200).json({ token })
}
