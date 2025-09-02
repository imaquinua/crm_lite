import React, { useState, useMemo } from 'react'
import { GitBranch, Mail, Clock, Zap, AlertTriangle, CheckCircle, ArrowRight, Play, Pause, Settings, TrendingUp } from 'lucide-react'
import { ResponsiveContainer, Tooltip, Cell } from 'recharts'
import { CUSTOMER_ARCHETYPES_DETAILED, RESTAURANT_CATEGORIES } from '../../types/restaurantTypes'
import { EMAIL_DECISION_TREES, EMAIL_SEQUENCES, EMAIL_CAMPAIGNS } from '../../lib/decisionTree'

const COLORS = {
  bg: '#1B1E1E',
  card: '#232726',
  border: '#2B302F',
  text: '#F3EFE7',
  text2: '#A3A9A6',
  primary: '#F2B705',
  secondary: '#0C9B99',
  success: '#2ECC71',
  alert: '#FFCC66',
  error: '#FF6B6B',
  info: '#3DA5D9'
}

interface JourneyStep {
  id: string
  name: string
  type: 'trigger' | 'condition' | 'action' | 'delay'
  description: string
  connections: string[]
  status: 'active' | 'paused' | 'draft'
  metrics?: {
    triggered: number
    completed: number
    conversionRate: number
  }
}

interface CustomerJourney {
  id: string
  name: string
  description: string
  archetype: string
  category: string
  steps: JourneyStep[]
  isActive: boolean
  performance: {
    totalCustomers: number
    completedJourneys: number
    avgCompletionTime: number
    revenue: number
  }
}

// Mock journey data
const mockJourneys: CustomerJourney[] = [
  {
    id: 'new_customer_welcome',
    name: 'Bienvenida Cliente Nuevo',
    description: 'Serie de emails para nuevos clientes de Fine Dining',
    archetype: 'celebrador_premium',
    category: 'fine_dining',
    isActive: true,
    performance: {
      totalCustomers: 47,
      completedJourneys: 32,
      avgCompletionTime: 14,
      revenue: 15680
    },
    steps: [
      {
        id: 'trigger_new_visit',
        name: 'Primera Reserva',
        type: 'trigger',
        description: 'Cliente realiza primera reserva',
        connections: ['check_ticket_value'],
        status: 'active',
        metrics: { triggered: 47, completed: 47, conversionRate: 100 }
      },
      {
        id: 'check_ticket_value',
        name: 'Evaluar Ticket',
        type: 'condition',
        description: 'Si ticket > S/.200 → VIP, sino → Standard',
        connections: ['welcome_vip', 'welcome_standard'],
        status: 'active',
        metrics: { triggered: 47, completed: 47, conversionRate: 100 }
      },
      {
        id: 'welcome_vip',
        name: 'Email Bienvenida VIP',
        type: 'action',
        description: 'Email personalizado para clientes premium',
        connections: ['delay_3_days'],
        status: 'active',
        metrics: { triggered: 18, completed: 16, conversionRate: 89 }
      },
      {
        id: 'welcome_standard',
        name: 'Email Bienvenida',
        type: 'action',
        description: 'Email de bienvenida estándar',
        connections: ['delay_5_days'],
        status: 'active',
        metrics: { triggered: 29, completed: 25, conversionRate: 86 }
      },
      {
        id: 'delay_3_days',
        name: 'Esperar 3 días',
        type: 'delay',
        description: 'Pausa antes del siguiente contacto',
        connections: ['second_visit_vip'],
        status: 'active'
      },
      {
        id: 'second_visit_vip',
        name: 'Invitación Segunda Visita VIP',
        type: 'action',
        description: 'Oferta exclusiva para segunda visita',
        connections: [],
        status: 'active',
        metrics: { triggered: 16, completed: 12, conversionRate: 75 }
      }
    ]
  },
  {
    id: 'at_risk_recovery',
    name: 'Recuperación Cliente en Riesgo',
    description: 'Flow para reactivar clientes que no visitan hace tiempo',
    archetype: 'vecino_leal',
    category: 'neighborhood_cafe',
    isActive: true,
    performance: {
      totalCustomers: 23,
      completedJourneys: 15,
      avgCompletionTime: 21,
      revenue: 3240
    },
    steps: [
      {
        id: 'trigger_no_visit',
        name: '60+ días sin visita',
        type: 'trigger',
        description: 'Cliente no visita hace más de 60 días',
        connections: ['check_historical_value'],
        status: 'active',
        metrics: { triggered: 23, completed: 23, conversionRate: 100 }
      },
      {
        id: 'check_historical_value',
        name: 'Revisar Valor Histórico',
        type: 'condition',
        description: 'Si cliente gastó >S/.500 total → Premium recovery',
        connections: ['winback_premium', 'winback_standard'],
        status: 'active',
        metrics: { triggered: 23, completed: 23, conversionRate: 100 }
      },
      {
        id: 'winback_premium',
        name: 'Winback Premium',
        type: 'action',
        description: 'Oferta especial personalizada',
        connections: ['delay_7_days'],
        status: 'active',
        metrics: { triggered: 8, completed: 6, conversionRate: 75 }
      },
      {
        id: 'winback_standard',
        name: 'Te Extrañamos',
        type: 'action',
        description: 'Email nostálgico con descuento',
        connections: ['delay_7_days'],
        status: 'active',
        metrics: { triggered: 15, completed: 12, conversionRate: 80 }
      }
    ]
  }
]

