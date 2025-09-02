// GA4 to Mailchimp Data Pipeline
// Transforms GA4 analytics data into customer profiles and syncs to Mailchimp

import { fetchGa4Report, TrendPoint, ChannelPoint } from '../services/ga4'
import { mailchimpService, syncCustomersFromGA4 } from '../services/mailchimp'
import { CustomerProfile, calculateRFM, classifyArchetype, classifyOccasionPattern } from '../types/customer'
import { DecisionTreeEngine, EMAIL_DECISION_TREES, shouldTriggerAutomation } from './decisionTree'

export interface GA4CustomerData {
  user_id: string
  client_id: string
  email?: string
  user_name?: string
  first_visit_date: string
  last_visit_date: string
  session_count: number
  total_revenue: number
  avg_revenue: number
  source: 'organic' | 'paid_social' | 'paid_search' | 'direct' | 'referral' | 'email'
  medium?: string
  campaign?: string
  preferred_day?: string
  preferred_time?: string
  events: GA4Event[]
}

export interface GA4Event {
  event_name: string
  event_date: string
  event_value?: number
  event_params: Record<string, any>
}

export interface SyncResult {
  success: boolean
  processedCustomers: number
  syncedToMailchimp: number
  triggeredAutomations: number
  errors: string[]
}

export class GA4MailchimpPipeline {
  private maxCustomers: number = 1000
  private batchSize: number = 50

  /**
   * Main pipeline function - fetches GA4 data and syncs to Mailchimp
   */
  async syncGA4ToMailchimp(config: {
    propertyId: string
    startDate: string
    endDate: string
    eventName?: string
  }): Promise<SyncResult> {
    const result: SyncResult = {
      success: false,
      processedCustomers: 0,
      syncedToMailchimp: 0,
      triggeredAutomations: 0,
      errors: []
    }

    try {
      // Step 1: Fetch GA4 data
      console.log('🔄 Fetching GA4 data...')
      const ga4Data = await this.fetchGA4CustomerData(config)
      
      if (ga4Data.length === 0) {
        result.errors.push('No customer data found in GA4')
        return result
      }

      console.log(`📊 Found ${ga4Data.length} customers in GA4`)

      // Step 2: Transform to customer profiles
      console.log('🔄 Transforming GA4 data to customer profiles...')
      const customerProfiles = this.transformGA4ToCustomerProfiles(ga4Data)
      result.processedCustomers = customerProfiles.length

      // Step 3: Sync to Mailchimp in batches
      console.log('🔄 Syncing customers to Mailchimp...')
      const syncResult = await this.batchSyncToMailchimp(customerProfiles)
      result.syncedToMailchimp = syncResult.successCount
      result.errors.push(...syncResult.errors)

      // Step 4: Create/update segments in Mailchimp
      console.log('🔄 Creating archetype segments...')
      const segmentResult = await mailchimpService.createArchetypeSegments()
      if (!segmentResult.success && segmentResult.error) {
        result.errors.push(`Segment creation failed: ${segmentResult.error}`)
      }

      // Step 5: Trigger email automations
      console.log('🔄 Triggering email automations...')
      const automationResult = await this.triggerEmailAutomations(customerProfiles)
      result.triggeredAutomations = automationResult.triggeredCount
      result.errors.push(...automationResult.errors)

      result.success = result.errors.length === 0 || result.syncedToMailchimp > 0
      
      console.log('✅ GA4 to Mailchimp sync completed:', result)
      return result

    } catch (error) {
      result.errors.push(error instanceof Error ? error.message : 'Unknown error')
      console.error('❌ GA4 to Mailchimp sync failed:', error)
      return result
    }
  }

