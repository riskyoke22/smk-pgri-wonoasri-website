import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const berita = await db.berita.findUnique({
      where: {
        id: id
      }
    })

    if (!berita) {
      return NextResponse.json(
        { error: 'Berita not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(berita)
  } catch (error) {
    console.error('Error fetching berita:', error)
    return NextResponse.json(
      { error: 'Failed to fetch berita' },
      { status: 500 }
    )
  }
}
