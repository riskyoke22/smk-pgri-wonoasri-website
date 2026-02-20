import { PrismaClient } from '@prisma/client'

// Don't use global cache in development to pick up schema changes
const prisma = new PrismaClient({
  log: ['query'],
})

export const db = prisma
