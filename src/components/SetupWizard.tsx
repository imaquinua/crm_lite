import React, { useState } from 'react'
import { CheckCircle, Circle, ExternalLink, Copy, Check } from 'lucide-react'

interface SetupWizardProps {
  onClose: () => void
  onConnect: (config: { propertyId: string; startDate: string; endDate: string; eventName: string }) => void
}

export default function SetupWizard({ onClose, onConnect }: SetupWizardProps) {
  const [step, setStep] = useState(1)
  const [config, setConfig] = useState({
    propertyId: '',
    startDate: '2025-08-01',
    endDate: '2025-08-31',
    eventName: 'purchase' // Evento más común
  })
  const [copied, setCopied] = useState<string | null>(null)

  const COLORS = {
    bg: '#1B1E1E',
    card: '#232726',
    border: '#2B302F',
    text: '#F3EFE7',
    text2: '#A3A9A6',
    primary: '#F2B705',
    secondary: '#0C9B99',
    success: '#2ECC71'
  }

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(label)
      setTimeout(() => setCopied(null), 2000)
    } catch (err) {
      console.error('Error copying to clipboard:', err)
    }
  }

  const steps = [
    {
      title: 'Obtener Property ID de GA4',
      description: 'Necesitamos el ID de tu propiedad de Google Analytics 4',
      content: (
        <div className="space-y-4">
          <div className="text-sm" style={{ color: COLORS.text2 }}>
            <p className="mb-3">Para obtener tu Property ID:</p>
            <ol className="list-decimal list-inside space-y-2">
              <li>Ve a Google Analytics 4</li>
              <li>Selecciona tu propiedad</li>
              <li>Ve a Admin → Configuración de la propiedad</li>
              <li>Copia el ID de propiedad (formato: 123456789)</li>
            </ol>
          </div>
          <a 
            href="https://analytics.google.com/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border hover:opacity-80 transition-opacity"
            style={{ borderColor: COLORS.border, color: COLORS.secondary }}
          >
            <ExternalLink size={16} />
            Abrir Google Analytics
          </a>
        </div>
      )
    },
    {
      title: 'Configurar conexión',
      description: 'Ingresa los datos de tu GA4 para conectar',
      content: (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: COLORS.text }}>
              Property ID *
            </label>
            <input
              type="text"
              placeholder="123456789"
              value={config.propertyId}
              onChange={(e) => setConfig(prev => ({ ...prev, propertyId: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border bg-transparent"
              style={{ borderColor: COLORS.border, color: COLORS.text }}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: COLORS.text }}>
                Fecha inicio
              </label>
              <input
                type="date"
                value={config.startDate}
                onChange={(e) => setConfig(prev => ({ ...prev, startDate: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border bg-transparent"
                style={{ borderColor: COLORS.border, color: COLORS.text }}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: COLORS.text }}>
                Fecha fin
              </label>
              <input
                type="date"
                value={config.endDate}
                onChange={(e) => setConfig(prev => ({ ...prev, endDate: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border bg-transparent"
                style={{ borderColor: COLORS.border, color: COLORS.text }}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: COLORS.text }}>
              Evento de conversión
            </label>
            <select
              value={config.eventName}
              onChange={(e) => setConfig(prev => ({ ...prev, eventName: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border bg-transparent"
              style={{ borderColor: COLORS.border, color: COLORS.text, background: COLORS.card }}
            >
              <option value="purchase">purchase (compra)</option>
              <option value="reserve_submit">reserve_submit (reserva)</option>
              <option value="form_submit">form_submit (formulario)</option>
              <option value="page_view">page_view (vista de página)</option>
            </select>
          </div>
        </div>
      )
    },
    {
      title: 'Configuración avanzada (Opcional)',
      description: 'Para acceso completo a GA4 Data API',
      content: (
        <div className="space-y-4">
          <div className="p-4 rounded-lg border" style={{ background: COLORS.card, borderColor: COLORS.border }}>
            <h4 className="font-medium mb-2" style={{ color: COLORS.text }}>
              Para datos en tiempo real (Recomendado)
            </h4>
            <p className="text-sm mb-4" style={{ color: COLORS.text2 }}>
              Configura una Service Account para acceder directamente a GA4 Data API.
            </p>
            <div className="text-xs space-y-3" style={{ color: COLORS.text2 }}>
              <div>
                <p className="font-medium mb-1">1. Crear Service Account:</p>
                <div className="flex items-center gap-2">
                  <code className="px-2 py-1 rounded bg-black flex-1">
                    Google Cloud Console → IAM → Service Accounts
                  </code>
                  <button
                    onClick={() => copyToClipboard('https://console.cloud.google.com/iam-admin/serviceaccounts', 'gcp')}
                    className="p-1 hover:opacity-70"
                  >
                    {copied === 'gcp' ? <Check size={14} style={{ color: COLORS.success }} /> : <Copy size={14} />}
                  </button>
                </div>
              </div>
              <div>
                <p className="font-medium mb-1">2. Variables de entorno:</p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <code className="px-2 py-1 rounded bg-black flex-1 text-xs">
                      GA4_CLIENT_EMAIL=tu-service-account@proyecto.iam.gserviceaccount.com
                    </code>
                    <button
                      onClick={() => copyToClipboard('GA4_CLIENT_EMAIL=tu-service-account@proyecto.iam.gserviceaccount.com', 'email')}
                      className="p-1 hover:opacity-70"
                    >
                      {copied === 'email' ? <Check size={14} style={{ color: COLORS.success }} /> : <Copy size={14} />}
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="px-2 py-1 rounded bg-black flex-1 text-xs">
                      GA4_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----..."
                    </code>
                    <button
                      onClick={() => copyToClipboard('GA4_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----..."', 'key')}
                      className="p-1 hover:opacity-70"
                    >
                      {copied === 'key' ? <Check size={14} style={{ color: COLORS.success }} /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="text-sm" style={{ color: COLORS.text2 }}>
            <strong>Sin Service Account:</strong> Podrás usar el dashboard con datos de muestra y subir CSVs exportados desde GA4.
          </div>
        </div>
      )
    }
  ]

  const canProceed = () => {
    if (step === 2) {
      return config.propertyId.trim() !== ''
    }
    return true
  }

  const handleConnect = () => {
    onConnect(config)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="w-full max-w-2xl rounded-xl border" style={{ background: COLORS.bg, borderColor: COLORS.border }}>
        {/* Header */}
        <div className="px-6 py-4 border-b" style={{ borderColor: COLORS.border }}>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold" style={{ color: COLORS.text }}>
              Configuración de Google Analytics 4
            </h2>
            <button 
              onClick={onClose}
              className="text-2xl hover:opacity-70 transition-opacity"
              style={{ color: COLORS.text2 }}
            >
              ×
            </button>
          </div>
          
          {/* Progress */}
          <div className="flex items-center gap-4 mt-4">
            {steps.map((_, index) => (
              <div key={index} className="flex items-center">
                <div className="flex items-center gap-2">
                  {step > index + 1 ? (
                    <CheckCircle size={20} style={{ color: COLORS.success }} />
                  ) : (
                    <Circle 
                      size={20} 
                      style={{ 
                        color: step === index + 1 ? COLORS.primary : COLORS.text2,
                        fill: step === index + 1 ? COLORS.primary : 'transparent'
                      }} 
                    />
                  )}
                  <span 
                    className="text-sm font-medium"
                    style={{ 
                      color: step >= index + 1 ? COLORS.text : COLORS.text2 
                    }}
                  >
                    {index + 1}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div 
                    className="w-8 h-0.5 mx-2"
                    style={{ 
                      background: step > index + 1 ? COLORS.success : COLORS.border 
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-6">
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-2" style={{ color: COLORS.text }}>
              {steps[step - 1].title}
            </h3>
            <p className="text-sm" style={{ color: COLORS.text2 }}>
              {steps[step - 1].description}
            </p>
          </div>
          {steps[step - 1].content}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t flex justify-between" style={{ borderColor: COLORS.border }}>
          <button
            onClick={() => step > 1 ? setStep(step - 1) : onClose()}
            className="px-4 py-2 rounded-lg border hover:opacity-80 transition-opacity"
            style={{ borderColor: COLORS.border, color: COLORS.text }}
          >
            {step > 1 ? 'Anterior' : 'Cancelar'}
          </button>
          <div className="flex gap-2">
            {step < 3 ? (
              <button
                onClick={() => setStep(step + 1)}
                disabled={!canProceed()}
                className="px-4 py-2 rounded-lg font-medium disabled:opacity-50"
                style={{ 
                  background: canProceed() ? COLORS.primary : COLORS.border, 
                  color: '#0F1414' 
                }}
              >
                Siguiente
              </button>
            ) : (
              <button
                onClick={handleConnect}
                disabled={!canProceed()}
                className="px-4 py-2 rounded-lg font-medium disabled:opacity-50"
                style={{ 
                  background: canProceed() ? COLORS.success : COLORS.border, 
                  color: '#0F1414' 
                }}
              >
                Conectar GA4
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}