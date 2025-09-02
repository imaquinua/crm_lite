import React, { useEffect, useState } from 'react'
import { fetchGa4Report, TrendPoint, ChannelPoint } from '../../services/ga4'
import { Database, Play, AlertCircle, CheckCircle, RefreshCw } from 'lucide-react'

export default function ImprovedDataConnector({
  onTrend,
  onChannels,
  onSuccess,
  onError,
  isLoading: externalLoading
}: {
  onTrend: (trend: TrendPoint[]) => void
  onChannels: (channels: ChannelPoint[]) => void
  onSuccess?: (trend: TrendPoint[], channels: ChannelPoint[]) => void
  onError?: (error: string) => void
  isLoading?: boolean
}) {
  const [propertyId, setPropertyId] = useState('')
  const [startDate, setStartDate] = useState('2025-08-01')
  const [endDate, setEndDate] = useState('2025-08-31')
  const [proxyUrl, setProxyUrl] = useState<string>('')
  const [eventName, setEventName] = useState<string>('purchase')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastFetch, setLastFetch] = useState<Date | null>(null)
  const [autoRefresh, setAutoRefresh] = useState(false)

  const COLORS = {
    bg: '#1B1E1E',
    card: '#232726',
    border: '#2B302F',
    text: '#F3EFE7',
    text2: '#A3A9A6',
    primary: '#F2B705',
    secondary: '#0C9B99',
    success: '#2ECC71',
    error: '#FF6B6B',
    warning: '#FFCC66'
  }

  useEffect(() => {
    // Load saved config from localStorage
    const savedConfig = localStorage.getItem('ga4_config')
    if (savedConfig) {
      try {
        const config = JSON.parse(savedConfig)
        setPropertyId(config.propertyId || '')
        setStartDate(config.startDate || '2025-08-01')
        setEndDate(config.endDate || '2025-08-31')
        setEventName(config.eventName || 'purchase')
      } catch (e) {
        console.warn('Error parsing saved GA4 config')
      }
    }
    
    const px = localStorage.getItem('ga4_proxy') || ''
    if (px) setProxyUrl(px)
  }, [])

  const connect = async () => {
    if (!propertyId.trim()) {
      setError('Property ID es requerido')
      onError?.('Property ID es requerido')
      return
    }

    setError(null)
    setLoading(true)
    
    try {
      const { trend, channels } = await fetchGa4Report({ 
        propertyId, 
        startDate, 
        endDate, 
        proxyUrl: proxyUrl || undefined, 
        eventName 
      })
      
      onTrend(trend)
      onChannels(channels)
      onSuccess?.(trend, channels)
      setLastFetch(new Date())
      
      // Save successful config
      localStorage.setItem('ga4_config', JSON.stringify({
        propertyId,
        startDate,
        endDate,
        eventName
      }))
      if (proxyUrl) localStorage.setItem('ga4_proxy', proxyUrl)
      
    } catch (e: any) {
      const errorMsg = e?.message || 'Error al conectar con GA4'
      setError(errorMsg)
      onError?.(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  // Auto-refresh logic
  useEffect(() => {
    if (!autoRefresh || !propertyId) return
    
    const interval = setInterval(() => {
      connect()
    }, 300000) // 5 minutes
    
    return () => clearInterval(interval)
  }, [autoRefresh, propertyId])

  const isLoadingState = loading || externalLoading
  const canConnect = propertyId.trim() && !isLoadingState

  return (
    <div className="mt-3 rounded-xl p-4 border" style={{ background: COLORS.card, borderColor: COLORS.border }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-sm" style={{ color: COLORS.text }}>
          <Database size={18} style={{ color: COLORS.secondary }} />
          <strong>Conexión a Google Analytics 4</strong>
          {lastFetch && (
            <span className="text-xs px-2 py-1 rounded-full" style={{ background: COLORS.success + '20', color: COLORS.success }}>
              ✓ Conectado
            </span>
          )}
        </div>
        
        {lastFetch && (
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 text-xs" style={{ color: COLORS.text2 }}>
              <input 
                type="checkbox" 
                checked={autoRefresh} 
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="rounded"
              />
              Auto-refresh (5m)
            </label>
          </div>
        )}
      </div>
      
      {/* Configuration Form */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
        <div>
          <label className="block text-xs font-medium mb-1" style={{ color: COLORS.text2 }}>Property ID *</label>
          <input 
            className="w-full px-3 py-2 rounded-lg border bg-transparent transition-colors" 
            placeholder="123456789" 
            value={propertyId} 
            onChange={(e) => setPropertyId(e.target.value)} 
            style={{ 
              borderColor: propertyId ? COLORS.success : COLORS.border, 
              color: COLORS.text 
            }} 
          />
        </div>
        
        <div>
          <label className="block text-xs font-medium mb-1" style={{ color: COLORS.text2 }}>Fecha inicio</label>
          <input 
            className="w-full px-3 py-2 rounded-lg border bg-transparent" 
            type="date" 
            value={startDate} 
            onChange={(e) => setStartDate(e.target.value)} 
            style={{ borderColor: COLORS.border, color: COLORS.text }} 
          />
        </div>
        
        <div>
          <label className="block text-xs font-medium mb-1" style={{ color: COLORS.text2 }}>Fecha fin</label>
          <input 
            className="w-full px-3 py-2 rounded-lg border bg-transparent" 
            type="date" 
            value={endDate} 
            onChange={(e) => setEndDate(e.target.value)} 
            style={{ borderColor: COLORS.border, color: COLORS.text }} 
          />
        </div>
        
        <div>
          <label className="block text-xs font-medium mb-1" style={{ color: COLORS.text2 }}>Evento de conversión</label>
          <select 
            value={eventName} 
            onChange={(e) => setEventName(e.target.value)} 
            className="w-full px-3 py-2 rounded-lg border bg-transparent"
            style={{ borderColor: COLORS.border, color: COLORS.text, background: COLORS.card }}
          >
            <option value="purchase">purchase</option>
            <option value="reserve_submit">reserve_submit</option>
            <option value="form_submit">form_submit</option>
            <option value="page_view">page_view</option>
          </select>
        </div>
      </div>
      
      {/* Advanced settings */}
      <details className="mb-3">
        <summary className="text-xs cursor-pointer" style={{ color: COLORS.text2 }}>Configuración avanzada</summary>
        <div className="mt-2 pt-2 border-t" style={{ borderColor: COLORS.border }}>
          <label className="block text-xs font-medium mb-1" style={{ color: COLORS.text2 }}>Proxy URL (opcional)</label>
          <input 
            className="w-full px-3 py-2 rounded-lg border bg-transparent text-sm" 
            placeholder="https://tu-sitio.netlify.app/.netlify/functions/ga4" 
            value={proxyUrl} 
            onChange={(e) => setProxyUrl(e.target.value)} 
            style={{ borderColor: COLORS.border, color: COLORS.text }} 
          />
          <p className="text-xs mt-1" style={{ color: COLORS.text2 }}>Si no configuras esto, usa la variable VITE_GA4_PROXY_URL</p>
        </div>
      </details>
      
      {/* Actions and Status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button 
            disabled={!canConnect} 
            onClick={connect} 
            className="px-4 py-2 rounded-lg font-medium border flex items-center gap-2 transition-all disabled:opacity-50" 
            style={{ 
              borderColor: canConnect ? COLORS.secondary : COLORS.border, 
              color: canConnect ? COLORS.text : COLORS.text2,
              background: canConnect ? COLORS.secondary + '10' : 'transparent'
            }}
          >
            {isLoadingState ? (
              <>
                <RefreshCw size={14} className="animate-spin" />
                Conectando…
              </>
            ) : (
              <>
                <Play size={14} />
                Conectar GA4
              </>
            )}
          </button>
          
          {lastFetch && (
            <button 
              onClick={connect}
              disabled={isLoadingState}
              className="px-3 py-2 rounded-lg border flex items-center gap-2 hover:opacity-80 transition-opacity"
              style={{ borderColor: COLORS.border, color: COLORS.text2 }}
              title="Actualizar datos"
            >
              <RefreshCw size={14} />
            </button>
          )}
        </div>
        
        {/* Status indicators */}
        <div className="flex items-center gap-2">
          {error && (
            <div className="flex items-center gap-2 text-xs px-3 py-1 rounded-lg" style={{ background: COLORS.error + '20', color: COLORS.error }}>
              <AlertCircle size={14} />
              {error}
            </div>
          )}
          
          {lastFetch && !error && (
            <div className="flex items-center gap-2 text-xs" style={{ color: COLORS.success }}>
              <CheckCircle size={14} />
              Actualizado: {lastFetch.toLocaleTimeString()}
            </div>
          )}
        </div>
      </div>
      
      {/* Help text */}
      {!propertyId && (
        <div className="mt-3 p-3 rounded-lg" style={{ background: COLORS.warning + '20', borderLeft: `3px solid ${COLORS.warning}` }}>
          <p className="text-xs" style={{ color: COLORS.text }}>
            <strong>¿Necesitas ayuda?</strong> Haz clic en el botón "GA4" en la esquina superior derecha para abrir el asistente de configuración.
          </p>
        </div>
      )}
    </div>
  )
}