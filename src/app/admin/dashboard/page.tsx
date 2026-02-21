'use client'

import { useEffect, useState, useCallback } from 'react'
import { GraduationCap, LogOut, Menu, X, Newspaper, Image as ImageIcon, Users, LayoutDashboard, Plus, Edit2, Trash2, Loader2, Settings, UserCog, Eye, MousePointerClick, TrendingUp, Award, FileText, FileDown, Upload, AlertCircle } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface Berita {
  id: string
  judul: string
  isi: string
  gambar?: string
  createdAt: string
}

interface Galeri {
  id: string
  judul: string
  gambar: string
  createdAt: string
}

interface User {
  id: string
  username: string
  role: string
  createdAt: string
  updatedAt: string
}

interface DokumenKegiatan {
  id: string
  judul: string
  jenis: 'juklak' | 'juknis'
  file: string
  createdAt: string
  updatedAt: string
}

interface Stats {
  beritaCount: number
  galeriCount: number
}

interface AnalyticsData {
  totalVisitors: number
  todayVisitors: number
  thisMonthVisitors: number
  totalClicks: number
  popularPrograms: Array<{
    id: string
    title: string
    clicks: number
  }>
  clicksByContentType: Array<{
    type: string
    clicks: number
  }>
}

interface PopularProgram {
  id: string
  title: string
  clicks: number
}

interface ContentTypeClick {
  type: string
  clicks: number
}

