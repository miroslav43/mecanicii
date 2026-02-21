'use client'

import { useState, useEffect } from 'react'
import {
  Search,
  Eye,
  Copy,
  Check,
  Loader2,
  ExternalLink,
  MessageSquare,
  Phone as PhoneIcon,
  Video,
  Car
} from 'lucide-react'
import { videosApi } from '@/lib/api'
import { formatDate } from '@/lib/utils'

interface VideoReport {
  id: number
  uuid: string
  registration_number: string
  description: string | null
  video_url: string
  mechanic_id: number
  client_id: number
  created_at: string
  sms_sent_at: string | null
  whatsapp_sent_at: string | null
  active: boolean
  mechanic?: {
    id: number
    name: string
    phone: string
    email: string
  }
  client?: {
    id: number
    name: string
    phone: string
    registration_number: string
    email: string | null
  }
}

interface PaginatedResponse {
  items: VideoReport[]
  total: number
  page: number
  page_size: number
  pages: number
}

export default function VideosPage() {
  const [videos, setVideos] = useState<VideoReport[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [copiedId, setCopiedId] = useState<number | null>(null)

  useEffect(() => {
    loadVideos()
  }, [page, search])

  const loadVideos = async () => {
    setIsLoading(true)
    try {
      const response: PaginatedResponse = await videosApi.list(page, 20, search || undefined)
      setVideos(response.items)
      setTotal(response.total)
      setPages(response.pages)
    } catch (error) {
      console.error('Failed to load videos:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    loadVideos()
  }

  const copyVideoLink = async (video: VideoReport) => {
    const link = `${window.location.origin}/video/${video.uuid}`
    await navigator.clipboard.writeText(link)
    setCopiedId(video.id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const toggleVideoActive = async (video: VideoReport) => {
    try {
      await videosApi.update(video.id, { active: !video.active })
      loadVideos()
    } catch (error) {
      console.error('Failed to update video:', error)
    }
  }

  const getStatusInfo = (video: VideoReport) => {
    if (!video.active) {
      return { label: 'Dezactivat', color: 'bg-red-100 text-red-700 border-red-200' }
    }
    if (video.sms_sent_at || video.whatsapp_sent_at) {
      return { label: 'Trimis', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' }
    }
    return { label: 'În așteptare', color: 'bg-amber-100 text-amber-700 border-amber-200' }
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Video className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-dark">Video-uri</h1>
            <p className="text-light-500">{total} rapoarte video în total</p>
          </div>
        </div>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-light-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Caută după număr de înmatriculare..."
            className="w-full pl-12 pr-4 py-3 border border-light-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300 shadow-sm"
          />
        </div>
      </form>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-light-300 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gradient-to-r from-light-100 to-light-200">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-dark">Nr. Înmatriculare</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-dark">Client</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-dark">Mecanic</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-dark">Notificări</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-dark">Status</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-dark">Data</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-dark">Acțiuni</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-200">
            {isLoading ? (
              <tr>
                <td colSpan={7} className="px-6 py-16 text-center">
                  <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto mb-3" />
                  <p className="text-light-500">Se încarcă...</p>
                </td>
              </tr>
            ) : videos.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-16 text-center">
                  <div className="w-16 h-16 rounded-full bg-light-200 flex items-center justify-center mx-auto mb-4">
                    <Video className="w-8 h-8 text-light-400" />
                  </div>
                  <p className="text-light-500 font-medium">Nu există video-uri</p>
                  <p className="text-light-400 text-sm mt-1">Video-urile încărcate vor apărea aici</p>
                </td>
              </tr>
            ) : (
              videos.map((video) => {
                const status = getStatusInfo(video)
                return (
                  <tr key={video.id} className="hover:bg-primary/5 transition-colors duration-200">
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-amber-100 to-amber-50 text-amber-800 font-mono font-bold rounded-lg border border-amber-200">
                        <Car className="w-4 h-4" />
                        {video.registration_number}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-dark-400 to-dark-600 flex items-center justify-center text-white font-bold text-xs">
                          {video.client?.name?.charAt(0).toUpperCase() || 'C'}
                        </div>
                        <div>
                          <p className="font-semibold text-dark">
                            {video.client?.name || 'Client'}
                          </p>
                          <p className="text-sm text-light-500 font-mono">
                            {video.client?.phone}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-primary-600 flex items-center justify-center text-white font-bold text-xs">
                          {video.mechanic?.name?.charAt(0).toUpperCase() || 'M'}
                        </div>
                        <p className="text-dark">{video.mechanic?.name}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {video.sms_sent_at && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-medium border border-blue-100">
                            <MessageSquare className="w-3.5 h-3.5" />
                            SMS
                          </span>
                        )}
                        {video.whatsapp_sent_at && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-green-50 text-green-700 rounded-lg text-xs font-medium border border-green-100">
                            <PhoneIcon className="w-3.5 h-3.5" />
                            WhatsApp
                          </span>
                        )}
                        {!video.sms_sent_at && !video.whatsapp_sent_at && (
                          <span className="text-light-400 text-sm">-</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => toggleVideoActive(video)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold cursor-pointer hover:opacity-80 transition-opacity border ${status.color}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          !video.active ? 'bg-red-500' :
                          (video.sms_sent_at || video.whatsapp_sent_at) ? 'bg-emerald-500' : 'bg-amber-500'
                        }`} />
                        {status.label}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-light-500 text-sm">
                      {formatDate(video.created_at)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => copyVideoLink(video)}
                          className={`p-2.5 rounded-xl transition-all duration-300 ${
                            copiedId === video.id
                              ? 'bg-emerald-100 text-emerald-600'
                              : 'text-light-500 hover:text-primary hover:bg-primary/10'
                          }`}
                          title="Copiază link"
                        >
                          {copiedId === video.id ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                        <a
                          href={`/video/${video.uuid}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2.5 text-light-500 hover:text-primary hover:bg-primary/10 rounded-xl transition-all duration-300"
                          title="Deschide video"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>

        {/* Pagination */}
        {pages > 1 && (
          <div className="px-6 py-4 border-t border-light-200 flex items-center justify-between bg-light-50">
            <p className="text-sm text-light-500">
              Pagina <span className="font-semibold text-dark">{page}</span> din <span className="font-semibold text-dark">{pages}</span>
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 text-sm font-medium border border-light-300 rounded-lg hover:bg-light-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Anterior
              </button>
              <button
                onClick={() => setPage(p => Math.min(pages, p + 1))}
                disabled={page === pages}
                className="px-4 py-2 text-sm font-medium border border-light-300 rounded-lg hover:bg-light-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Următor
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
