import jwt from 'jsonwebtoken'
import { NextApiRequest, NextApiResponse } from 'next'

export function authenticate(req: NextApiRequest, res: NextApiResponse) {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing or invalid Authorization header' })
    return null
  }

  const token = authHeader.split(' ')[1]
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: number
      tenantId: number
      role: string
      email: string
    }
    return decoded
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' })
    return null
  }
}
