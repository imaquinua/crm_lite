import React, { useState, useMemo, useEffect } from 'react'
import { Users, Mail, TrendingUp, AlertTriangle, Heart, Crown, Zap, Clock, Filter, Search } from 'lucide-react'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import { CustomerProfile, CUSTOMER_ARCHETYPES, classifyArchetype, calculateRFM } from '../../types/customer'
import { RESTAURANT_CATEGORIES, CUSTOMER_ARCHETYPES_DETAILED, getArchetypesByCategory } from '../../types/restaurantTypes'
import { mailchimpService } from '../../services/mailchimp'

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
  info: '#3DA5D9',
  archetypes: {
    champion: '#2ECC71',
    loyal: '#3DA5D9', 
    potential_loyalist: '#F2B705',
    new_customer: '#0C9B99',
    at_risk: '#FFCC66',
    cannot_lose: '#FF6B6B',
    hibernating: '#A3A9A6'
  }
}

// Mock customer data - in production this would come from your API
const mockCustomers: CustomerProfile[] = [
  {
    id: '1',
    email: 'maria@email.com',
    name: 'María García',
    rfm: { recency: 5, frequency: 5, monetary: 5 },
    archetype: CUSTOMER_ARCHETYPES.champion,
    occasionPattern: { type: 'celebracion', avgTicket: 158, frequency: 'low', triggers: ['birthday_package'] },
    sources: [{ customerId: '1', source: 'organic', firstTouchDate: new Date('2024-01-15'), lastTouchDate: new Date('2024-08-30'), totalInteractions: 12, attributionWeight: 1.0 }],
    journey: [],
    totalVisits: 15,
    totalSpent: 2400,
    avgTicket: 160,
    daysSinceLastVisit: 3,
    preferredDayOfWeek: 'Saturday',
    preferredTime: '19:00',
    emailEngagement: { opens: 18, clicks: 12, unsubscribed: false },
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date(),
    tags: ['vip', 'celebration_customer']
  },
  // Add more mock customers for different archetypes...
]

interface ArchetypeStats {
  type: string
  count: number
  percentage: number
  avgTicket: number
  totalRevenue: number
  emailOpenRate: number
  lastCampaignCTR: number
}

interface EmailCampaignPerformance {
  archetype: string
  sent: number
  opened: number
  clicked: number
  converted: number
  revenue: number
}

