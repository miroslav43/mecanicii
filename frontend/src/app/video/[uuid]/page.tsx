'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { 
  Car, 
  Phone, 
  User, 
  Send, 
  Check, 
  Loader2,
  AlertCircle,
  X
} from 'lucide-react'
import { videoApi } from '@/lib/api'
import { formatDate, formatPhone } from '@/lib/utils'

interface VideoReport {
  uuid: string
  registration_number: string
  description: string | null
  video_url: string
  created_at: string
  mechanic_name: string
  mechanic_phone: string
  client_name: string
}

export default function VideoPage() {
  const params = useParams()
  const uuid = params.uuid as string
  
  const [video, setVideo] = useState<VideoReport | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  
  // Contact form state
  const [contactName, setContactName] = useState('')
  const [contactMessage, setContactMessage] = useState('')
  const [wantsCallback, setWantsCallback] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [messageSent, setMessageSent] = useState(false)
  const [contactError, setContactError] = useState('')
  
  // Cookie consent
  const [showCookieBanner, setShowCookieBanner] = useState(true)

  useEffect(() => {
    loadVideo()
    checkCookieConsent()
  }, [uuid])

  const loadVideo = async () => {
    try {
      const data = await videoApi.get(uuid)
      setVideo(data)
    } catch (err: any) {
      if (err.response?.status === 410) {
        setError('Acest link video a fost dezactivat.')
      } else if (err.response?.status === 404) {
        setError('Video-ul nu a fost găsit.')
      } else {
        setError('A apărut o eroare la încărcarea video-ului.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const checkCookieConsent = () => {
    const consent = localStorage.getItem('cookie_consent')
    if (consent === 'accepted') {
      setShowCookieBanner(false)
    }
  }

  const acceptCookies = () => {
    localStorage.setItem('cookie_consent', 'accepted')
    setShowCookieBanner(false)
  }

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setContactError('')
    setIsSending(true)

    try {
      await videoApi.submitContact(uuid, {
        name: contactName,
        message: contactMessage,
        wants_callback: wantsCallback,
      })
      setMessageSent(true)
    } catch (err: any) {
      setContactError(
        err.response?.data?.detail || 
        'A apărut o eroare. Încercați din nou.'
      )
    } finally {
      setIsSending(false)
    }
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-light flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-light flex items-center justify-center p-4">
        <div className="card p-8 max-w-md text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-dark mb-2">Video Indisponibil</h1>
          <p className="text-light-500 mb-6">{error}</p>
          <Link href="/" className="btn-primary">
            Pagina Principală
          </Link>
        </div>
      </div>
    )
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

  return (
    <div className="min-h-screen bg-light">
      {/* Header */}
      <header className="bg-dark">
        <div className="container mx-auto px-4 py-4">
          <Link href="/" className="flex items-center gap-2">
            <Car className="w-8 h-8 text-primary" />
            <span className="text-xl font-bold text-white">Mecanicii</span>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Title */}
        <div className="text-center mb-8">
          <p className="text-light-500 mb-1">Bună ziua, {video?.client_name}</p>
          <h1 className="text-3xl md:text-4xl font-bold text-dark mb-2">
            Control Stare Vehicul
          </h1>
          <p className="text-lg text-light-500">
            Număr înmatriculare: 
            <span className="font-mono font-bold text-primary ml-2 text-xl">
              {video?.registration_number}
            </span>
          </p>
        </div>

        {/* Video Player */}
        <div className="card overflow-hidden mb-8">
          <div className="aspect-video bg-dark-800">
            <video
              src={`${apiUrl}${video?.video_url}`}
              controls
              className="w-full h-full"
              poster=""
            >
              Browserul dumneavoastră nu suportă redarea video.
            </video>
          </div>
        </div>

        {/* Info Text */}
        <div className="card p-6 mb-8">
          <p className="text-dark leading-relaxed">
            Acesta este materialul video cu verificarea vehiculului cu numărul{' '}
            <span className="font-mono font-bold text-primary">
              {video?.registration_number}
            </span>
            . Video-ul a fost înregistrat pe {formatDate(video?.created_at || '')}.
          </p>
          
          {video?.description && (
            <div className="mt-4 pt-4 border-t border-light-300">
              <h3 className="text-sm font-semibold text-light-500 mb-2">
                Observații mecanic:
              </h3>
              <p className="text-dark whitespace-pre-wrap">
                {video.description}
              </p>
            </div>
          )}
        </div>

        {/* Mechanic Info */}
        <div className="card p-6 mb-8">
          <h2 className="text-lg font-semibold text-dark mb-4">
            Informatii Mecanic
          </h2>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="font-medium text-dark">{video?.mechanic_name}</p>
                <p className="text-sm text-light-500">Mecanic</p>
              </div>
            </div>
            <a
              href={`tel:${video?.mechanic_phone}`}
              className="btn-outline inline-flex items-center gap-2"
            >
              <Phone className="w-4 h-4" />
              {formatPhone(video?.mechanic_phone || '')}
            </a>
          </div>
        </div>

        {/* Contact Form */}
        <div className="card p-6 mb-8">
          <h2 className="text-lg font-semibold text-dark mb-4">
            Trimite Mesaj Service-ului
          </h2>

          {messageSent ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-green-600" />
              </div>
              <p className="text-dark font-medium mb-2">Mesaj trimis cu succes!</p>
              <p className="text-light-500 text-sm">
                Vă vom contacta în cel mai scurt timp posibil.
              </p>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-dark mb-2">
                  Numele dumneavoastră
                </label>
                <input
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="input"
                  placeholder="Ion Popescu"
                  required
                  disabled={isSending}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-dark mb-2">
                  Mesajul dumneavoastră
                </label>
                <textarea
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  className="input min-h-[120px] resize-y"
                  placeholder="Scrieți mesajul aici..."
                  required
                  disabled={isSending}
                />
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="callback"
                  checked={wantsCallback}
                  onChange={(e) => setWantsCallback(e.target.checked)}
                  className="w-5 h-5 rounded border-light-300 text-primary focus:ring-primary"
                  disabled={isSending}
                />
                <label htmlFor="callback" className="text-dark">
                  Doresc să fiu sunat
                </label>
              </div>

              {contactError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                  {contactError}
                </div>
              )}

              <button
                type="submit"
                className="btn-primary"
                disabled={isSending}
              >
                {isSending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Trimite Mesajul
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-dark py-6 mt-12">
        <div className="container mx-auto px-4 text-center text-light-500 text-sm">
          © {new Date().getFullYear()} Mecanicii. Toate drepturile rezervate.
        </div>
      </footer>

      {/* Cookie Banner */}
      {showCookieBanner && (
        <div className="fixed bottom-0 inset-x-0 bg-dark p-4 shadow-lg border-t border-dark-400">
          <div className="container mx-auto max-w-4xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-light-400 text-sm text-center sm:text-left">
              Acest site folosește cookie-uri pentru a vă oferi cea mai bună experiență. 
              Continuând, sunteți de acord cu{' '}
              <a href="#" className="text-primary hover:underline">
                politica de confidențialitate
              </a>.
            </p>
            <div className="flex gap-3">
              <button
                onClick={acceptCookies}
                className="btn-primary py-2 px-4 text-sm"
              >
                Accept
              </button>
              <button
                onClick={() => setShowCookieBanner(false)}
                className="p-2 text-light-500 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
