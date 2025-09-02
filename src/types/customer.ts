// Customer archetype and segmentation types

export interface CustomerRFM {
  recency: number    // 1-5 (5 = most recent)
  frequency: number  // 1-5 (5 = most frequent) 
  monetary: number   // 1-5 (5 = highest value)
}

export interface CustomerArchetype {
  type: 'champion' | 'loyal' | 'potential_loyalist' | 'new_customer' | 'at_risk' | 'cannot_lose' | 'hibernating'
  label: string
  description: string
  emailStrategy: string[]
  priority: 'high' | 'medium' | 'low'
}

export interface OccasionPattern {
  type: 'cotidiano' | 'exploracion' | 'celebracion'
  avgTicket: number
  frequency: 'high' | 'medium' | 'low'
  triggers: string[]
}

export interface AudienceSource {
  customerId: string
  source: 'organic' | 'paid_social' | 'paid_search' | 'direct' | 'referral' | 'email'
  campaign?: string
  medium?: string
  firstTouchDate: Date
  lastTouchDate: Date
  totalInteractions: number
  attributionWeight: number // 0-1
}

export interface ConversionEvent {
  type: 'reservation' | 'visit' | 'email_click' | 'survey_response'
  date: Date
  value: number
  source: string
  campaign?: string
}

export interface CustomerProfile {
  id: string
  email: string
  name?: string
  phone?: string
  
  // RFM Analysis
  rfm: CustomerRFM
  archetype: CustomerArchetype
  occasionPattern: OccasionPattern
  
  // Attribution & Sources  
  sources: AudienceSource[]
  journey: ConversionEvent[]
  
  // Behavioral Data
  totalVisits: number
  totalSpent: number
  avgTicket: number
  daysSinceLastVisit: number
  preferredDayOfWeek: string
  preferredTime: string
  
  // Email Marketing
  mailchimpId?: string
  emailEngagement: {
    opens: number
    clicks: number
    lastOpen?: Date
    unsubscribed: boolean
  }
  
  // Metadata
  createdAt: Date
  updatedAt: Date
  tags: string[]
}

export interface DecisionTreeNode {
  condition: string
  field: keyof CustomerProfile | string
  operator: '=' | '>' | '<' | '>=' | '<=' | 'contains' | 'in'
  value: any
  action?: EmailAction
  children?: DecisionTreeNode[]
}

export interface EmailAction {
  type: 'send_campaign' | 'add_to_sequence' | 'tag_customer' | 'delay'
  campaignId?: string
  sequenceId?: string  
  tags?: string[]
  delayHours?: number
}

export interface EmailAutomation {
  id: string
  name: string
  trigger: 'new_customer' | 'visit' | 'no_visit' | 'high_value' | 'birthday'
  decisionTree: DecisionTreeNode
  active: boolean
}

// Archetype Classification Functions
export const CUSTOMER_ARCHETYPES: Record<string, CustomerArchetype> = {
  champion: {
    type: 'champion',
    label: 'Champions',
    description: 'Mejores clientes: alta recencia, frecuencia y valor',
    emailStrategy: ['vip_rewards', 'exclusive_access', 'referral_program'],
    priority: 'high'
  },
  loyal: {
    type: 'loyal', 
    label: 'Clientes Leales',
    description: 'Visitas constantes con buen valor',
    emailStrategy: ['loyalty_program', 'seasonal_menus', 'special_events'],
    priority: 'high'
  },
  potential_loyalist: {
    type: 'potential_loyalist',
    label: 'Potenciales Leales', 
    description: 'Clientes recientes con potencial',
    emailStrategy: ['second_visit_incentive', 'menu_discovery', 'feedback_request'],
    priority: 'medium'
  },
  new_customer: {
    type: 'new_customer',
    label: 'Clientes Nuevos',
    description: 'Primera o segunda visita',
    emailStrategy: ['welcome_series', 'menu_introduction', 'second_visit'],
    priority: 'medium'
  },
  at_risk: {
    type: 'at_risk',
    label: 'En Riesgo',
    description: 'Leales que no visitan recientemente', 
    emailStrategy: ['win_back', 'special_offers', 'personal_message'],
    priority: 'high'
  },
  cannot_lose: {
    type: 'cannot_lose',
    label: 'No Podemos Perder',
    description: 'Mejores clientes históricos alejándose',
    emailStrategy: ['personal_outreach', 'vip_experience', 'manager_contact'],
    priority: 'high'
  },
  hibernating: {
    type: 'hibernating',
    label: 'Hibernando', 
    description: 'Sin actividad reciente',
    emailStrategy: ['reactivation', 'survey', 'new_menu_announcement'],
    priority: 'low'
  }
}

export const OCCASION_PATTERNS: Record<string, OccasionPattern> = {
  cotidiano: {
    type: 'cotidiano',
    avgTicket: 86,
    frequency: 'high',
    triggers: ['lunch_menu', 'weekday_offers', 'quick_meals']
  },
  exploracion: {
    type: 'exploracion', 
    avgTicket: 112,
    frequency: 'medium',
    triggers: ['new_dishes', 'chef_specials', 'tasting_events']
  },
  celebracion: {
    type: 'celebracion',
    avgTicket: 158, 
    frequency: 'low',
    triggers: ['birthday_package', 'anniversary_dinner', 'group_events']
  }
}

// Classification Logic
export function classifyArchetype(rfm: CustomerRFM): CustomerArchetype {
  const { recency: r, frequency: f, monetary: m } = rfm
  
  if (r >= 4 && f >= 4 && m >= 4) return CUSTOMER_ARCHETYPES.champion
  if (r >= 3 && f >= 3 && m >= 3) return CUSTOMER_ARCHETYPES.loyal  
  if (r >= 4 && f <= 2 && m >= 3) return CUSTOMER_ARCHETYPES.potential_loyalist
  if (r >= 4 && f === 1) return CUSTOMER_ARCHETYPES.new_customer
  if (r <= 3 && f >= 3 && m >= 3) return CUSTOMER_ARCHETYPES.at_risk
  if (r <= 2 && f >= 4 && m >= 4) return CUSTOMER_ARCHETYPES.cannot_lose
  
  return CUSTOMER_ARCHETYPES.hibernating
}

export function classifyOccasionPattern(avgTicket: number, frequency: number): OccasionPattern {
  if (avgTicket <= 90 && frequency >= 8) return OCCASION_PATTERNS.cotidiano
  if (avgTicket >= 150 || frequency <= 3) return OCCASION_PATTERNS.celebracion
  return OCCASION_PATTERNS.exploracion
}

export function calculateRFM(
  daysSinceLastVisit: number,
  totalVisits: number, 
  totalSpent: number,
  maxDays: number = 365,
  maxVisits: number = 50,
  maxSpent: number = 5000
): CustomerRFM {
  // Recency: More recent = higher score
  const recency = Math.min(5, Math.max(1, Math.ceil((1 - daysSinceLastVisit / maxDays) * 5)))
  
  // Frequency: More visits = higher score  
  const frequency = Math.min(5, Math.max(1, Math.ceil((totalVisits / maxVisits) * 5)))
  
  // Monetary: More spent = higher score
  const monetary = Math.min(5, Math.max(1, Math.ceil((totalSpent / maxSpent) * 5)))
  
  return { recency, frequency, monetary }
}