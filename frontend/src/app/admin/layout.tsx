'use client'

import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import {
  Car,
  Users,
  UserCircle,
  Video,
  LogOut,
  LayoutDashboard,
  Loader2,
  Sparkles
} from 'lucide-react'
import { AuthProvider, useAuth } from '@/lib/auth'
import { cn } from '@/lib/utils'

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const { user, isLoading, isAuthenticated, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  // Allow login page without auth
  const isLoginPage = pathname === '/admin/login'

  useEffect(() => {
    if (!isLoading && !isAuthenticated && !isLoginPage) {
      router.push('/admin/login')
    }
  }, [isLoading, isAuthenticated, isLoginPage, router])

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-900">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto mb-4" />
          <p className="text-light-400 text-sm">Se încarcă...</p>
        </div>
      </div>
    )
  }

  // Login page doesn't need the sidebar
  if (isLoginPage) {
    return <>{children}</>
  }

  // Not authenticated, will redirect
  if (!isAuthenticated) {
    return null
  }

  const navItems = [
    { href: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/admin/mechanics', icon: Users, label: 'Mecanici' },
    { href: '/admin/clients', icon: UserCircle, label: 'Clienți' },
    { href: '/admin/videos', icon: Video, label: 'Video-uri' },
  ]

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900">
      {/* Premium Sidebar */}
      <aside className="w-72 bg-dark-800/50 backdrop-blur-xl border-r border-white/5 flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-white/5">
          <Link href="/admin" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary-600 flex items-center justify-center shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transition-shadow">
              <Car className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold text-white">Mecanicii</span>
              <span className="block text-xs text-primary font-mono">ADMIN PANEL</span>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group',
                  isActive
                    ? 'bg-gradient-to-r from-primary/20 to-primary/10 text-white border border-primary/30'
                    : 'text-light-400 hover:text-white hover:bg-white/5'
                )}
              >
                <div className={cn(
                  'w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-300',
                  isActive
                    ? 'bg-primary text-white shadow-lg shadow-primary/30'
                    : 'bg-dark-600 text-light-400 group-hover:bg-dark-500 group-hover:text-white'
                )}>
                  <item.icon className="w-5 h-5" />
                </div>
                <span className="font-medium">{item.label}</span>
                {isActive && (
                  <Sparkles className="w-4 h-4 text-primary ml-auto" />
                )}
              </Link>
            )
          })}
        </nav>

        {/* User & Logout */}
        <div className="p-4 border-t border-white/5">
          <div className="px-4 py-3 rounded-xl bg-dark-700/50 mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <span className="text-white font-bold text-sm">
                  {user?.email?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">Admin</p>
                <p className="text-xs text-light-500 truncate">{user?.email}</p>
              </div>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-3 w-full px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition-all duration-300"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Deconectare</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="min-h-full bg-light-100">
          {children}
        </div>
      </main>
    </div>
  )
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </AuthProvider>
  )
}
