// Mailchimp API Integration Service

import { GA4_PROXY_URL } from '../config'
import { CustomerProfile, AudienceSource, CustomerArchetype } from '../types/customer'

const MAILCHIMP_PROXY_URL = import.meta.env.VITE_MAILCHIMP_PROXY_URL || '/.netlify/functions/mailchimp'

export interface MailchimpContact {
  email_address: string
  status: 'subscribed' | 'unsubscribed' | 'cleaned' | 'pending'
  merge_fields: {
    FNAME?: string
    LNAME?: string
    PHONE?: string
    VISITS?: number
    TOTALSPENT?: number
    AVGTICKET?: number
    LASTVISIT?: string
    RFMR?: number
    RFMF?: number
    RFMM?: number
  }
  tags: string[]
  location?: {
    latitude: number
    longitude: number
  }
}

export interface MailchimpSegment {
  id?: string
  name: string
  type: 'static' | 'fuzzy' | 'saved'
  options: {
    match: 'any' | 'all'
    conditions: MailchimpCondition[]
  }
}

export interface MailchimpCondition {
  condition_type: 'TextMerge' | 'NumberMerge' | 'StaticSegment' | 'EmailAddress' | 'Date'
  field: string
  op: 'is' | 'not' | 'contains' | 'not_contains' | 'starts_with' | 'ends_with' | 'greater' | 'less' | 'greater_or_equal' | 'less_or_equal'
  value: string | number | boolean
}

export interface MailchimpCampaign {
  id?: string
  type: 'regular' | 'plaintext' | 'absplit' | 'rss' | 'variate'
  recipients: {
    list_id: string
    segment_opts?: {
      match: 'any' | 'all'
      conditions: MailchimpCondition[]
    }
  }
  settings: {
    subject_line: string
    preview_text?: string
    title: string
    from_name: string
    reply_to: string
    use_conversation?: boolean
    to_name?: string
    folder_id?: string
    authenticate?: boolean
    auto_footer?: boolean
    inline_css?: boolean
    auto_tweet?: boolean
    fb_comments?: boolean
    timewarp?: boolean
    template_id?: number
  }
}

export interface MailchimpAutomation {
  id?: string
  recipients: {
    list_id: string
    store_id?: string
  }
  settings: {
    title: string
    from_name: string
    reply_to: string
    use_conversation?: boolean
    to_name?: string
    authenticate?: boolean
    auto_footer?: boolean
    inline_css?: boolean
  }
  trigger_settings: {
    workflow_type: 'abandonedCart' | 'api' | 'bestCustomers' | 'categoryFollowup' | 'dateAdded' | 'emailFollowup' | 'groupAdd' | 'groupRemove' | 'mandrill' | 'productFollowup' | 'purchaseFollowup' | 'recurring' | 'specialEvent' | 'visitUrl' | 'welcomeSeries'
    workflow_title?: string
    runtime?: {
      days?: number[]
      hours?: {
        type: 'send_asap' | 'send_between' | 'send_at'
        send_at?: string
      }
    }
    workflow_emails_count?: number
  }
}

class MailchimpService {
  private baseUrl = MAILCHIMP_PROXY_URL

  // ===== CONTACT MANAGEMENT =====
  