  /**
   * Fetch customer data from GA4 using existing service
   */
  private async fetchGA4CustomerData(config: {
    propertyId: string
    startDate: string
    endDate: string
    eventName?: string
  }): Promise<GA4CustomerData[]> {
    // This would use GA4 Reporting API to get detailed customer data
    // For now, we'll simulate the data structure
    
    const mockData: GA4CustomerData[] = [
      {
        user_id: 'user_123',
        client_id: '123456789.1234567890',
        email: 'customer1@email.com',
        user_name: 'Ana García',
        first_visit_date: '2024-06-15',
        last_visit_date: '2024-08-30',
        session_count: 8,
        total_revenue: 1240.50,
        avg_revenue: 155.06,
        source: 'organic',
        preferred_day: 'Friday',
        preferred_time: '19:30',
        events: [
          {
            event_name: 'reserve_submit',
            event_date: '2024-08-30',
            event_value: 155,
            event_params: { table_size: '2', occasion: 'date_night' }
          }
        ]
      },
      {
        user_id: 'user_456',
        client_id: '456789123.9876543210',
        email: 'customer2@email.com', 
        user_name: 'Carlos Mendoza',
        first_visit_date: '2024-07-20',
        last_visit_date: '2024-08-28',
        session_count: 3,
        total_revenue: 340.75,
        avg_revenue: 113.58,
        source: 'paid_social',
        campaign: 'summer_launch',
        preferred_day: 'Saturday',
        preferred_time: '20:00',
        events: [
          {
            event_name: 'reserve_submit',
            event_date: '2024-08-28',
            event_value: 113.58,
            event_params: { table_size: '4', occasion: 'celebration' }
          }
        ]
      }
    ]

    return mockData
  }

  /**
   * Transform GA4 raw data to CustomerProfile objects
   */
  private transformGA4ToCustomerProfiles(ga4Data: GA4CustomerData[]): CustomerProfile[] {
    return ga4Data.map(data => {
      const daysSinceLastVisit = Math.floor(
        (Date.now() - new Date(data.last_visit_date).getTime()) / (1000 * 60 * 60 * 24)
      )

      // Calculate RFM scores
      const rfm = calculateRFM(
        daysSinceLastVisit,
        data.session_count,
        data.total_revenue
      )

      // Classify archetype
      const archetype = classifyArchetype(rfm)

      // Classify occasion pattern
      const occasionPattern = classifyOccasionPattern(
        data.avg_revenue,
        data.session_count
      )

      // Create customer profile
      const customer: CustomerProfile = {
        id: data.user_id || data.client_id,
        email: data.email || `${data.client_id}@unknown.com`,
        name: data.user_name,
        
        rfm,
        archetype,
        occasionPattern,
        
        sources: [{
          customerId: data.user_id || data.client_id,
          source: data.source,
          campaign: data.campaign,
          medium: data.medium,
          firstTouchDate: new Date(data.first_visit_date),
          lastTouchDate: new Date(data.last_visit_date),
          totalInteractions: data.session_count,
          attributionWeight: 1.0
        }],
        
        journey: data.events.map(event => ({
          type: event.event_name === 'reserve_submit' ? 'reservation' : 'visit',
          date: new Date(event.event_date),
          value: event.event_value || 0,
          source: data.source,
          campaign: data.campaign
        })),
        
        totalVisits: data.session_count,
        totalSpent: data.total_revenue,
        avgTicket: data.avg_revenue,
        daysSinceLastVisit,
        preferredDayOfWeek: data.preferred_day || 'unknown',
        preferredTime: data.preferred_time || 'unknown',
        
        emailEngagement: {
          opens: 0,
          clicks: 0,
          unsubscribed: false
        },
        
        createdAt: new Date(data.first_visit_date),
        updatedAt: new Date(),
        tags: [
          data.source,
          archetype.type,
          occasionPattern.type,
          ...(data.campaign ? [data.campaign] : []),
          ...(daysSinceLastVisit <= 7 ? ['recent_visitor'] : []),
          ...(data.session_count >= 10 ? ['frequent_visitor'] : [])
        ]
      }

      return customer
    })
  }

