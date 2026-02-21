import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { v4 as uuidv4 } from 'uuid'

// GET - Fetch all documents
export async function GET() {
  console.log('Dokumen Kegiatan API called')
  try {
    // Check if dokumenKegiatan is available
    if (!('dokumenKegiatan' in db) || typeof (db as any).dokumenKegiatan === 'undefined') {
      console.error('dokumenKegiatan model not available in Prisma client')
      return NextResponse.json(
        { error: 'Model dokumenKegiatan belum tersedia. Silakan regenerate Prisma client.' },
        { status: 500 }
      )
    }

    const documents = await (db as any).dokumenKegiatan.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    })
    return NextResponse.json(documents)
  } catch (error) {
    console.error('Error fetching documents:', error)
    return NextResponse.json(
      { error: 'Failed to fetch documents' },
      { status: 500 }
    )
  }
}

// POST - Upload new document
export async function POST(request: NextRequest) {
  try {
    // Check if dokumenKegiatan is available
    if (!('dokumenKegiatan' in db) || typeof (db as any).dokumenKegiatan === 'undefined') {
      console.error('dokumenKegiatan model not available in Prisma client')
      return NextResponse.json(
        { error: 'Model dokumenKegiatan belum tersedia. Silakan regenerate Prisma client.' },
        { status: 500 }
      )
    }

    const formData = await request.formData()
    const judul = formData.get('judul') as string
    const jenis = formData.get('jenis') as string
    const file = formData.get('file') as File

    // Validate required fields
    if (!judul || !jenis || !file) {
      return NextResponse.json(
        { error: 'Judul, jenis, dan file wajib diisi' },
        { status: 400 }
      )
    }

    // Validate jenis
    if (jenis !== 'juklak' && jenis !== 'juknis') {
      return NextResponse.json(
        { error: 'Jenis harus juklak atau juknis' },
        { status: 400 }
      )
    }

    // Validate file type (PDF only)
    if (file.type !== 'application/pdf') {
      return NextResponse.json(
        { error: 'File harus berformat PDF' },
        { status: 400 }
      )
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024 // 5MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'Ukuran file maksimal 5MB' },
        { status: 400 }
      )
    }

    // Generate unique filename
    const fileExtension = '.pdf'
    const fileName = `${uuidv4()}${fileExtension}`
    const filePath = join(process.cwd(), 'public', 'uploads', 'dokumen', fileName)

    // Ensure directory exists
    await mkdir(join(process.cwd(), 'public', 'uploads', 'dokumen'), { recursive: true })

    // Save file
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    await writeFile(filePath, buffer)

    // Save to database
    const document = await (db as any).dokumenKegiatan.create({
      data: {
        judul,
        jenis,
        file: `/uploads/dokumen/${fileName}`
      }
    })

    return NextResponse.json({
      success: true,
      document
    })
  } catch (error) {
    console.error('Error uploading document:', error)
    return NextResponse.json(
      { error: 'Gagal mengupload dokumen' },
      { status: 500 }
    )
  }
}