  /**
   * Sync customer profile to Mailchimp
   */
  async syncCustomer(customer: CustomerProfile): Promise<{ success: boolean; mailchimpId?: string; error?: string }> {
    try {
      const contact: MailchimpContact = this.customerToMailchimpContact(customer)
      
      const response = await fetch(`${this.baseUrl}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'upsert_contact',
          contact
        })
      })

      if (!response.ok) {
        throw new Error(`Mailchimp API returned ${response.status}`)
      }

      const result = await response.json()
      return { success: true, mailchimpId: result.id }
    } catch (error) {
      console.error('Error syncing customer to Mailchimp:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }

  /**
   * Batch sync multiple customers
   */
  async syncCustomersBatch(customers: CustomerProfile[]): Promise<{ success: boolean; results: any[]; error?: string }> {
    try {
      const contacts = customers.map(customer => this.customerToMailchimpContact(customer))
      
      const response = await fetch(`${this.baseUrl}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'batch_upsert',
          contacts
        })
      })

      if (!response.ok) {
        throw new Error(`Mailchimp API returned ${response.status}`)
      }

      const result = await response.json()
      return { success: true, results: result.results }
    } catch (error) {
      console.error('Error batch syncing customers:', error)
      return { success: false, results: [], error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }

  // ===== SEGMENTATION =====

  /**
   * Create archetype-based segments in Mailchimp
   */
  async createArchetypeSegments(): Promise<{ success: boolean; segments?: MailchimpSegment[]; error?: string }> {
    try {
      const segments = [
        this.createChampionSegment(),
        this.createLoyalCustomerSegment(),
        this.createAtRiskSegment(),
        this.createNewCustomerSegment(),
        this.createHibernatingSegment()
      ]

      const response = await fetch(`${this.baseUrl}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create_segments',
          segments
        })
      })

      if (!response.ok) {
        throw new Error(`Mailchimp API returned ${response.status}`)
      }

      const result = await response.json()
      return { success: true, segments: result.segments }
    } catch (error) {
      console.error('Error creating segments:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }

  // ===== CAMPAIGNS =====

  /**
   * Create and send targeted campaign
   */
  async createCampaign(
    archetype: string,
    subject: string,
    templateId: number,
    segmentName?: string
  ): Promise<{ success: boolean; campaignId?: string; error?: string }> {
    try {
      const campaign: MailchimpCampaign = {
        type: 'regular',
        recipients: {
          list_id: 'LIST_ID_PLACEHOLDER', // Will be set in Netlify function
          segment_opts: segmentName ? {
            match: 'all',
            conditions: [{
              condition_type: 'TextMerge',
              field: 'ARCHETYPE',
              op: 'is',
              value: archetype
            }]
          } : undefined
        },
        settings: {
          subject_line: subject,
          title: `${archetype} Campaign - ${new Date().toISOString()}`,
          from_name: 'AJI Restaurant',
          reply_to: 'noreply@ajirestaurant.com',
          template_id: templateId,
          auto_footer: true,
          inline_css: true
        }
      }

      const response = await fetch(`${this.baseUrl}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create_campaign',
          campaign
        })
      })

      if (!response.ok) {
        throw new Error(`Mailchimp API returned ${response.status}`)
      }

      const result = await response.json()
      return { success: true, campaignId: result.id }
    } catch (error) {
      console.error('Error creating campaign:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }

  // ===== AUTOMATIONS =====

  /**
   * Create welcome automation sequence
   */
  async createWelcomeAutomation(): Promise<{ success: boolean; automationId?: string; error?: string }> {
    try {
      const automation: MailchimpAutomation = {
        recipients: {
          list_id: 'LIST_ID_PLACEHOLDER'
        },
        settings: {
          title: 'New Customer Welcome Series',
          from_name: 'AJI Restaurant',
          reply_to: 'welcome@ajirestaurant.com',
          use_conversation: true,
          to_name: '*|FNAME|*',
          auto_footer: true,
          inline_css: true
        },
        trigger_settings: {
          workflow_type: 'welcomeSeries',
          workflow_title: 'Welcome New Customers',
          runtime: {
            days: [1, 2, 3, 4, 5, 6, 7],
            hours: {
              type: 'send_between'
            }
          }
        }
      }

      const response = await fetch(`${this.baseUrl}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create_automation',
          automation
        })
      })

      if (!response.ok) {
        throw new Error(`Mailchimp API returned ${response.status}`)
      }

      const result = await response.json()
      return { success: true, automationId: result.id }
    } catch (error) {
      console.error('Error creating automation:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }

  // ===== ANALYTICS =====

  /**
   * Get campaign performance data
   */
  async getCampaignStats(campaignId: string): Promise<{ success: boolean; stats?: any; error?: string }> {
    try {
      const response = await fetch(`${this.baseUrl}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'get_campaign_stats',
          campaign_id: campaignId
        })
      })

      if (!response.ok) {
        throw new Error(`Mailchimp API returned ${response.status}`)
      }

      const result = await response.json()
      return { success: true, stats: result.stats }
    } catch (error) {
      console.error('Error fetching campaign stats:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }

  /**
   * Get list growth and engagement metrics
   */
  async getListAnalytics(): Promise<{ success: boolean; analytics?: any; error?: string }> {
    try {
      const response = await fetch(`${this.baseUrl}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'get_list_analytics'
        })
      })

      if (!response.ok) {
        throw new Error(`Mailchimp API returned ${response.status}`)
      }

      const result = await response.json()
      return { success: true, analytics: result.analytics }
    } catch (error) {
      console.error('Error fetching list analytics:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
    }
  }

  // ===== PRIVATE HELPER METHODS =====

  private customerToMailchimpContact(customer: CustomerProfile): MailchimpContact {
    const nameParts = customer.name?.split(' ') || ['', '']
    
    return {
      email_address: customer.email,
      status: customer.emailEngagement.unsubscribed ? 'unsubscribed' : 'subscribed',
      merge_fields: {
        FNAME: nameParts[0] || '',
        LNAME: nameParts.slice(1).join(' ') || '',
        PHONE: customer.phone || '',
        VISITS: customer.totalVisits,
        TOTALSPENT: customer.totalSpent,
        AVGTICKET: customer.avgTicket,
        LASTVISIT: customer.daysSinceLastVisit ? new Date(Date.now() - customer.daysSinceLastVisit * 24 * 60 * 60 * 1000).toISOString().split('T')[0] : '',
        RFMR: customer.rfm.recency,
        RFMF: customer.rfm.frequency,
        RFMM: customer.rfm.monetary
      },
      tags: [
        customer.archetype.type,
        customer.occasionPattern.type,
        ...customer.tags,
        `priority_${customer.archetype.priority}`
      ]
    }
  }

  private createChampionSegment(): MailchimpSegment {
    return {
      name: 'Champions - Best Customers',
      type: 'fuzzy',
      options: {
        match: 'all',
        conditions: [
          { condition_type: 'NumberMerge', field: 'RFMR', op: 'greater_or_equal', value: 4 },
          { condition_type: 'NumberMerge', field: 'RFMF', op: 'greater_or_equal', value: 4 },
          { condition_type: 'NumberMerge', field: 'RFMM', op: 'greater_or_equal', value: 4 }
        ]
      }
    }
  }

  private createLoyalCustomerSegment(): MailchimpSegment {
    return {
      name: 'Loyal Customers',
      type: 'fuzzy',
      options: {
        match: 'all',
        conditions: [
          { condition_type: 'NumberMerge', field: 'RFMR', op: 'greater_or_equal', value: 3 },
          { condition_type: 'NumberMerge', field: 'RFMF', op: 'greater_or_equal', value: 3 },
          { condition_type: 'NumberMerge', field: 'VISITS', op: 'greater', value: 5 }
        ]
      }
    }
  }

  private createAtRiskSegment(): MailchimpSegment {
    return {
      name: 'At Risk - Need Attention',
      type: 'fuzzy',
      options: {
        match: 'all',
        conditions: [
          { condition_type: 'NumberMerge', field: 'RFMR', op: 'less_or_equal', value: 3 },
          { condition_type: 'NumberMerge', field: 'RFMF', op: 'greater_or_equal', value: 3 },
          { condition_type: 'NumberMerge', field: 'TOTALSPENT', op: 'greater', value: 500 }
        ]
      }
    }
  }

  private createNewCustomerSegment(): MailchimpSegment {
    return {
      name: 'New Customers - Welcome',
      type: 'fuzzy',
      options: {
        match: 'all',
        conditions: [
          { condition_type: 'NumberMerge', field: 'RFMR', op: 'greater_or_equal', value: 4 },
          { condition_type: 'NumberMerge', field: 'VISITS', op: 'less_or_equal', value: 2 }
        ]
      }
    }
  }

  private createHibernatingSegment(): MailchimpSegment {
    return {
      name: 'Hibernating - Reactivation Needed',
      type: 'fuzzy',
      options: {
        match: 'all',
        conditions: [
          { condition_type: 'NumberMerge', field: 'RFMR', op: 'less_or_equal', value: 2 },
          { condition_type: 'NumberMerge', field: 'RFMF', op: 'less_or_equal', value: 2 }
        ]
      }
    }
  }
}

// Export singleton instance
export const mailchimpService = new MailchimpService()

// Utility functions for integration with existing GA4 flow
export async function syncCustomersFromGA4(ga4Data: any[]): Promise<{ success: boolean; syncedCount: number; error?: string }> {
  try {
    // Transform GA4 data to CustomerProfile format
    const customers: CustomerProfile[] = ga4Data.map(transformGA4ToCustomer)
    
    // Batch sync to Mailchimp
    const result = await mailchimpService.syncCustomersBatch(customers)
    
    if (result.success) {
      return { success: true, syncedCount: customers.length }
    } else {
      return { success: false, syncedCount: 0, error: result.error }
    }
  } catch (error) {
    return { 
      success: false, 
      syncedCount: 0, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }
  }
}

function transformGA4ToCustomer(ga4Record: any): CustomerProfile {
  // This would transform GA4 data structure to CustomerProfile
  // Implementation depends on actual GA4 data format
  return {
    id: ga4Record.user_id || ga4Record.client_id,
    email: ga4Record.email || `user_${ga4Record.client_id}@unknown.com`,
    name: ga4Record.user_name,
    
    rfm: {
      recency: 3, // Calculate from ga4Record
      frequency: 2, // Calculate from ga4Record  
      monetary: 2  // Calculate from ga4Record
    },
    
    archetype: {
      type: 'new_customer',
      label: 'Nuevo Cliente',
      description: 'Cliente reciente',
      emailStrategy: ['welcome_series'],
      priority: 'medium'
    },
    
    occasionPattern: {
      type: 'exploracion',
      avgTicket: ga4Record.avg_revenue || 100,
      frequency: 'medium',
      triggers: ['new_dishes']
    },
    
    sources: [{
      customerId: ga4Record.user_id,
      source: ga4Record.source || 'direct',
      firstTouchDate: new Date(ga4Record.first_visit_date),
      lastTouchDate: new Date(ga4Record.last_visit_date),
      totalInteractions: ga4Record.session_count || 1,
      attributionWeight: 1.0
    }],
    
    journey: [],
    totalVisits: ga4Record.session_count || 1,
    totalSpent: ga4Record.total_revenue || 0,
    avgTicket: ga4Record.avg_revenue || 0,
    daysSinceLastVisit: Math.floor((Date.now() - new Date(ga4Record.last_visit_date).getTime()) / (1000 * 60 * 60 * 24)),
    preferredDayOfWeek: ga4Record.preferred_day || 'unknown',
    preferredTime: ga4Record.preferred_time || 'unknown',
    
    emailEngagement: {
      opens: 0,
      clicks: 0,
      unsubscribed: false
    },
    
    createdAt: new Date(ga4Record.first_visit_date),
    updatedAt: new Date(),
    tags: [ga4Record.source || 'unknown_source']
  }
}