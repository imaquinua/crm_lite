import React from 'react'
import { CheckCircle, AlertCircle, Wifi, WifiOff } from 'lucide-react'

interface ConnectionStatusProps {
  isConnected: boolean
  lastSync?: Date
  error?: string | null
}

export default function ConnectionStatus({ isConnected, lastSync, error }: ConnectionStatusProps) {
  const COLORS = {
    success: '#2ECC71',
    error: '#FF6B6B',
    warning: '#FFCC66',
    text: '#F3EFE7',
    text2: '#A3A9A6',
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg border" 
           style={{ background: 'rgba(255, 107, 107, 0.1)', borderColor: COLORS.error }}>
        <AlertCircle size={16} style={{ color: COLORS.error }} />
        <span className="text-sm" style={{ color: COLORS.error }}>
          Error: {error}
        </span>
      </div>
    )
  }

  if (isConnected) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg border" 
           style={{ background: 'rgba(46, 204, 113, 0.1)', borderColor: COLORS.success }}>
        <CheckCircle size={16} style={{ color: COLORS.success }} />
        <div className="text-sm">
          <span style={{ color: COLORS.success }}>Conectado a GA4</span>
          {lastSync && (
            <div className="text-xs" style={{ color: COLORS.text2 }}>
              Último sync: {lastSync.toLocaleTimeString()}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2 px-3 py-2 rounded-lg border" 
         style={{ background: 'rgba(255, 204, 102, 0.1)', borderColor: COLORS.warning }}>
      <WifiOff size={16} style={{ color: COLORS.warning }} />
      <span className="text-sm" style={{ color: COLORS.warning }}>
        Sin conexión - usando datos de muestra
      </span>
    </div>
  )
}