import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { contentType, contentId, contentName } = body
    
    // Validate required fields
    if (!contentType) {
      return NextResponse.json(
        { error: 'contentType is required' },
        { status: 400 }
      )
    }
    
    // Get client info
    const ip = request.headers.get('x-forwarded-for') || 
              request.headers.get('x-real-ip') || 
              null
    const userAgent = request.headers.get('user-agent') || null
    
    // Track the click
    await db.contentClick.create({
      data: {
        contentType,
        contentId: contentId || null,
        contentName: contentName || null,
        ip,
        userAgent
      }
    })
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error tracking click:', error)
    // Don't fail the request, just log the error
    return NextResponse.json({ success: true })
  }
}