export default function JourneysDashboard() {
  const [selectedJourney, setSelectedJourney] = useState<CustomerJourney | null>(null)
  const [viewMode, setViewMode] = useState<'list' | 'flow'>('list')

  // Journey performance metrics
  const performanceMetrics = useMemo(() => {
    const total = mockJourneys.length
    const active = mockJourneys.filter(j => j.isActive).length
    const totalCustomers = mockJourneys.reduce((sum, j) => sum + j.performance.totalCustomers, 0)
    const totalRevenue = mockJourneys.reduce((sum, j) => sum + j.performance.revenue, 0)
    const avgCompletion = mockJourneys.reduce((sum, j) => sum + (j.performance.completedJourneys / j.performance.totalCustomers), 0) / total

    return {
      totalJourneys: total,
      activeJourneys: active,
      totalCustomers,
      totalRevenue,
      avgCompletionRate: avgCompletion * 100
    }
  }, [])

  const getStepIcon = (type: JourneyStep['type']) => {
    switch (type) {
      case 'trigger': return <Zap size={16} />
      case 'condition': return <GitBranch size={16} />
      case 'action': return <Mail size={16} />
      case 'delay': return <Clock size={16} />
      default: return <CheckCircle size={16} />
    }
  }

  const getStepColor = (type: JourneyStep['type']) => {
    switch (type) {
      case 'trigger': return COLORS.info
      case 'condition': return COLORS.alert
      case 'action': return COLORS.primary
      case 'delay': return COLORS.text2
      default: return COLORS.success
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-3" style={{ color: COLORS.text }}>
            <GitBranch size={24} />
            Customer Journeys
          </h1>
          <p className="text-sm mt-1" style={{ color: COLORS.text2 }}>
            Automatización de email marketing basada en comportamiento
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex rounded-lg border overflow-hidden" style={{ borderColor: COLORS.border }}>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                viewMode === 'list' ? 'text-gray-900' : ''
              }`}
              style={{ 
                background: viewMode === 'list' ? COLORS.primary : 'transparent',
                color: viewMode === 'list' ? '#0F1414' : COLORS.text2
              }}
            >
              Lista
            </button>
            <button
              onClick={() => setViewMode('flow')}
              className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                viewMode === 'flow' ? 'text-gray-900' : ''
              }`}
              style={{ 
                background: viewMode === 'flow' ? COLORS.primary : 'transparent',
                color: viewMode === 'flow' ? '#0F1414' : COLORS.text2
              }}
            >
              Flujo
            </button>
          </div>
          
          <button 
            className="px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:opacity-80 transition-opacity"
            style={{ background: COLORS.secondary, color: '#0F1414' }}
          >
            <Settings size={16} />
            Crear Journey
          </button>
        </div>
      </div>

      {/* Performance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="rounded-lg p-4 border" style={{ background: COLORS.card, borderColor: COLORS.border }}>
          <div className="flex items-center gap-2 mb-2">
            <GitBranch size={16} style={{ color: COLORS.info }} />
            <span className="text-xs" style={{ color: COLORS.text2 }}>Total Journeys</span>
          </div>
          <div className="text-2xl font-bold" style={{ color: COLORS.text }}>
            {performanceMetrics.totalJourneys}
          </div>
          <div className="text-xs" style={{ color: COLORS.success }}>
            {performanceMetrics.activeJourneys} activos
          </div>
        </div>

        <div className="rounded-lg p-4 border" style={{ background: COLORS.card, borderColor: COLORS.border }}>
          <div className="flex items-center gap-2 mb-2">
            <Users size={16} style={{ color: COLORS.secondary }} />
            <span className="text-xs" style={{ color: COLORS.text2 }}>Clientes en Journeys</span>
          </div>
          <div className="text-2xl font-bold" style={{ color: COLORS.text }}>
            {performanceMetrics.totalCustomers}
          </div>
        </div>

        <div className="rounded-lg p-4 border" style={{ background: COLORS.card, borderColor: COLORS.border }}>
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle size={16} style={{ color: COLORS.success }} />
            <span className="text-xs" style={{ color: COLORS.text2 }}>Tasa Completitud</span>
          </div>
          <div className="text-2xl font-bold" style={{ color: COLORS.text }}>
            {performanceMetrics.avgCompletionRate.toFixed(1)}%
          </div>
        </div>

        <div className="rounded-lg p-4 border" style={{ background: COLORS.card, borderColor: COLORS.border }}>
          <div className="flex items-center gap-2 mb-2">
            <Mail size={16} style={{ color: COLORS.primary }} />
            <span className="text-xs" style={{ color: COLORS.text2 }}>Revenue Journey</span>
          </div>
          <div className="text-2xl font-bold" style={{ color: COLORS.text }}>
            S/.{(performanceMetrics.totalRevenue / 1000).toFixed(1)}k
          </div>
        </div>

        <div className="rounded-lg p-4 border" style={{ background: COLORS.card, borderColor: COLORS.border }}>
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp size={16} style={{ color: COLORS.alert }} />
            <span className="text-xs" style={{ color: COLORS.text2 }}>ROI Promedio</span>
          </div>
          <div className="text-2xl font-bold" style={{ color: COLORS.text }}>
            340%
          </div>
        </div>
      </div>

      {viewMode === 'list' ? (
        /* Journey List View */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {mockJourneys.map((journey) => {
            const category = RESTAURANT_CATEGORIES[journey.category]
            const completionRate = (journey.performance.completedJourneys / journey.performance.totalCustomers) * 100
            
            return (
              <div
                key={journey.id}
                className="rounded-xl p-6 border cursor-pointer hover:scale-[1.02] transition-transform"
                style={{ background: COLORS.card, borderColor: COLORS.border }}
                onClick={() => setSelectedJourney(journey)}
              >
                {/* Journey Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-lg">{category?.icon}</span>
                      <h3 className="font-semibold" style={{ color: COLORS.text }}>
                        {journey.name}
                      </h3>
                      {journey.isActive ? (
                        <div className="flex items-center gap-1 px-2 py-0.5 rounded-full" style={{ background: COLORS.success + '20', color: COLORS.success }}>
                          <Play size={10} />
                          <span className="text-xs">Activo</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 px-2 py-0.5 rounded-full" style={{ background: COLORS.text2 + '20', color: COLORS.text2 }}>
                          <Pause size={10} />
                          <span className="text-xs">Pausado</span>
                        </div>
                      )}
                    </div>
                    <p className="text-sm" style={{ color: COLORS.text2 }}>
                      {journey.description}
                    </p>
                  </div>
                </div>

                {/* Journey Steps Preview */}
                <div className="flex items-center gap-2 mb-4 overflow-x-auto">
                  {journey.steps.slice(0, 5).map((step, index) => (
                    <div key={step.id} className="flex items-center gap-1 shrink-0">
                      <div 
                        className="w-6 h-6 rounded-full flex items-center justify-center"
                        style={{ background: getStepColor(step.type) + '20', color: getStepColor(step.type) }}
                      >
                        {getStepIcon(step.type)}
                      </div>
                      {index < Math.min(journey.steps.length - 1, 4) && (
                        <ArrowRight size={12} style={{ color: COLORS.text2 }} />
                      )}
                    </div>
                  ))}
                  {journey.steps.length > 5 && (
                    <span className="text-xs" style={{ color: COLORS.text2 }}>
                      +{journey.steps.length - 5} más
                    </span>
                  )}
                </div>

                {/* Performance Metrics */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs" style={{ color: COLORS.text2 }}>Clientes Activos</div>
                    <div className="text-lg font-semibold" style={{ color: COLORS.text }}>
                      {journey.performance.totalCustomers}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs" style={{ color: COLORS.text2 }}>Completitud</div>
                    <div className="text-lg font-semibold" style={{ color: COLORS.success }}>
                      {completionRate.toFixed(1)}%
                    </div>
                  </div>
                  <div>
                    <div className="text-xs" style={{ color: COLORS.text2 }}>Revenue</div>
                    <div className="text-lg font-semibold" style={{ color: COLORS.text }}>
                      S/.{(journey.performance.revenue / 1000).toFixed(1)}k
                    </div>
                  </div>
                  <div>
                    <div className="text-xs" style={{ color: COLORS.text2 }}>Tiempo Prom.</div>
                    <div className="text-lg font-semibold" style={{ color: COLORS.text }}>
                      {journey.performance.avgCompletionTime}d
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        /* Journey Flow Visualization */
        <div className="rounded-xl p-6 border" style={{ background: COLORS.card, borderColor: COLORS.border }}>
          <div className="mb-4">
            <h3 className="font-semibold" style={{ color: COLORS.text }}>
              Flujo Visual de Customer Journeys
            </h3>
            <p className="text-sm" style={{ color: COLORS.text2 }}>
              Selecciona un journey para ver su flujo detallado
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {mockJourneys.map((journey) => (
              <button
                key={journey.id}
                onClick={() => setSelectedJourney(journey)}
                className={`p-4 rounded-lg border text-left transition-all hover:opacity-80 ${
                  selectedJourney?.id === journey.id ? 'ring-2' : ''
                }`}
                style={{ 
                  borderColor: selectedJourney?.id === journey.id ? COLORS.primary : COLORS.border,
                  background: selectedJourney?.id === journey.id ? COLORS.primary + '10' : 'transparent'
                }}
              >
                <div className="font-medium" style={{ color: COLORS.text }}>
                  {journey.name}
                </div>
                <div className="text-sm" style={{ color: COLORS.text2 }}>
                  {journey.steps.length} pasos • {journey.performance.totalCustomers} clientes
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Journey Detail Modal/Panel */}
      {selectedJourney && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div 
            className="w-full max-w-6xl max-h-[90vh] rounded-xl border overflow-auto"
            style={{ background: COLORS.bg, borderColor: COLORS.border }}
          >
            {/* Modal Header */}
            <div className="sticky top-0 p-6 border-b" style={{ background: COLORS.bg, borderColor: COLORS.border }}>
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-bold" style={{ color: COLORS.text }}>
                    {selectedJourney.name}
                  </h2>
                  <p className="text-sm" style={{ color: COLORS.text2 }}>
                    {selectedJourney.description}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedJourney(null)}
                  className="text-2xl hover:opacity-70 transition-opacity"
                  style={{ color: COLORS.text2 }}
                >
                  ×
                </button>
              </div>
            </div>

            {/* Journey Steps Detailed */}
            <div className="p-6">
              <h3 className="font-semibold mb-4" style={{ color: COLORS.text }}>
                Pasos del Journey
              </h3>
              
              <div className="space-y-4">
                {selectedJourney.steps.map((step, index) => (
                  <div
                    key={step.id}
                    className="flex items-start gap-4 p-4 rounded-lg border"
                    style={{ background: COLORS.card, borderColor: COLORS.border }}
                  >
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                      style={{ background: getStepColor(step.type) + '20', color: getStepColor(step.type) }}
                    >
                      {getStepIcon(step.type)}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium" style={{ color: COLORS.text }}>
                          {step.name}
                        </h4>
                        <span 
                          className="px-2 py-0.5 rounded-full text-xs"
                          style={{ 
                            background: step.status === 'active' ? COLORS.success + '20' : COLORS.text2 + '20',
                            color: step.status === 'active' ? COLORS.success : COLORS.text2
                          }}
                        >
                          {step.status}
                        </span>
                      </div>
                      <p className="text-sm mb-2" style={{ color: COLORS.text2 }}>
                        {step.description}
                      </p>
                      
                      {step.metrics && (
                        <div className="flex items-center gap-4 text-xs">
                          <span style={{ color: COLORS.text2 }}>
                            Activado: {step.metrics.triggered}
                          </span>
                          <span style={{ color: COLORS.text2 }}>
                            Completado: {step.metrics.completed}
                          </span>
                          <span style={{ color: step.metrics.conversionRate > 80 ? COLORS.success : COLORS.alert }}>
                            Tasa: {step.metrics.conversionRate}%
                          </span>
                        </div>
                      )}
                    </div>
                    
                    {index < selectedJourney.steps.length - 1 && (
                      <div className="flex flex-col items-center">
                        <ArrowRight size={16} style={{ color: COLORS.text2 }} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}