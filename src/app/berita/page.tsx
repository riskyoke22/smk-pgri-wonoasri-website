'use client'

import { useState, useEffect } from 'react'
import { ChevronRight, ChevronLeft, Calendar, Newspaper, Loader2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

interface Berita {
  id: string
  judul: string
  isi: string
  gambar: string | null
  createdAt: string
  updatedAt: string
}

const ITEMS_PER_PAGE = 6

export default function BeritaPage() {
  const [beritaList, setBeritaList] = useState<Berita[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    const fetchBerita = async () => {
      try {
        setLoading(true)
        const response = await fetch('/api/berita')
        if (response.ok) {
          const data = await response.json()
          setBeritaList(Array.isArray(data) ? data : [])
        }
      } catch (error) {
        console.error('Failed to fetch berita:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchBerita()
  }, [])

  const totalPages = Math.ceil(beritaList.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const endIndex = startIndex + ITEMS_PER_PAGE
  const currentBerita = beritaList.slice(startIndex, endIndex)

  const handlePageChange = (page: number) => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setCurrentPage(page)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-900 to-blue-800 text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-yellow-400 hover:text-yellow-300 transition-colors mb-6 text-sm sm:text-base"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Beranda
          </Link>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">Semua Berita</h1>
          <p className="text-base sm:text-lg text-blue-200 max-w-2xl">
            Informasi terkini seputar kegiatan dan prestasi SMK PGRI Wonoasri
          </p>
        </div>
      </header>

      {/* Content */}
      <main className="py-12 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="w-12 h-12 animate-spin text-yellow-500" />
            </div>
          ) : beritaList.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-12 text-center">
              <Newspaper className="w-20 h-20 text-blue-900/50 mx-auto mb-6" />
              <h2 className="text-2xl font-bold mb-3">Belum Ada Berita</h2>
              <p className="text-foreground/60">Belum ada berita yang ditambahkan.</p>
            </div>
          ) : (
            <>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-12">
                {currentBerita.map((berita) => (
                  <Link
                    key={berita.id}
                    href={`/berita/${berita.id}`}
                    className="group"
                  >
                    <article className="bg-white dark:bg-slate-800 rounded-xl sm:rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 h-full flex flex-col">
                      {berita.gambar ? (
                        <div className="aspect-video bg-gradient-to-br from-blue-900/20 to-blue-800/10 relative overflow-hidden">
                          <img
                            src={berita.gambar}
                            alt={berita.judul}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                      ) : (
                        <div className="aspect-video bg-gradient-to-br from-blue-900/20 to-blue-800/10 flex items-center justify-center">
                          <Newspaper className="w-16 h-16 text-blue-900/50" />
                        </div>
                      )}
                      <div className="p-4 sm:p-6 flex-grow">
                        <div className="flex items-center gap-2 text-foreground/60 text-xs sm:text-sm mb-3">
                          <Calendar className="w-4 h-4" />
                          <span>
                            {new Date(berita.createdAt).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric'
                            })}
                          </span>
                        </div>
                        <h3 className="text-base sm:text-lg font-bold mb-3 line-clamp-2 group-hover:text-blue-900 transition-colors">
                          {berita.judul}
                        </h3>
                        <p className="text-sm sm:text-base text-foreground/70 leading-relaxed line-clamp-3">
                          {berita.isi}
                        </p>
                      </div>
                      <div className="px-4 sm:px-6 pb-4 sm:pb-6">
                        <span className="inline-flex items-center gap-2 text-blue-900 font-bold text-base sm:text-lg group-hover:gap-3 transition-all">
                          Baca Selengkapnya
                          <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
                        </span>
                      </div>
                    </article>
                  </Link>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 flex-wrap">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-2 sm:px-4 sm:py-2 rounded-lg bg-white dark:bg-slate-800 shadow hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm sm:text-base font-medium border border-border"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                    // Show first page, last page, and pages around current page
                    if (
                      page === 1 ||
                      page === totalPages ||
                      (page >= currentPage - 1 && page <= currentPage + 1)
                    ) {
                      return (
                        <button
                          key={page}
                          onClick={() => handlePageChange(page)}
                          className={`w-10 h-10 sm:w-12 sm:h-12 rounded-lg font-medium transition-all text-sm sm:text-base ${
                            currentPage === page
                              ? 'bg-blue-900 text-white'
                              : 'bg-white dark:bg-slate-800 shadow hover:shadow-lg border border-border'
                          }`}
                        >
                          {page}
                        </button>
                      )
                    } else if (
                      page === currentPage - 2 ||
                      page === currentPage + 2
                    ) {
                      return (
                        <span
                          key={page}
                          className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center text-foreground/50 text-sm sm:text-base"
                        >
                          ...
                        </span>
                      )
                    }
                    return null
                  })}

                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="p-2 sm:px-4 sm:py-2 rounded-lg bg-white dark:bg-slate-800 shadow hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm sm:text-base font-medium border border-border"
                    aria-label="Next page"
                  >
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  )
}
