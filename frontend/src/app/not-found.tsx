import Link from 'next/link'
import { Car, Home } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-dark via-dark-700 to-dark-800 flex items-center justify-center p-4">
      <div className="text-center">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <Car className="w-10 h-10 text-primary" />
          <span className="text-3xl font-bold text-white">Mecanicii</span>
        </div>

        {/* 404 */}
        <h1 className="text-8xl font-bold text-primary mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-white mb-4">
          Pagină Negăsită
        </h2>
        <p className="text-light-400 mb-8 max-w-md mx-auto">
          Ne pare rău, pagina pe care o căutați nu există sau a fost mutată.
        </p>

        {/* Back button */}
        <Link href="/" className="btn-primary inline-flex items-center gap-2">
          <Home className="w-5 h-5" />
          Înapoi la Pagina Principală
        </Link>
      </div>
    </div>
  )
}