  /**
   * Sync customers to Mailchimp in batches
   */
  private async batchSyncToMailchimp(customers: CustomerProfile[]): Promise<{
    successCount: number
    errors: string[]
  }> {
    const result = { successCount: 0, errors: [] as string[] }
    
    // Split into batches
    for (let i = 0; i < customers.length; i += this.batchSize) {
      const batch = customers.slice(i, i + this.batchSize)
      
      try {
        const batchResult = await mailchimpService.syncCustomersBatch(batch)
        
        if (batchResult.success) {
          result.successCount += batch.length
        } else {
          result.errors.push(`Batch ${Math.floor(i / this.batchSize) + 1} failed: ${batchResult.error}`)
        }
        
        // Small delay between batches to respect rate limits
        await new Promise(resolve => setTimeout(resolve, 500))
        
      } catch (error) {
        result.errors.push(`Batch sync error: ${error instanceof Error ? error.message : 'Unknown error'}`)
      }
    }
    
    return result
  }

  /**
   * Trigger email automations based on customer archetypes and behaviors
   */
  private async triggerEmailAutomations(customers: CustomerProfile[]): Promise<{
    triggeredCount: number
    errors: string[]
  }> {
    const result = { triggeredCount: 0, errors: [] as string[] }
    
    for (const customer of customers) {
      try {
        // Check if customer triggers any automations
        const triggers = [
          'new_visit' as const,
          'no_visit' as const, 
          'birthday' as const,
          'high_spend' as const
        ]

        for (const trigger of triggers) {
          const decisionTree = shouldTriggerAutomation(customer, trigger)
          
          if (decisionTree) {
            const action = DecisionTreeEngine.evaluate(customer, decisionTree)
            
            if (action) {
              console.log(`🎯 Triggering ${action.type} for customer ${customer.email}`)
              
              // Execute the email action (this would integrate with Mailchimp)
              // For now we just log it
              result.triggeredCount++
              
              // Add a small delay to avoid overwhelming the API
              await new Promise(resolve => setTimeout(resolve, 100))
            }
          }
        }
        
      } catch (error) {
        result.errors.push(`Automation trigger failed for ${customer.email}: ${error instanceof Error ? error.message : 'Unknown error'}`)
      }
    }
    
    return result
  }

  /**
   * Get pipeline status and metrics
   */
  async getPipelineMetrics(): Promise<{
    lastSync?: Date
    totalCustomers: number
    syncedToday: number
    activeAutomations: number
    emailsSent: number
  }> {
    try {
      // This would fetch real metrics from your database/API
      return {
        lastSync: new Date(),
        totalCustomers: 156,
        syncedToday: 12,
        activeAutomations: 5,
        emailsSent: 47
      }
    } catch (error) {
      console.error('Failed to fetch pipeline metrics:', error)
      return {
        totalCustomers: 0,
        syncedToday: 0,
        activeAutomations: 0,
        emailsSent: 0
      }
    }
  }
}

// Export singleton instance
export const ga4MailchimpPipeline = new GA4MailchimpPipeline()

// Utility function for easy integration
export async function syncGA4DataToMailchimp(config: {
  propertyId: string
  startDate: string
  endDate: string
  eventName?: string
}): Promise<SyncResult> {
  return ga4MailchimpPipeline.syncGA4ToMailchimp(config)
}

// Schedule automatic syncs (this would run on a server/cron job)
export function scheduleAutomaticSync(config: {
  propertyId: string
  eventName?: string
  intervalHours: number
}) {
  const intervalMs = config.intervalHours * 60 * 60 * 1000
  
  const runSync = async () => {
    const endDate = new Date()
    const startDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
    
    const syncConfig = {
      propertyId: config.propertyId,
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
      eventName: config.eventName
    }
    
    console.log('🔄 Running scheduled GA4 to Mailchimp sync...')
    const result = await ga4MailchimpPipeline.syncGA4ToMailchimp(syncConfig)
    
    if (result.success) {
      console.log('✅ Scheduled sync completed successfully')
    } else {
      console.error('❌ Scheduled sync failed:', result.errors)
    }
  }
  
  // Run immediately
  runSync()
  
  // Schedule recurring sync
  return setInterval(runSync, intervalMs)
}