import React, { useEffect, useState } from 'react'
import { fetchGa4Report, TrendPoint, ChannelPoint } from '../../services/ga4'
import { Database } from 'lucide-react'

export default function DataConnector({
  onTrend,
  onChannels,
}: {
  onTrend: (trend: TrendPoint[]) => void
  onChannels: (channels: ChannelPoint[]) => void
}) {
  const [propertyId, setPropertyId] = useState('')
  const [startDate, setStartDate] = useState('2025-08-01')
  const [endDate, setEndDate] = useState('2025-08-31')
  const [proxyUrl, setProxyUrl] = useState<string>('')
  const [eventName, setEventName] = useState<string>('reserve_submit')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const p = localStorage.getItem('ga4_property') || ''
    const px = localStorage.getItem('ga4_proxy') || ''
    if (p) setPropertyId(p)
    if (px) setProxyUrl(px)
  }, [])

  const connect = async () => {
    setError(null)
    setLoading(true)
    try {
      const { trend, channels } = await fetchGa4Report({ propertyId, startDate, endDate, proxyUrl: proxyUrl || undefined, eventName })
      onTrend(trend)
      onChannels(channels)
      localStorage.setItem('ga4_property', propertyId)
      if (proxyUrl) localStorage.setItem('ga4_proxy', proxyUrl)
    } catch (e: any) {
      setError(e?.message || 'Error al conectar con GA4')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mt-3 rounded-xl p-3 border" style={{ background: '#232726', borderColor: '#2B302F' }}>
      <div className="flex items-center gap-2 text-sm" style={{ color: '#F3EFE7' }}>
        <Database size={16} />
        <strong>Fuentes de datos</strong>
        <span className="text-xs ml-1 opacity-70">(opcional) Conecta GA4</span>
      </div>
      <div className="mt-2 grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs" style={{ color: '#A3A9A6' }}>
        <input className="px-2 py-1 rounded border bg-transparent" placeholder="Property ID (GA4)" value={propertyId} onChange={(e) => setPropertyId(e.target.value)} style={{ borderColor: '#2B302F', color: '#F3EFE7' }} />
        <input className="px-2 py-1 rounded border bg-transparent" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={{ borderColor: '#2B302F', color: '#F3EFE7' }} />
        <input className="px-2 py-1 rounded border bg-transparent" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={{ borderColor: '#2B302F', color: '#F3EFE7' }} />
        <input className="px-2 py-1 rounded border bg-transparent" placeholder="Evento reserva (GA4)" value={eventName} onChange={(e) => setEventName(e.target.value)} style={{ borderColor: '#2B302F', color: '#F3EFE7' }} />
        <input className="px-2 py-1 rounded border bg-transparent" placeholder="Proxy URL (si no usas VITE_GA4_PROXY_URL)" value={proxyUrl} onChange={(e) => setProxyUrl(e.target.value)} style={{ borderColor: '#2B302F', color: '#F3EFE7' }} />
      </div>
      <div className="mt-2 flex items-center gap-2">
        <button disabled={loading} onClick={connect} className="px-3 py-1 rounded-full font-medium border" style={{ borderColor: '#2B302F', color: '#F3EFE7' }}>
          {loading ? 'Conectando…' : 'Traer GA4'}
        </button>
        {error && <span className="text-xs" style={{ color: '#FF6B6B' }}>{error}</span>}
      </div>
    </div>
  )
}

