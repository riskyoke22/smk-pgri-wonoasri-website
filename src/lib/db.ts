import { PrismaClient } from '@prisma/client'

// Don't use global cache in development to pick up schema changes
// Updated: 2026-02-21 - Force reload after db:push
const prisma = new PrismaClient({
  log: ['query'],
})

export const db = prisma
