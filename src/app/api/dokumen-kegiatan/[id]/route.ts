import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { writeFile, unlink } from 'fs/promises'
import { join } from 'path'
import { v4 as uuidv4 } from 'uuid'

// GET - Fetch single document
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const document = await db.dokumenKegiatan.findUnique({
      where: { id: params.id }
    })

    if (!document) {
      return NextResponse.json(
        { error: 'Dokumen tidak ditemukan' },
        { status: 404 }
      )
    }

    return NextResponse.json(document)
  } catch (error) {
    console.error('Error fetching document:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil dokumen' },
      { status: 500 }
    )
  }
}

// PUT - Update document (file replacement)
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const existingDocument = await db.dokumenKegiatan.findUnique({
      where: { id: params.id }
    })

    if (!existingDocument) {
      return NextResponse.json(
        { error: 'Dokumen tidak ditemukan' },
        { status: 404 }
      )
    }

    const formData = await request.formData()
    const judul = formData.get('judul') as string
    const jenis = formData.get('jenis') as string
    const file = formData.get('file') as File

    // Validate at least one field is being updated
    if (!judul && !jenis && !file) {
      return NextResponse.json(
        { error: 'Minimal satu field harus diisi' },
        { status: 400 }
      )
    }

    // Validate jenis if provided
    if (jenis && jenis !== 'juklak' && jenis !== 'juknis') {
      return NextResponse.json(
        { error: 'Jenis harus juklak atau juknis' },
        { status: 400 }
      )
    }

    // Validate file if provided
    if (file) {
      if (file.type !== 'application/pdf') {
        return NextResponse.json(
          { error: 'File harus berformat PDF' },
          { status: 400 }
        )
      }

      const maxSize = 5 * 1024 * 1024 // 5MB
      if (file.size > maxSize) {
        return NextResponse.json(
          { error: 'Ukuran file maksimal 5MB' },
          { status: 400 }
        )
      }

      // Delete old file
      const oldFilePath = join(process.cwd(), 'public', existingDocument.file)
      try {
        await unlink(oldFilePath)
      } catch (error) {
        console.error('Error deleting old file:', error)
      }

      // Save new file
      const fileExtension = '.pdf'
      const fileName = `${uuidv4()}${fileExtension}`
      const filePath = join(process.cwd(), 'public', 'uploads', 'dokumen', fileName)

      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)
      await writeFile(filePath, buffer)

      // Update document with new file
      const updatedDocument = await db.dokumenKegiatan.update({
        where: { id: params.id },
        data: {
          judul: judul || existingDocument.judul,
          jenis: jenis || existingDocument.jenis,
          file: `/uploads/dokumen/${fileName}`
        }
      })

      return NextResponse.json({
        success: true,
        document: updatedDocument
      })
    } else {
      // Update without changing file
      const updatedDocument = await db.dokumenKegiatan.update({
        where: { id: params.id },
        data: {
          judul: judul || existingDocument.judul,
          jenis: jenis || existingDocument.jenis,
        }
      })

      return NextResponse.json({
        success: true,
        document: updatedDocument
      })
    }
  } catch (error) {
    console.error('Error updating document:', error)
    return NextResponse.json(
      { error: 'Gagal mengupdate dokumen' },
      { status: 500 }
    )
  }
}

// DELETE - Delete document
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const document = await db.dokumenKegiatan.findUnique({
      where: { id: params.id }
    })

    if (!document) {
      return NextResponse.json(
        { error: 'Dokumen tidak ditemukan' },
        { status: 404 }
      )
    }

    // Delete file from filesystem
    const filePath = join(process.cwd(), 'public', document.file)
    try {
      await unlink(filePath)
    } catch (error) {
      console.error('Error deleting file:', error)
    }

    // Delete from database
    await db.dokumenKegiatan.delete({
      where: { id: params.id }
    })

    return NextResponse.json({
      success: true,
      message: 'Dokumen berhasil dihapus'
    })
  } catch (error) {
    console.error('Error deleting document:', error)
    return NextResponse.json(
      { error: 'Gagal menghapus dokumen' },
      { status: 500 }
    )
  }
}
