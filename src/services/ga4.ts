import { GA4_PROXY_URL } from '../config'

export type TrendPoint = { date: string; sessions: number; reserve_submit: number; conv: number }
export type ChannelPoint = { channel: string; sessions: number; reserves: number; convC: number }

export async function fetchGa4Report(params: {
  propertyId: string
  startDate: string
  endDate: string
  proxyUrl?: string
  eventName?: string
}): Promise<{ trend: TrendPoint[]; channels: ChannelPoint[] }> {
  const url = (params.proxyUrl || GA4_PROXY_URL)
  if (!url) throw new Error('No está configurada la URL del proxy GA4 (VITE_GA4_PROXY_URL)')

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ propertyId: params.propertyId, startDate: params.startDate, endDate: params.endDate, eventName: params.eventName })
  })
  if (!res.ok) throw new Error(`GA4 proxy devolvió ${res.status}`)
  const data = await res.json()
  // Se espera un shape { trend: [{date, sessions, reserve_submit}], channels: [{channel, sessions, reserves}] }
  const trend: TrendPoint[] = (data.trend || []).map((d: any) => ({
    date: String(d.date),
    sessions: Number(d.sessions || 0),
    reserve_submit: Number(d.reserve_submit || 0),
    conv: (Number(d.reserve_submit || 0)) / Math.max(1, Number(d.sessions || 0))
  }))
  const channels: ChannelPoint[] = (data.channels || []).map((c: any) => ({
    channel: String(c.channel),
    sessions: Number(c.sessions || 0),
    reserves: Number(c.reserves || 0),
    convC: (Number(c.reserves || 0)) / Math.max(1, Number(c.sessions || 0))
  }))
  return { trend, channels }
}

