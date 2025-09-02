// Environment configuration
interface ImportMeta {
  readonly env: Record<string, string | undefined>
}

export const GA4_PROXY_URL: string | null = 
  (import.meta as ImportMeta).env?.VITE_GA4_PROXY_URL ?? null

export const MAILCHIMP_PROXY_URL: string | null = 
  (import.meta as ImportMeta).env?.VITE_MAILCHIMP_PROXY_URL ?? null

export const APP_CONFIG = {
  name: 'CRM Lite',
  version: '1.0.0',
  description: 'Dashboard analítico para restaurantes - Metodología PAS-E',
  logo: {
    complete: '/img/logo_completo.png',
    iso: '/img/iso.png',
    favicon: '/img/favicon.png'
  }
} as const

