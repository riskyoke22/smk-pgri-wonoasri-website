'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Calendar, ArrowLeft, Newspaper, Loader2, Share2 } from 'lucide-react'
import Link from 'next/link'

interface Berita {
  id: string
  judul: string
  isi: string
  gambar: string | null
  createdAt: string
  updatedAt: string
}

export default function BeritaDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [berita, setBerita] = useState<Berita | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchBerita = async () => {
      try {
        setLoading(true)
        const id = params.id as string
        if (!id) {
          setError('ID berita tidak valid')
          return
        }
        const response = await fetch(`/api/berita/${id}`)
        if (response.ok) {
          const data = await response.json()
          setBerita(data)
        } else {
          setError('Berita tidak ditemukan')
        }
      } catch (error) {
        console.error('Failed to fetch berita:', error)
        setError('Gagal memuat berita')
      } finally {
        setLoading(false)
      }
    }
    fetchBerita()
  }, [params])

  const handleShare = async () => {
    if (navigator.share && berita) {
      try {
        await navigator.share({
          title: berita.judul,
          text: berita.isi.substring(0, 200),
          url: window.location.href
        })
      } catch (error) {
        console.log('Share failed:', error)
      }
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-yellow-500" />
      </div>
    )
  }

  if (error || !berita) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Newspaper className="w-20 h-20 text-blue-900/50 mx-auto mb-6" />
          <h1 className="text-2xl font-bold mb-3">{error || 'Berita tidak ditemukan'}</h1>
          <Link
            href="/berita"
            className="inline-flex items-center gap-2 text-blue-900 hover:text-blue-700 font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Berita
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-900 to-blue-800 text-white py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/berita"
            className="inline-flex items-center gap-2 text-yellow-400 hover:text-yellow-300 transition-colors mb-6 text-sm sm:text-base"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Berita
          </Link>
          <div className="flex items-center gap-2 text-blue-200 text-sm sm:text-base mb-4">
            <Calendar className="w-4 h-4" />
            <span>
              {new Date(berita.createdAt).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold leading-tight">
            {berita.judul}
          </h1>
        </div>
      </header>

      {/* Content */}
      <main className="py-12 sm:py-20">
        <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {berita.gambar && (
            <div className="rounded-2xl overflow-hidden shadow-xl mb-8 sm:mb-12">
              <img
                src={berita.gambar}
                alt={berita.judul}
                className="w-full h-auto"
              />
            </div>
          )}

          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 sm:p-8 md:p-12 shadow-xl">
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <div className="text-foreground leading-relaxed whitespace-pre-wrap">
                {berita.isi}
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <Link
              href="/berita"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-900 hover:bg-blue-800 text-white font-semibold rounded-xl transition-all text-sm sm:text-base"
            >
              <ArrowLeft className="w-4 h-4" />
              Lihat Berita Lainnya
            </Link>

            <button
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-6 py-3 border-2 border-blue-900 text-blue-900 font-semibold rounded-xl hover:bg-blue-900 hover:text-white transition-all text-sm sm:text-base"
            >
              <Share2 className="w-4 h-4" />
              Bagikan
            </button>
          </div>
        </article>
      </main>
    </div>
  )
}
