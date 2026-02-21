'use client'

import { useState, useEffect } from 'react'
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  Loader2,
  UserCircle,
  Sparkles,
  Car
} from 'lucide-react'
import { clientsApi } from '@/lib/api'
import { formatDate, formatPhone } from '@/lib/utils'

interface Client {
  id: number
  name: string
  phone: string
  registration_number: string
  email: string | null
  created_at: string
}

interface PaginatedResponse {
  items: Client[]
  total: number
  page: number
  page_size: number
  pages: number
}

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)

  // Modal state
  const [showModal, setShowModal] = useState(false)
  const [editingClient, setEditingClient] = useState<Client | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    registration_number: '',
    email: '',
  })
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    loadClients()
  }, [page, search])

  const loadClients = async () => {
    setIsLoading(true)
    try {
      const response: PaginatedResponse = await clientsApi.list(page, 20, search || undefined)
      setClients(response.items)
      setTotal(response.total)
      setPages(response.pages)
    } catch (error) {
      console.error('Failed to load clients:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    loadClients()
  }

  const openCreateModal = () => {
    setEditingClient(null)
    setFormData({ name: '', phone: '', registration_number: '', email: '' })
    setError('')
    setShowModal(true)
  }

  const openEditModal = (client: Client) => {
    setEditingClient(client)
    setFormData({
      name: client.name,
      phone: client.phone,
      registration_number: client.registration_number,
      email: client.email || '',
    })
    setError('')
    setShowModal(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsSaving(true)

    try {
      if (editingClient) {
        await clientsApi.update(editingClient.id, {
          name: formData.name,
          phone: formData.phone,
          email: formData.email || undefined,
        })
      } else {
        await clientsApi.create({
          name: formData.name,
          phone: formData.phone,
          registration_number: formData.registration_number,
          email: formData.email || undefined,
        })
      }
      setShowModal(false)
      loadClients()
    } catch (err: any) {
      setError(err.response?.data?.detail || 'A apărut o eroare')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (client: Client) => {
    if (!confirm(`Sigur doriți să ștergeți clientul "${client.name}"?`)) {
      return
    }

    try {
      await clientsApi.delete(client.id)
      loadClients()
    } catch (error) {
      console.error('Failed to delete client:', error)
    }
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-dark-400 to-dark-600 flex items-center justify-center shadow-lg shadow-dark/20">
            <UserCircle className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-dark">Clienți</h1>
            <p className="text-light-500">{total} clienți în total</p>
          </div>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-primary to-primary-600 text-white font-semibold rounded-xl hover:from-primary-500 hover:to-primary-700 transition-all duration-300 shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:scale-105 transform"
        >
          <Plus className="w-5 h-5" />
          Adaugă Client
        </button>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-light-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Caută după nume, email sau telefon..."
            className="w-full pl-12 pr-4 py-3 border border-light-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300 shadow-sm"
          />
        </div>
      </form>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-light-300 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gradient-to-r from-light-100 to-light-200">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-dark">Nume</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-dark">Nr. Înmatriculare</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-dark">Telefon</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-dark">Email</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-dark">Data Înregistrării</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-dark">Acțiuni</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-200">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="px-6 py-16 text-center">
                  <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto mb-3" />
                  <p className="text-light-500">Se încarcă...</p>
                </td>
              </tr>
            ) : clients.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-16 text-center">
                  <div className="w-16 h-16 rounded-full bg-light-200 flex items-center justify-center mx-auto mb-4">
                    <UserCircle className="w-8 h-8 text-light-400" />
                  </div>
                  <p className="text-light-500 font-medium">Nu există clienți</p>
                  <p className="text-light-400 text-sm mt-1">Adaugă primul client pentru a începe</p>
                </td>
              </tr>
            ) : (
              clients.map((client) => (
                <tr key={client.id} className="hover:bg-primary/5 transition-colors duration-200">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-dark-400 to-dark-600 flex items-center justify-center text-white font-bold text-sm">
                        {client.name.charAt(0).toUpperCase()}
                      </div>
                      <p className="font-semibold text-dark">{client.name}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-amber-100 to-amber-50 text-amber-800 text-sm font-mono font-bold rounded-lg border border-amber-200">
                      <Car className="w-3.5 h-3.5" />
                      {client.registration_number}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-dark font-mono">{formatPhone(client.phone)}</td>
                  <td className="px-6 py-4 text-dark">{client.email || <span className="text-light-400">-</span>}</td>
                  <td className="px-6 py-4 text-light-500">{formatDate(client.created_at)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => openEditModal(client)}
                        className="p-2.5 text-light-500 hover:text-primary hover:bg-primary/10 rounded-xl transition-all duration-300"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(client)}
                        className="p-2.5 text-light-500 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all duration-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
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

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-dark-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl animate-slide-up">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-light-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary-600 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-xl font-bold text-dark">
                  {editingClient ? 'Editează Client' : 'Adaugă Client'}
                </h2>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 text-light-500 hover:text-dark hover:bg-light-100 rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSave} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-dark mb-2">
                  Nume Client
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 border border-light-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  placeholder="ex: Ion Popescu"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-dark mb-2">
                  Număr Înmatriculare
                </label>
                <input
                  type="text"
                  value={formData.registration_number}
                  onChange={(e) => setFormData({ ...formData, registration_number: e.target.value.toUpperCase() })}
                  className="w-full px-4 py-3 border border-light-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all font-mono"
                  placeholder="ex: TM33MRO"
                  required
                  disabled={!!editingClient}
                />
                {editingClient && (
                  <p className="text-xs text-light-500 mt-2">
                    Numărul de înmatriculare nu poate fi modificat
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-dark mb-2">
                  Telefon
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-3 border border-light-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  placeholder="ex: 0722123456"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-dark mb-2">
                  Email (opțional)
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 border border-light-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  placeholder="ex: client@email.com"
                />
              </div>

              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-red-500" />
                  {error}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-3 border border-light-300 text-dark font-medium rounded-xl hover:bg-light-100 transition-colors"
                >
                  Anulează
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-primary to-primary-600 text-white font-semibold rounded-xl hover:from-primary-500 hover:to-primary-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : editingClient ? (
                    'Salvează'
                  ) : (
                    'Adaugă'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