export default function AdminDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [activeTab, setActiveTab] = useState<'dashboard' | 'berita' | 'galeri' | 'users' | 'dokumen'>('dashboard')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [stats, setStats] = useState<Stats>({ beritaCount: 0, galeriCount: 0 })
  const [beritaList, setBeritaList] = useState<Berita[]>([])
  const [galeriList, setGaleriList] = useState<Galeri[]>([])
  const [usersList, setUsersList] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [analyticsLoading, setAnalyticsLoading] = useState(true)
  const { toast } = useToast()
  const [dokumenList, setDokumenList] = useState<DokumenKegiatan[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [editingDocument, setEditingDocument] = useState<DokumenKegiatan | null>(null)
  const [formJudul, setFormJudul] = useState('')
  const [formJenis, setFormJenis] = useState<'juklak' | 'juknis'>('juklak')
  const [formFile, setFormFile] = useState<File | null>(null)

  const checkAuth = useCallback(async () => {
    try {
      const response = await fetch('/api/auth/me')
      if (!response.ok) {
        router.push('/admin')
        return
      }
      const data = await response.json()
      setUser(data.user)
    } catch (error) {
      router.push('/admin')
    }
  }, [router])

  const fetchStats = useCallback(async () => {
    const [beritaRes, galeriRes] = await Promise.all([
      fetch('/api/berita'),
      fetch('/api/galeri')
    ])
    const beritaData = await beritaRes.json()
    const galeriData = await galeriRes.json()
    setStats({
      beritaCount: beritaData.length || 0,
      galeriCount: galeriData.length || 0
    })
    setLoading(false)
  }, [])

  const fetchBerita = useCallback(async () => {
    const response = await fetch('/api/berita')
    const data = await response.json()
    setBeritaList(data)
  }, [])

  const fetchGaleri = useCallback(async () => {
    const response = await fetch('/api/galeri')
    const data = await response.json()
    setGaleriList(data)
  }, [])

  const handleLogout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/admin')
  }, [router])

  const deleteBerita = useCallback(async (id: string) => {
    if (!confirm('Are you sure you want to delete this berita?')) return
    await fetch(`/api/berita/${id}`, { method: 'DELETE' })
    fetchBerita()
    fetchStats()
  }, [fetchBerita, fetchStats])

  const deleteGaleri = useCallback(async (id: string) => {
    if (!confirm('Are you sure you want to delete this galeri item?')) return
    await fetch(`/api/galeri/${id}`, { method: 'DELETE' })
    fetchGaleri()
    fetchStats()
  }, [fetchGaleri, fetchStats])

  const fetchUsers = useCallback(async () => {
    const response = await fetch('/api/users')
    const data = await response.json()
    setUsersList(data)
  }, [])

  const fetchAnalytics = useCallback(async () => {
    try {
      setAnalyticsLoading(true)
      const response = await fetch('/api/analytics')
      const data = await response.json()
      setAnalytics(data)
    } catch (error) {
      console.error('Failed to fetch analytics:', error)
    } finally {
      setAnalyticsLoading(false)
    }
  }, [])

  const deleteUser = useCallback(async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus user ini?')) return
    const response = await fetch(`/api/users/${id}`, { method: 'DELETE' })
    if (response.ok) {
      fetchUsers()
    }
  }, [fetchUsers])

  const fetchDokumen = useCallback(async () => {
    try {
      const response = await fetch('/api/dokumen-kegiatan')
      const data = await response.json()

      // Ensure we always set an array, even if the response is an error
      if (response.ok && Array.isArray(data)) {
        setDokumenList(data)
      } else {
        setDokumenList([])
        if (!response.ok) {
          toast({
            title: 'Gagal mengambil dokumen',
            description: data.error || 'Terjadi kesalahan saat mengambil data dokumen',
            variant: 'destructive'
          })
        }
      }
    } catch (error) {
      console.error('Failed to fetch documents:', error)
      setDokumenList([])
      toast({
        title: 'Gagal mengambil dokumen',
        description: 'Terjadi kesalahan saat mengambil data dokumen',
        variant: 'destructive'
      })
    }
  }, [toast])

  const handleOpenModal = useCallback(() => {
    setEditingDocument(null)
    setFormJudul('')
    setFormJenis('juklak')
    setFormFile(null)
    setIsModalOpen(true)
  }, [])

  const handleEditDocument = useCallback((doc: DokumenKegiatan) => {
    setEditingDocument(doc)
    setFormJudul(doc.judul)
    setFormJenis(doc.jenis)
    setFormFile(null)
    setIsModalOpen(true)
  }, [])

  const handleSubmitDokumen = useCallback(async () => {
    // Validate required fields
    if (!formJudul || !formJenis) {
      toast({
        title: 'Validasi gagal',
        description: 'Judul dan jenis wajib diisi',
        variant: 'destructive'
      })
      return
    }

    // Validate file for new documents
    if (!editingDocument && !formFile) {
      toast({
        title: 'Validasi gagal',
        description: 'File wajib diisi untuk dokumen baru',
        variant: 'destructive'
      })
      return
    }

    // Validate file type
    if (formFile && formFile.type !== 'application/pdf') {
      toast({
        title: 'Validasi gagal',
        description: 'File harus berformat PDF',
        variant: 'destructive'
      })
      return
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024 // 5MB
    if (formFile && formFile.size > maxSize) {
      toast({
        title: 'Validasi gagal',
        description: 'Ukuran file maksimal 5MB',
        variant: 'destructive'
      })
      return
    }

    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append('judul', formJudul)
      formData.append('jenis', formJenis)
      if (formFile) {
        formData.append('file', formFile)
      }

      const url = editingDocument
        ? `/api/dokumen-kegiatan/${editingDocument.id}`
        : '/api/dokumen-kegiatan'
      const method = editingDocument ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        body: formData
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Gagal menyimpan dokumen')
      }

      toast({
        title: editingDocument ? 'Dokumen berhasil diperbarui' : 'Dokumen berhasil ditambahkan',
        description: editingDocument ? 'Dokumen berhasil diperbarui' : 'Dokumen baru berhasil ditambahkan'
      })

      setIsModalOpen(false)
      fetchDokumen()
    } catch (error: any) {
      toast({
        title: 'Gagal menyimpan dokumen',
        description: error.message || 'Terjadi kesalahan saat menyimpan dokumen',
        variant: 'destructive'
      })
    } finally {
      setIsUploading(false)
    }
  }, [formJudul, formJenis, formFile, editingDocument, toast, fetchDokumen])

  const handleDeleteDokumen = useCallback(async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus dokumen ini?')) return
    try {
      const response = await fetch(`/api/dokumen-kegiatan/${id}`, {
        method: 'DELETE'
      })
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Gagal menghapus dokumen')
      }

      toast({
        title: 'Dokumen berhasil dihapus',
        description: 'Dokumen berhasil dihapus dari sistem'
      })

      fetchDokumen()
    } catch (error: any) {
      toast({
        title: 'Gagal menghapus dokumen',
        description: error.message || 'Terjadi kesalahan saat menghapus dokumen',
        variant: 'destructive'
      })
    }
  }, [toast, fetchDokumen])

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  useEffect(() => {
    if (user) {
      fetchStats()
      if (activeTab === 'dashboard') fetchAnalytics()
      if (activeTab === 'berita') fetchBerita()
      if (activeTab === 'galeri') fetchGaleri()
      if (activeTab === 'users') fetchUsers()
      if (activeTab === 'dokumen') fetchDokumen()
    }
  }, [user, activeTab, fetchStats, fetchBerita, fetchGaleri, fetchUsers, fetchAnalytics, fetchDokumen])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-border sticky top-0 z-50">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden"
              >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
              <Link href="/" className="flex items-center gap-2">
                <GraduationCap className="w-8 h-8 text-blue-900" />
                <div>
                  <h1 className="text-lg font-bold">SMK PGRI Wonoasri</h1>
                  <p className="text-xs text-foreground/60">Admin Panel</p>
                </div>
              </Link>
            </div>

            <div className="flex items-center gap-4">
              <span className="hidden sm:block text-sm text-foreground/60">
                Welcome, {user?.username}
              </span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors text-sm"
              >
                <LogOut size={18} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          } fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-900 border-r border-border pt-20 transform transition-transform md:translate-x-0 md:static md:pt-0`}
        >
          <nav className="p-4 space-y-2">
            <button
              onClick={() => { setActiveTab('dashboard'); setMobileMenuOpen(false) }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                activeTab === 'dashboard'
                  ? 'bg-blue-900 text-white'
                  : 'hover:bg-muted'
              }`}
            >
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </button>
            <button
              onClick={() => { setActiveTab('berita'); setMobileMenuOpen(false) }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                activeTab === 'berita'
                  ? 'bg-blue-900 text-white'
                  : 'hover:bg-muted'
              }`}
            >
              <Newspaper size={20} />
              <span>Berita</span>
            </button>
            <button
              onClick={() => { setActiveTab('galeri'); setMobileMenuOpen(false) }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                activeTab === 'galeri'
                  ? 'bg-blue-900 text-white'
                  : 'hover:bg-muted'
              }`}
            >
              <ImageIcon size={20} />
              <span>Galeri</span>
            </button>
            <div className="border-t border-border my-2" />
            <Link
              href="/admin/settings"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors hover:bg-muted"
            >
              <Settings size={20} />
              <span>Setting</span>
            </Link>
            <button
              onClick={() => { setActiveTab('users'); setMobileMenuOpen(false) }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                activeTab === 'users'
                  ? 'bg-yellow-500 text-white'
                  : 'hover:bg-muted'
              }`}
            >
              <UserCog size={20} />
              <span>User Management</span>
            </button>
            <div className="border-t border-border my-2" />
            <button
              onClick={() => { setActiveTab('dokumen'); setMobileMenuOpen(false) }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                activeTab === 'dokumen'
                  ? 'bg-blue-900 text-white'
                  : 'hover:bg-muted'
              }`}
            >
              <FileText size={20} />
              <span>Dokumen Kegiatan</span>
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8">
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <h2 className="text-3xl font-bold">Dashboard Overview</h2>

              {/* Analytics Loading State */}
              {analyticsLoading && (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              )}

              {/* Analytics Cards */}
              {!analyticsLoading && analytics && (
                <>
                  {/* Visitor Stats Grid */}
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Total Visitors */}
                    <div className="bg-gradient-to-br from-blue-900 to-blue-800 rounded-2xl p-6 text-white shadow-xl">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-white/80 mb-1">Total Visitors</p>
                          <p className="text-4xl font-bold">{analytics.totalVisitors}</p>
                        </div>
                        <Users size={48} className="text-white/20" />
                      </div>
                    </div>

                    {/* Today's Visitors */}
                    <div className="bg-gradient-to-br from-blue-900 to-blue-800 rounded-2xl p-6 text-white shadow-xl">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-white/80 mb-1">Today's Visitors</p>
                          <p className="text-4xl font-bold">{analytics.todayVisitors}</p>
                        </div>
                        <Eye size={48} className="text-white/20" />
                      </div>
                    </div>

                    {/* This Month's Visitors */}
                    <div className="bg-gradient-to-br from-blue-900 to-blue-800 rounded-2xl p-6 text-white shadow-xl">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-white/80 mb-1">This Month's Visitors</p>
                          <p className="text-4xl font-bold">{analytics.thisMonthVisitors}</p>
                        </div>
                        <Users size={48} className="text-white/20" />
                      </div>
                    </div>

                    {/* Total Clicks */}
                    <div className="bg-gradient-to-br from-blue-900 to-blue-800 rounded-2xl p-6 text-white shadow-xl">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-white/80 mb-1">Total Clicks</p>
                          <p className="text-4xl font-bold">{analytics.totalClicks}</p>
                        </div>
                        <MousePointerClick size={48} className="text-white/20" />
                      </div>
                    </div>
                  </div>

                  {/* Content Stats and Analytics Grid */}
                  <div className="grid lg:grid-cols-2 gap-6">
                    {/* Popular Programs */}
                    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-lg">
                      <div className="flex items-center gap-3 mb-6">
                        <Award size={28} className="text-blue-900" />
                        <h3 className="text-xl font-bold">Popular Programs</h3>
                      </div>
                      {analytics.popularPrograms && analytics.popularPrograms.length > 0 ? (
                        <div className="space-y-4">
                          {analytics.popularPrograms.slice(0, 3).map((program, index) => (
                            <div key={program.id} className="flex items-center justify-between p-4 bg-muted/50 rounded-xl">
                              <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${
                                  index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : 'bg-orange-600'
                                }`}>
                                  {index + 1}
                                </div>
                                <span className="font-medium line-clamp-1">{program.title}</span>
                              </div>
                              <div className="flex items-center gap-2 text-blue-900">
                                <MousePointerClick size={16} />
                                <span className="font-semibold">{program.clicks}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-center text-foreground/60 py-8">No program data available</p>
                      )}
                    </div>

                    {/* Clicks by Content Type */}
                    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-lg">
                      <div className="flex items-center gap-3 mb-6">
                        <TrendingUp size={28} className="text-blue-900" />
                        <h3 className="text-xl font-bold">Clicks by Content Type</h3>
                      </div>
                      {analytics.clicksByContentType && analytics.clicksByContentType.length > 0 ? (
                        <div className="space-y-4">
                          {analytics.clicksByContentType.map((item) => (
                            <div key={item.type} className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="font-medium capitalize">{item.type}</span>
                                <span className="text-blue-900 font-semibold">{item.clicks} clicks</span>
                              </div>
                              <div className="w-full bg-muted rounded-full h-3">
                                <div
                                  className="bg-gradient-to-r from-blue-900 to-blue-700 h-3 rounded-full transition-all"
                                  style={{
                                    width: `${(item.clicks / Math.max(...analytics.clicksByContentType.map(c => c.clicks))) * 100}%`
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-center text-foreground/60 py-8">No click data available</p>
                      )}
                    </div>
                  </div>

                  {/* Existing Content Stats */}
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-gradient-to-br from-blue-900 to-blue-800 rounded-2xl p-6 text-white shadow-xl">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-white/80 mb-1">Total Berita</p>
                          <p className="text-4xl font-bold">{stats.beritaCount}</p>
                        </div>
                        <Newspaper size={48} className="text-white/20" />
                      </div>
                      <button
                        onClick={() => setActiveTab('berita')}
                        className="inline-flex items-center gap-2 mt-4 text-white/90 hover:text-yellow-400 transition-colors"
                      >
                        Lihat Semua →
                      </button>
                    </div>

                    <div className="bg-gradient-to-br from-blue-900 to-blue-800 rounded-2xl p-6 text-white shadow-xl">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-white/80 mb-1">Total Galeri</p>
                          <p className="text-4xl font-bold">{stats.galeriCount}</p>
                        </div>
                        <ImageIcon size={48} className="text-white/20" />
                      </div>
                      <button
                        onClick={() => setActiveTab('galeri')}
                        className="inline-flex items-center gap-2 mt-4 text-white/90 hover:text-yellow-400 transition-colors"
                      >
                        Lihat Semua →
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Berita Tab */}
          {activeTab === 'berita' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 overflow-visible">
                <h2 className="text-3xl font-bold">Manage Berita</h2>
                <Link
                  href="/admin/berita/new"
                  className="z-10 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-w-[140px] sm:min-w-fit whitespace-nowrap bg-blue-900 hover:bg-blue-800 text-white rounded-lg transition-colors text-sm sm:text-base shadow-md hover:shadow-lg"
                >
                  <Plus size={20} className="flex-shrink-0" />
                  <span>Tambah Berita</span>
                </Link>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-xl shadow-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold">Title</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold hidden md:table-cell">Date</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {beritaList.length === 0 ? (
                        <tr>
                          <td colSpan={3} className="px-6 py-8 text-center text-foreground/60">
                            No berita found. Create your first one!
                          </td>
                        </tr>
                      ) : (
                        beritaList.map((berita) => (
                          <tr key={berita.id} className="hover:bg-muted/50">
                            <td className="px-6 py-4">
                              <div className="font-medium line-clamp-1">{berita.judul}</div>
                              <div className="text-sm text-foreground/60 line-clamp-1">{berita.isi}</div>
                            </td>
                            <td className="px-6 py-4 text-sm text-foreground/60 hidden md:table-cell">
                              {new Date(berita.createdAt).toLocaleDateString('id-ID')}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <Link
                                  href={`/admin/berita/${berita.id}`}
                                  className="p-2 hover:bg-blue-900/10 rounded-lg transition-colors text-blue-900"
                                  title="Edit"
                                >
                                  <Edit2 size={18} />
                                </Link>
                                <button
                                  onClick={() => deleteBerita(berita.id)}
                                  className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-red-500"
                                  title="Delete"
                                >
                                  <Trash2 size={18} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Galeri Tab */}
          {activeTab === 'galeri' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 overflow-visible">
                <h2 className="text-3xl font-bold">Manage Galeri</h2>
                <Link
                  href="/admin/galeri/new"
                  className="z-10 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-w-[140px] sm:min-w-fit whitespace-nowrap bg-blue-900 hover:bg-blue-800 text-white rounded-lg transition-colors text-sm sm:text-base shadow-md hover:shadow-lg"
                >
                  <Plus size={20} className="flex-shrink-0" />
                  <span>Tambah Galeri</span>
                </Link>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {galeriList.length === 0 ? (
                  <div className="col-span-full text-center py-12 text-foreground/60">
                    No galeri items found. Add your first image!
                  </div>
                ) : (
                  galeriList.map((item) => (
                    <div key={item.id} className="bg-white dark:bg-slate-900 rounded-xl shadow-lg overflow-hidden group">
                      <div className="aspect-square bg-muted flex items-center justify-center">
                        {item.gambar ? (
                          <img
                            src={item.gambar}
                            alt={item.judul}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="w-12 h-12 text-foreground/20" />
                        )}
                      </div>
                      <div className="p-4">
                        <h3 className="font-medium line-clamp-1 mb-2">{item.judul}</h3>
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/admin/galeri/${item.id}`}
                            className="flex-1 p-2 bg-blue-900/10 text-blue-900 rounded-lg hover:bg-blue-900/20 transition-colors text-center text-sm font-medium"
                          >
                            Edit
                          </Link>
                          <button
                            onClick={() => deleteGaleri(item.id)}
                            className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-red-500"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h2 className="text-3xl font-bold">Manajemen User</h2>
                <Link
                  href="/admin/users/new"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg transition-colors"
                >
                  <Plus size={20} />
                  <span>Tambah User</span>
                </Link>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-xl shadow-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold">Username</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold">Role</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold hidden md:table-cell">Created At</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {usersList.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-6 py-8 text-center text-foreground/60">
                            Belum ada user. Tambah user baru sekarang!
                          </td>
                        </tr>
                      ) : (
                        usersList.map((userItem) => (
                          <tr key={userItem.id} className="hover:bg-muted/50">
                            <td className="px-6 py-4">
                              <div className="font-medium">{userItem.username}</div>
                              <div className="text-sm text-foreground/60">{userItem.id}</div>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                userItem.role === 'admin'
                                  ? 'bg-blue-100 text-blue-800'
                                  : userItem.role === 'editor'
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}>
                                {userItem.role}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-foreground/60 hidden md:table-cell">
                              {new Date(userItem.createdAt).toLocaleDateString('id-ID')}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => deleteUser(userItem.id)}
                                  className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-red-500"
                                  title="Hapus"
                                  disabled={usersList.length <= 1}
                                >
                                  <Trash2 size={18} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Dokumen Kegiatan Tab */}
          {activeTab === 'dokumen' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h2 className="text-3xl font-bold">Dokumen Kegiatan</h2>
                <Button
                  onClick={handleOpenModal}
                  className="bg-blue-900 hover:bg-blue-800 text-white gap-2"
                >
                  <Plus size={20} />
                  <span>Tambah Dokumen</span>
                </Button>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-xl shadow-lg overflow-hidden">
                <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
                  <table className="w-full">
                    <thead className="bg-muted sticky top-0 z-10">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold">Judul</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold">Jenis</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold">File</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold hidden md:table-cell">Created At</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {dokumenList.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-6 py-8 text-center text-foreground/60">
                            Belum ada dokumen. Tambah dokumen baru sekarang!
                          </td>
                        </tr>
                      ) : (
                        dokumenList.map((dokumen) => (
                          <tr key={dokumen.id} className="hover:bg-muted/50">
                            <td className="px-6 py-4">
                              <div className="font-medium line-clamp-2 max-w-xs">{dokumen.judul}</div>
                            </td>
                            <td className="px-6 py-4">
                              <Badge
                                variant="secondary"
                                className={`${dokumen.jenis === 'juklak' ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200' : 'bg-blue-100 text-blue-800 hover:bg-blue-200'}`}
                              >
                                {dokumen.jenis === 'juklak' ? 'Juklak' : 'Juknis'}
                              </Badge>
                            </td>
                            <td className="px-6 py-4">
                              <Button
                                variant="outline"
                                size="sm"
                                asChild
                                className="gap-2"
                              >
                                <a
                                  href={dokumen.file}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  <FileDown size={16} />
                                  <span>Buka</span>
                                </a>
                              </Button>
                            </td>
                            <td className="px-6 py-4 text-sm text-foreground/60 hidden md:table-cell">
                              {new Date(dokumen.createdAt).toLocaleDateString('id-ID')}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleEditDocument(dokumen)}
                                  className="hover:bg-blue-900/10 text-blue-900"
                                  title="Edit"
                                >
                                  <Edit2 size={18} />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleDeleteDokumen(dokumen.id)}
                                  className="hover:bg-red-500/10 text-red-500"
                                  title="Hapus"
                                >
                                  <Trash2 size={18} />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Document Upload/Edit Modal */}
              <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>
                      {editingDocument ? 'Edit Dokumen' : 'Tambah Dokumen Baru'}
                    </DialogTitle>
                    <DialogDescription>
                      {editingDocument
                        ? 'Edit informasi dokumen yang sudah ada'
                        : 'Unggah dokumen baru ke sistem'
                      }
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="judul">Judul Dokumen *</Label>
                      <Input
                        id="judul"
                        value={formJudul}
                        onChange={(e) => setFormJudul(e.target.value)}
                        placeholder="Masukkan judul dokumen"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="jenis">Jenis Dokumen *</Label>
                      <Select value={formJenis} onValueChange={(value: 'juklak' | 'juknis') => setFormJenis(value)}>
                        <SelectTrigger id="jenis">
                          <SelectValue placeholder="Pilih jenis dokumen" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="juklak">Juklak</SelectItem>
                          <SelectItem value="juknis">Juknis</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="file">File PDF {!editingDocument && '*'}</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          id="file"
                          type="file"
                          accept=".pdf"
                          onChange={(e) => {
                            const file = e.target.files?.[0] || null
                            setFormFile(file)
                          }}
                          className="flex-1"
                        />
                        <Upload className="text-foreground/60" size={20} />
                      </div>
                      <p className="text-xs text-foreground/60">
                        Maksimal ukuran file: 5MB. Hanya format PDF.
                      </p>
                      {formFile && (
                        <div className="flex items-center gap-2 text-sm text-foreground/80">
                          <FileText size={16} />
                          <span>{formFile.name}</span>
                          <span className="text-xs text-foreground/60">
                            ({(formFile.size / (1024 * 1024)).toFixed(2)} MB)
                          </span>
                        </div>
                      )}
                      {editingDocument && !formFile && (
                        <p className="text-xs text-foreground/60">
                          Biarkan kosong jika tidak ingin mengganti file
                        </p>
                      )}
                    </div>

                    {formFile && formFile.size > 5 * 1024 * 1024 && (
                      <div className="flex items-center gap-2 text-red-500 text-sm">
                        <AlertCircle size={16} />
                        <span>Ukuran file melebihi 5MB</span>
                      </div>
                    )}

                    {formFile && formFile.type !== 'application/pdf' && (
                      <div className="flex items-center gap-2 text-red-500 text-sm">
                        <AlertCircle size={16} />
                        <span>File harus berformat PDF</span>
                      </div>
                    )}
                  </div>
                  <DialogFooter>
                    <Button
                      variant="outline"
                      onClick={() => setIsModalOpen(false)}
                      disabled={isUploading}
                    >
                      Batal
                    </Button>
                    <Button
                      onClick={handleSubmitDokumen}
                      disabled={isUploading ||
                        !formJudul ||
                        !formJenis ||
                        (!editingDocument && !formFile) ||
                        (formFile && formFile.type !== 'application/pdf') ||
                        (formFile && formFile.size > 5 * 1024 * 1024)
                      }
                      className="bg-blue-900 hover:bg-blue-800"
                    >
                      {isUploading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          {editingDocument ? 'Menyimpan...' : 'Mengunggah...'}
                        </>
                      ) : (
                        <>
                          {editingDocument ? 'Simpan Perubahan' : 'Unggah Dokumen'}
                        </>
                      )}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          )}
        </main>
      </div>

      {/* Mobile menu overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
    </div>
  )
}
