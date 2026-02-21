'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  Users,
  UserCircle,
  Video,
  ArrowRight,
  Loader2,
  Coins,
  Plus,
  TrendingUp,
  Sparkles,
  Zap
} from 'lucide-react'
import { mechanicsApi, clientsApi, videosApi, accountApi } from '@/lib/api'

interface Stats {
  mechanics: number
  clients: number
  videos: number
  tokens: number
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isAddingTokens, setIsAddingTokens] = useState(false)
  const [tokensToAdd, setTokensToAdd] = useState(100)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      const [mechanicsRes, clientsRes, videosRes, accountRes] = await Promise.all([
        mechanicsApi.list(1, 1),
        clientsApi.list(1, 1),
        videosApi.list(1, 1),
        accountApi.get(),
      ])

      setStats({
        mechanics: mechanicsRes.total,
        clients: clientsRes.total,
        videos: videosRes.total,
        tokens: accountRes.tokens,
      })
    } catch (error) {
      console.error('Failed to load stats:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddTokens = async () => {
    setIsAddingTokens(true)
    try {
      const result = await accountApi.addTokens(tokensToAdd)
      setStats(prev => prev ? { ...prev, tokens: result.tokens } : null)
      setTokensToAdd(100)
    } catch (error) {
      console.error('Failed to add tokens:', error)
    } finally {
      setIsAddingTokens(false)
    }
  }

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto mb-4" />
          <p className="text-light-500">Se încarcă datele...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary-600 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-dark">Dashboard</h1>
            <p className="text-light-500">Bun venit în panoul de administrare</p>
          </div>
        </div>
      </div>

      {/* Premium Tokens Card */}
      <div className="relative overflow-hidden rounded-2xl p-6 mb-8 bg-gradient-to-r from-amber-500 via-amber-500 to-orange-500 text-white shadow-xl shadow-amber-500/20">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2" />
        </div>

        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30">
              <Coins className="w-8 h-8" />
            </div>
            <div>
              <p className="text-amber-100 text-sm font-medium mb-1">Tokeni Disponibili</p>
              <p className="text-5xl font-bold tracking-tight">{stats?.tokens ?? 0}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="number"
              value={tokensToAdd}
              onChange={(e) => setTokensToAdd(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-24 px-4 py-3 rounded-xl bg-white/20 backdrop-blur-sm text-white placeholder-amber-200 text-center font-bold border border-white/30 focus:outline-none focus:ring-2 focus:ring-white/50"
              min="1"
              max="10000"
            />
            <button
              onClick={handleAddTokens}
              disabled={isAddingTokens}
              className="flex items-center gap-2 px-5 py-3 bg-white text-amber-600 rounded-xl font-bold hover:bg-amber-50 transition-all duration-300 disabled:opacity-50 shadow-lg hover:shadow-xl hover:scale-105 transform"
            >
              {isAddingTokens ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Plus className="w-5 h-5" />
              )}
              Adaugă
            </button>
          </div>
        </div>
        <p className="relative text-amber-100 text-sm mt-4 flex items-center gap-2">
          <Zap className="w-4 h-4" />
          Se scade câte 1 token pentru fiecare video trimis către client
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <StatsCard
          icon={<Users className="w-6 h-6" />}
          label="Mecanici"
          value={stats?.mechanics || 0}
          href="/admin/mechanics"
          gradient="from-primary to-primary-600"
          shadowColor="shadow-primary/20"
        />
        <StatsCard
          icon={<UserCircle className="w-6 h-6" />}
          label="Clienți"
          value={stats?.clients || 0}
          href="/admin/clients"
          gradient="from-dark-400 to-dark-600"
          shadowColor="shadow-dark/20"
        />
        <StatsCard
          icon={<Video className="w-6 h-6" />}
          label="Video-uri Trimise"
          value={stats?.videos || 0}
          href="/admin/videos"
          gradient="from-emerald-500 to-emerald-600"
          shadowColor="shadow-emerald-500/20"
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl shadow-sm border border-light-300 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
            <Zap className="w-5 h-5 text-primary" />
          </div>
          <h2 className="text-xl font-bold text-dark">Acțiuni Rapide</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <Link
            href="/admin/mechanics"
            className="flex items-center justify-between p-5 rounded-xl bg-gradient-to-r from-light-100 to-light-200 hover:from-primary/5 hover:to-primary/10 border border-light-300 hover:border-primary/30 transition-all duration-300 group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary-600 text-white flex items-center justify-center shadow-lg shadow-primary/30 group-hover:shadow-primary/50 transition-shadow">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <p className="font-semibold text-dark text-lg">Adaugă Mecanic</p>
                <p className="text-sm text-light-500">Creează un cont nou de mecanic</p>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all duration-300">
              <ArrowRight className="w-5 h-5 text-light-400 group-hover:text-white transition-colors" />
            </div>
          </Link>

          <Link
            href="/admin/videos"
            className="flex items-center justify-between p-5 rounded-xl bg-gradient-to-r from-light-100 to-light-200 hover:from-primary/5 hover:to-primary/10 border border-light-300 hover:border-primary/30 transition-all duration-300 group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30 group-hover:shadow-emerald-500/50 transition-shadow">
                <Video className="w-6 h-6" />
              </div>
              <div>
                <p className="font-semibold text-dark text-lg">Vezi Video-uri</p>
                <p className="text-sm text-light-500">Gestionează rapoartele video</p>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all duration-300">
              <ArrowRight className="w-5 h-5 text-light-400 group-hover:text-white transition-colors" />
            </div>
          </Link>
        </div>
      </div>
    </div>
  )
}

function StatsCard({
  icon,
  label,
  value,
  href,
  gradient,
  shadowColor,
}: {
  icon: React.ReactNode
  label: string
  value: number
  href: string
  gradient: string
  shadowColor: string
}) {
  return (
    <Link
      href={href}
      className={`bg-white rounded-2xl p-6 shadow-sm border border-light-300 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group`}
    >
      <div className="flex items-center justify-between mb-6">
        <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white shadow-lg ${shadowColor} group-hover:scale-110 transition-transform duration-300`}>
          {icon}
        </div>
        <div className="w-10 h-10 rounded-full bg-light-100 flex items-center justify-center group-hover:bg-primary transition-colors duration-300">
          <ArrowRight className="w-5 h-5 text-light-400 group-hover:text-white transition-colors" />
        </div>
      </div>
      <p className="text-4xl font-bold text-dark mb-1">{value}</p>
      <div className="flex items-center gap-2">
        <p className="text-light-500">{label}</p>
        <TrendingUp className="w-4 h-4 text-emerald-500" />
      </div>
    </Link>
  )
}