export default function ArchetypeDashboard() {
  const [customers, setCustomers] = useState<CustomerProfile[]>(mockCustomers)
  const [selectedArchetype, setSelectedArchetype] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [emailCampaigns, setEmailCampaigns] = useState<EmailCampaignPerformance[]>([])
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'success' | 'error'>('idle')

  // Calculate archetype statistics
  const archetypeStats = useMemo((): ArchetypeStats[] => {
    const total = customers.length
    const stats = Object.values(CUSTOMER_ARCHETYPES).map(archetype => {
      const archetypeCustomers = customers.filter(c => c.archetype.type === archetype.type)
      const count = archetypeCustomers.length
      const totalRevenue = archetypeCustomers.reduce((sum, c) => sum + c.totalSpent, 0)
      const totalOpens = archetypeCustomers.reduce((sum, c) => sum + c.emailEngagement.opens, 0)
      const totalEmails = archetypeCustomers.reduce((sum, c) => sum + (c.emailEngagement.opens + c.emailEngagement.clicks), 0)
      
      return {
        type: archetype.type,
        count,
        percentage: total > 0 ? (count / total) * 100 : 0,
        avgTicket: count > 0 ? archetypeCustomers.reduce((sum, c) => sum + c.avgTicket, 0) / count : 0,
        totalRevenue,
        emailOpenRate: totalEmails > 0 ? (totalOpens / totalEmails) * 100 : 0,
        lastCampaignCTR: Math.random() * 15 + 2 // Mock data
      }
    })
    
    return stats.sort((a, b) => b.count - a.count)
  }, [customers])

  // Archetype distribution for pie chart
  const pieData = archetypeStats.map(stat => ({
    name: CUSTOMER_ARCHETYPES[stat.type].label,
    value: stat.count,
    color: COLORS.archetypes[stat.type as keyof typeof COLORS.archetypes]
  }))

  // Revenue by archetype for bar chart
  const revenueData = archetypeStats.map(stat => ({
    archetype: CUSTOMER_ARCHETYPES[stat.type].label.substring(0, 10),
    revenue: stat.totalRevenue,
    avgTicket: stat.avgTicket
  }))

  // Email performance trend (mock data)
  const emailTrendData = [
    { week: 'S1', champions: 45, loyal: 38, at_risk: 25, new: 42 },
    { week: 'S2', champions: 48, loyal: 41, at_risk: 28, new: 38 },
    { week: 'S3', champions: 52, loyal: 39, at_risk: 32, new: 45 },
    { week: 'S4', champions: 49, loyal: 43, at_risk: 35, new: 41 }
  ]

  // Sync customers to Mailchimp
  const handleSyncToMailchimp = async () => {
    setSyncStatus('syncing')
    try {
      const result = await mailchimpService.syncCustomersBatch(customers)
      if (result.success) {
        setSyncStatus('success')
        // Create archetype segments
        await mailchimpService.createArchetypeSegments()
      } else {
        setSyncStatus('error')
      }
    } catch (error) {
      setSyncStatus('error')
    }
    
    setTimeout(() => setSyncStatus('idle'), 3000)
  }

  // Get icon for archetype
  const getArchetypeIcon = (type: string) => {
    switch (type) {
      case 'champion': return <Crown size={20} />
      case 'loyal': return <Heart size={20} />
      case 'potential_loyalist': return <TrendingUp size={20} />
      case 'new_customer': return <Zap size={20} />
      case 'at_risk': return <AlertTriangle size={20} />
      case 'cannot_lose': return <Users size={20} />
      case 'hibernating': return <Clock size={20} />
      default: return <Users size={20} />
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-3" style={{ color: COLORS.text }}>
            <Users size={24} />
            Audiencias y Arquetipos
          </h1>
          <p className="text-sm mt-1" style={{ color: COLORS.text2 }}>
            Segmentación por tipo de restaurante y automatización de email marketing
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Restaurant Category Filter */}
          <div className="flex items-center gap-2">
            <Filter size={16} style={{ color: COLORS.text2 }} />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 rounded-lg border bg-transparent text-sm"
              style={{ borderColor: COLORS.border, color: COLORS.text, background: COLORS.card }}
            >
              <option value="all">Todos los tipos</option>
              {Object.entries(RESTAURANT_CATEGORIES).map(([id, category]) => (
                <option key={id} value={id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-sm font-medium">{customers.length} clientes</div>
              <div className="text-xs" style={{ color: COLORS.text2 }}>
                {archetypeStats.filter(s => s.count > 0).length} arquetipos activos
              </div>
            </div>
            
            <button
              onClick={handleSyncToMailchimp}
              disabled={syncStatus === 'syncing'}
              className="px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:opacity-80 transition-opacity disabled:opacity-50"
              style={{ 
                background: syncStatus === 'success' ? COLORS.success : 
                           syncStatus === 'error' ? COLORS.error : COLORS.primary,
                color: '#0F1414'
              }}
            >
              <Mail size={16} />
              {syncStatus === 'syncing' ? 'Sincronizando...' : 
               syncStatus === 'success' ? 'Sincronizado ✓' :
               syncStatus === 'error' ? 'Error ✗' : 'Sync Mailchimp'}
            </button>
          </div>
        </div>
      </div>

      {/* Archetype Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {archetypeStats.slice(0, 4).map(stat => {
          const archetype = CUSTOMER_ARCHETYPES[stat.type]
          return (
            <div
              key={stat.type}
              className="rounded-xl p-4 border cursor-pointer hover:scale-105 transition-transform"
              style={{ 
                background: COLORS.card, 
                borderColor: selectedArchetype === stat.type ? COLORS.archetypes[stat.type as keyof typeof COLORS.archetypes] : COLORS.border
              }}
              onClick={() => setSelectedArchetype(selectedArchetype === stat.type ? null : stat.type)}
            >
              <div className="flex items-center justify-between mb-2">
                <div style={{ color: COLORS.archetypes[stat.type as keyof typeof COLORS.archetypes] }}>
                  {getArchetypeIcon(stat.type)}
                </div>
                <div 
                  className="text-xs px-2 py-1 rounded-full"
                  style={{ 
                    background: COLORS.archetypes[stat.type as keyof typeof COLORS.archetypes] + '20',
                    color: COLORS.archetypes[stat.type as keyof typeof COLORS.archetypes]
                  }}
                >
                  {archetype.priority.toUpperCase()}
                </div>
              </div>
              
              <h3 className="font-semibold text-sm mb-1" style={{ color: COLORS.text }}>
                {archetype.label}
              </h3>
              
              <div className="text-2xl font-bold mb-1" style={{ color: COLORS.text }}>
                {stat.count}
              </div>
              
              <div className="text-xs mb-2" style={{ color: COLORS.text2 }}>
                {stat.percentage.toFixed(1)}% del total
              </div>
              
              <div className="flex justify-between text-xs" style={{ color: COLORS.text2 }}>
                <span>Ticket: S/.{stat.avgTicket.toFixed(0)}</span>
                <span>Open: {stat.emailOpenRate.toFixed(1)}%</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Archetype Distribution */}
        <div className="rounded-xl p-4 border" style={{ background: COLORS.card, borderColor: COLORS.border }}>
          <h3 className="font-semibold mb-4 flex items-center gap-2" style={{ color: COLORS.text }}>
            <Users size={18} />
            Distribución de Arquetipos
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value, name) => [`${value} clientes`, name]}
                  contentStyle={{ 
                    background: COLORS.card, 
                    border: `1px solid ${COLORS.border}`, 
                    color: COLORS.text,
                    borderRadius: '8px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue by Archetype */}
        <div className="rounded-xl p-4 border" style={{ background: COLORS.card, borderColor: COLORS.border }}>
          <h3 className="font-semibold mb-4 flex items-center gap-2" style={{ color: COLORS.text }}>
            <TrendingUp size={18} />
            Revenue por Arquetipo
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData}>
                <CartesianGrid stroke={COLORS.border} strokeDasharray="3 3" />
                <XAxis 
                  dataKey="archetype" 
                  tick={{ fill: COLORS.text2, fontSize: 12 }}
                  axisLine={{ stroke: COLORS.border }}
                  tickLine={{ stroke: COLORS.border }}
                />
                <YAxis 
                  tick={{ fill: COLORS.text2, fontSize: 12 }}
                  axisLine={{ stroke: COLORS.border }}
                  tickLine={{ stroke: COLORS.border }}
                />
                <Tooltip
                  formatter={(value, name) => [
                    name === 'revenue' ? `S/.${value}` : `S/.${value}`, 
                    name === 'revenue' ? 'Revenue Total' : 'Ticket Promedio'
                  ]}
                  contentStyle={{ 
                    background: COLORS.card, 
                    border: `1px solid ${COLORS.border}`, 
                    color: COLORS.text,
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="revenue" fill={COLORS.primary} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Email Performance Trend */}
      <div className="rounded-xl p-4 border mb-6" style={{ background: COLORS.card, borderColor: COLORS.border }}>
        <h3 className="font-semibold mb-4 flex items-center gap-2" style={{ color: COLORS.text }}>
          <Mail size={18} />
          Tendencia Email Open Rate (últimas 4 semanas)
        </h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={emailTrendData}>
              <CartesianGrid stroke={COLORS.border} strokeDasharray="3 3" />
              <XAxis 
                dataKey="week" 
                tick={{ fill: COLORS.text2 }}
                axisLine={{ stroke: COLORS.border }}
                tickLine={{ stroke: COLORS.border }}
              />
              <YAxis 
                tick={{ fill: COLORS.text2 }}
                axisLine={{ stroke: COLORS.border }}
                tickLine={{ stroke: COLORS.border }}
              />
              <Tooltip
                contentStyle={{ 
                  background: COLORS.card, 
                  border: `1px solid ${COLORS.border}`, 
                  color: COLORS.text,
                  borderRadius: '8px'
                }}
              />
              <Line type="monotone" dataKey="champions" stroke={COLORS.archetypes.champion} name="Champions" strokeWidth={2} />
              <Line type="monotone" dataKey="loyal" stroke={COLORS.archetypes.loyal} name="Leales" strokeWidth={2} />
              <Line type="monotone" dataKey="at_risk" stroke={COLORS.archetypes.at_risk} name="En Riesgo" strokeWidth={2} />
              <Line type="monotone" dataKey="new" stroke={COLORS.archetypes.new_customer} name="Nuevos" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Archetype Info */}
      {selectedArchetype && (
        <div className="rounded-xl p-6 border" style={{ background: COLORS.card, borderColor: COLORS.archetypes[selectedArchetype as keyof typeof COLORS.archetypes] }}>
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div style={{ color: COLORS.archetypes[selectedArchetype as keyof typeof COLORS.archetypes] }}>
                  {getArchetypeIcon(selectedArchetype)}
                </div>
                <h3 className="text-xl font-bold" style={{ color: COLORS.text }}>
                  {CUSTOMER_ARCHETYPES[selectedArchetype].label}
                </h3>
              </div>
              <p className="text-sm mb-4" style={{ color: COLORS.text2 }}>
                {CUSTOMER_ARCHETYPES[selectedArchetype].description}
              </p>
            </div>
            
            <button
              onClick={() => setSelectedArchetype(null)}
              className="text-xl hover:opacity-70 transition-opacity"
              style={{ color: COLORS.text2 }}
            >
              ×
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Stats */}
            <div>
              <h4 className="font-semibold mb-3" style={{ color: COLORS.text }}>Estadísticas</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span style={{ color: COLORS.text2 }}>Clientes:</span>
                  <span style={{ color: COLORS.text }}>
                    {archetypeStats.find(s => s.type === selectedArchetype)?.count || 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: COLORS.text2 }}>Revenue Total:</span>
                  <span style={{ color: COLORS.text }}>
                    S/.{archetypeStats.find(s => s.type === selectedArchetype)?.totalRevenue.toFixed(0) || 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: COLORS.text2 }}>Ticket Promedio:</span>
                  <span style={{ color: COLORS.text }}>
                    S/.{archetypeStats.find(s => s.type === selectedArchetype)?.avgTicket.toFixed(0) || 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: COLORS.text2 }}>Email Open Rate:</span>
                  <span style={{ color: COLORS.text }}>
                    {archetypeStats.find(s => s.type === selectedArchetype)?.emailOpenRate.toFixed(1) || 0}%
                  </span>
                </div>
              </div>
            </div>

            {/* Email Strategies */}
            <div>
              <h4 className="font-semibold mb-3" style={{ color: COLORS.text }}>Estrategias de Email</h4>
              <div className="space-y-2">
                {CUSTOMER_ARCHETYPES[selectedArchetype].emailStrategy.map((strategy, index) => (
                  <div 
                    key={index}
                    className="px-3 py-1 rounded-full text-xs"
                    style={{ 
                      background: COLORS.archetypes[selectedArchetype as keyof typeof COLORS.archetypes] + '20',
                      color: COLORS.archetypes[selectedArchetype as keyof typeof COLORS.archetypes]
                    }}
                  >
                    {strategy.replace(/_/g, ' ').toUpperCase()}
                  </div>
                ))}
              </div>
            </div>

            {/* Sample Customers */}
            <div>
              <h4 className="font-semibold mb-3" style={{ color: COLORS.text }}>Ejemplos de Clientes</h4>
              <div className="space-y-2">
                {customers
                  .filter(c => c.archetype.type === selectedArchetype)
                  .slice(0, 3)
                  .map(customer => (
                    <div key={customer.id} className="text-xs p-2 rounded border" style={{ borderColor: COLORS.border }}>
                      <div className="font-medium" style={{ color: COLORS.text }}>{customer.name}</div>
                      <div style={{ color: COLORS.text2 }}>
                        {customer.totalVisits} visitas • S/.{customer.avgTicket} ticket • {customer.daysSinceLastVisit}d ago
                      </div>
                    </div>
                  ))
                }
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}