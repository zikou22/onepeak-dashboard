import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatMonth(monthStr: string): string {
  if (!monthStr) return ''
  const [year, month] = monthStr.split('-')
  return new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
  })
}

export const OWNER_LABELS: Record<string, string> = {
  abdel: 'Abdellatif',
  zakaria: 'Zakaria',
  shared: 'Shared',
}

export const CATEGORIES = [
  'SaaS / Tools',
  'Marketing',
  'Design',
  'Development',
  'Office',
  'Legal',
  'Finance',
  'Communication',
  'Storage',
  'Other',
]

