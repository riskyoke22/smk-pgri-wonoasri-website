import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    // Try to access the contentClick model
    const count = await db.contentClick.count()
    return NextResponse.json({ 
      success: true, 
      message: 'ContentClick model exists',
      count 
    })
  } catch (error) {
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
