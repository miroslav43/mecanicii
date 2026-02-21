'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { 
  Car, 
  Upload, 
  Video, 
  X, 
  Check, 
  Loader2,
  AlertCircle,
  FileText,
  FileVideo
} from 'lucide-react'
import { uploadApi } from '@/lib/api'
import { formatFileSize } from '@/lib/utils'

interface MechanicInfo {
  id: number
  name: string
  active: boolean
}

interface UploadResult {
  message: string
  video_uuid: string
  video_url: string
  sms_sent: boolean
  whatsapp_sent: boolean
}

export default function UploadPage() {
  const params = useParams()
  const mechanicId = parseInt(params.mechanicId as string)
  
  const [mechanic, setMechanic] = useState<MechanicInfo | null>(null)
  const [isLoadingMechanic, setIsLoadingMechanic] = useState(true)
  const [mechanicError, setMechanicError] = useState('')
  
  // Form state
  const [registrationNumber, setRegistrationNumber] = useState('')
  const [description, setDescription] = useState('')
  const [videoFile, setVideoFile] = useState<File | null>(null)
  
  // Upload state
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null)
  const [uploadError, setUploadError] = useState('')
  
  // Drag state
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    loadMechanic()
  }, [mechanicId])

  const loadMechanic = async () => {
    try {
      const data = await uploadApi.getMechanic(mechanicId)
      setMechanic(data)
    } catch (err: any) {
      setMechanicError(
        err.response?.data?.detail || 
        'Mecanicul nu a fost găsit sau nu este activ'
      )
    } finally {
      setIsLoadingMechanic(false)
    }
  }

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true)
    } else if (e.type === 'dragleave') {
      setIsDragging(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const files = e.dataTransfer.files
    if (files && files.length > 0) {
      validateAndSetFile(files[0])
    }
  }, [])

  const validateAndSetFile = (file: File) => {
    // Check file type
    const validTypes = ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/webm']
    if (!validTypes.includes(file.type)) {
      setUploadError('Format invalid. Acceptăm doar MP4, MOV, AVI sau WebM.')
      return
    }

    // Check file size (500MB)
    if (file.size > 500 * 1024 * 1024) {
      setUploadError('Fișierul este prea mare. Maxim 500MB.')
      return
    }

    setVideoFile(file)
    setUploadError('')
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      validateAndSetFile(files[0])
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!videoFile) {
      setUploadError('Selectați un fișier video')
      return
    }

    if (!registrationNumber.trim()) {
      setUploadError('Introduceți numărul de înmatriculare')
      return
    }

    setIsUploading(true)
    setUploadProgress(0)
    setUploadError('')

    try {
      const formData = new FormData()
      formData.append('mechanic_id', String(mechanicId))
      formData.append('registration_number', registrationNumber.toUpperCase())
      formData.append('video', videoFile)
      if (description.trim()) {
        formData.append('description', description.trim())
      }

      const result = await uploadApi.uploadVideo(formData, (progress) => {
        setUploadProgress(progress)
      })

      setUploadResult(result)
    } catch (err: any) {
      setUploadError(
        err.response?.data?.detail || 
        'A apărut o eroare la încărcare. Încercați din nou.'
      )
    } finally {
      setIsUploading(false)
    }
  }

  const resetForm = () => {
    setRegistrationNumber('')
    setDescription('')
    setVideoFile(null)
    setUploadResult(null)
    setUploadError('')
    setUploadProgress(0)
  }

  // Loading state
  if (isLoadingMechanic) {
    return (
      <div className="min-h-screen bg-light flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  // Error state
  if (mechanicError) {
    return (
      <div className="min-h-screen bg-light flex items-center justify-center p-4">
        <div className="card p-8 max-w-md text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-dark mb-2">Link Invalid</h1>
          <p className="text-light-500 mb-6">{mechanicError}</p>
          <Link href="/" className="btn-primary">
            Pagina Principală
          </Link>
        </div>
      </div>
    )
  }

  // Success state
  if (uploadResult) {
    return (
      <div className="min-h-screen bg-light flex items-center justify-center p-4">
        <div className="card p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-dark mb-2">Video Încărcat!</h1>
          <p className="text-light-500 mb-6">
            Video-ul a fost încărcat cu succes și clientul a fost notificat.
          </p>
          
          <div className="space-y-3 mb-6">
            <div className="flex items-center justify-center gap-2">
              {uploadResult.sms_sent ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-100 text-green-700 rounded-full text-sm">
                  <Check className="w-4 h-4" />
                  SMS trimis
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-100 text-red-700 rounded-full text-sm">
                  <X className="w-4 h-4" />
                  SMS netrimis
                </span>
              )}
              
              {uploadResult.whatsapp_sent ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-100 text-green-700 rounded-full text-sm">
                  <Check className="w-4 h-4" />
                  WhatsApp trimis
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-100 text-red-700 rounded-full text-sm">
                  <X className="w-4 h-4" />
                  WhatsApp netrimis
                </span>
              )}
            </div>
          </div>

          <button onClick={resetForm} className="btn-primary w-full">
            Încarcă Alt Video
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-light">
      {/* Header */}
      <header className="bg-dark">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-2">
            <Car className="w-8 h-8 text-primary" />
            <span className="text-xl font-bold text-white">Mecanicii</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Mechanic Info */}
        <div className="card p-4 mb-6">
          <p className="text-sm text-light-500">Mecanic:</p>
          <p className="font-semibold text-dark text-lg">{mechanic?.name}</p>
        </div>

        {/* Upload Form */}
        <div className="card p-6 md:p-8">
          <h1 className="text-2xl font-bold text-dark mb-6">
            Încarcă Video Verificare
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Registration Number */}
            <div>
              <label className="block text-sm font-medium text-dark mb-2">
                Număr Înmatriculare *
              </label>
              <input
                type="text"
                value={registrationNumber}
                onChange={(e) => setRegistrationNumber(e.target.value.toUpperCase())}
                placeholder="TM33MRO"
                className="input font-mono text-xl tracking-wider text-center"
                required
                disabled={isUploading}
              />
              <p className="text-xs text-light-500 mt-1">
                Introduceți numărul exact al mașinii clientului
              </p>
            </div>

            {/* Description (optional) */}
            <div>
              <label className="block text-sm font-medium text-dark mb-2">
                Descrierea Problemei (opțional)
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 w-5 h-5 text-light-400" />
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Descrieți problemele observate la mașină..."
                  className="input pl-11 min-h-[100px] resize-none"
                  disabled={isUploading}
                  rows={4}
                />
              </div>
            </div>

            {/* Video Upload */}
            <div>
              <label className="block text-sm font-medium text-dark mb-2">
                Video *
              </label>
              
              {videoFile ? (
                <div className="border-2 border-primary bg-primary/5 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FileVideo className="w-10 h-10 text-primary" />
                      <div>
                        <p className="font-medium text-dark truncate max-w-xs">
                          {videoFile.name}
                        </p>
                        <p className="text-sm text-light-500">
                          {formatFileSize(videoFile.size)}
                        </p>
                      </div>
                    </div>
                    {!isUploading && (
                      <button
                        type="button"
                        onClick={() => setVideoFile(null)}
                        className="p-2 text-light-500 hover:text-red-500 hover:bg-red-50 rounded-lg"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`
                    border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors
                    ${isDragging 
                      ? 'border-primary bg-primary/5' 
                      : 'border-light-300 hover:border-primary hover:bg-primary/5'
                    }
                  `}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="video/mp4,video/quicktime,video/x-msvideo,video/webm"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <Upload className="w-12 h-12 text-light-400 mx-auto mb-4" />
                  <p className="font-medium text-dark mb-1">
                    Trageți video-ul aici sau click pentru a selecta
                  </p>
                  <p className="text-sm text-light-500">
                    MP4, MOV, AVI sau WebM • Maxim 500MB
                  </p>
                </div>
              )}
            </div>

            {/* Upload Progress */}
            {isUploading && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-dark">Se încarcă...</span>
                  <span className="text-primary font-medium">{uploadProgress}%</span>
                </div>
                <div className="h-2 bg-light-300 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Error Message */}
            {uploadError && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm flex items-start gap-3">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                {uploadError}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="btn-primary w-full py-3 text-lg"
              disabled={isUploading || !videoFile}
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Se încarcă...
                </>
              ) : (
                <>
                  <Video className="w-5 h-5 mr-2" />
                  Trimite Clientului
                </>
              )}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}
