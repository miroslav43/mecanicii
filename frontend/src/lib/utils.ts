import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Merge Tailwind classes with clsx
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format date to Romanian locale
 */
export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('ro-RO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/**
 * Format phone number for display
 */
export function formatPhone(phone: string): string {
  // Remove all non-digits
  const digits = phone.replace(/\D/g, '')
  
  // Format Romanian numbers
  if (digits.startsWith('40')) {
    const local = digits.slice(2)
    return `+40 ${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`
  }
  
  return phone
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, length: number): string {
  if (text.length <= length) return text
  return text.slice(0, length) + '...'
}

/**
 * Get file size in human-readable format
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

/**
 * Validate Romanian phone number
 */
export function isValidRomanianPhone(phone: string): boolean {
  const cleaned = phone.replace(/\D/g, '')
  // Romanian phone numbers: 07xxxxxxxx or +407xxxxxxxx or 407xxxxxxxx
  return /^(0|40|\+40)?7\d{8}$/.test(cleaned)
}

/**
 * Validate registration number format
 */
export function isValidRegistration(registration: string): boolean {
  // Romanian format: XX00XXX or X00XXX
  const cleaned = registration.toUpperCase().replace(/\s/g, '')
  return /^[A-Z]{1,2}\d{2,3}[A-Z]{3}$/.test(cleaned)
}
