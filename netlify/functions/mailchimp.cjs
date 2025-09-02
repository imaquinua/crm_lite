// Netlify Function: Mailchimp API Proxy
// Handles all Mailchimp API operations for customer segmentation and email automation
// Requires env vars: MAILCHIMP_API_KEY, MAILCHIMP_SERVER_PREFIX, MAILCHIMP_LIST_ID

const crypto = require('crypto')

exports.handler = async function(event, context) {
  // CORS Headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Content-Type': 'application/json'
  }

  // Handle preflight requests
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' }
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method Not Allowed' }) }
  }

  try {
    // Environment variables
    const apiKey = process.env.MAILCHIMP_API_KEY
    const serverPrefix = process.env.MAILCHIMP_SERVER_PREFIX || 'us19'
    const listId = process.env.MAILCHIMP_LIST_ID
    
    if (!apiKey || !listId) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ 
          error: 'Missing Mailchimp configuration. Set MAILCHIMP_API_KEY and MAILCHIMP_LIST_ID' 
        })
      }
    }

    // Parse request
    const body = JSON.parse(event.body || '{}')
    const { action } = body

    // Mailchimp API base URL
    const baseUrl = `https://${serverPrefix}.api.mailchimp.com/3.0`
    const authHeader = `Basic ${Buffer.from(`anystring:${apiKey}`).toString('base64')}`

    // Route to appropriate handler
    switch (action) {
      case 'upsert_contact':
        return await handleUpsertContact(baseUrl, authHeader, listId, body.contact, headers)
      
      case 'batch_upsert':
        return await handleBatchUpsert(baseUrl, authHeader, listId, body.contacts, headers)
      
      case 'create_segments':
        return await handleCreateSegments(baseUrl, authHeader, listId, body.segments, headers)
      
      case 'create_campaign':
        return await handleCreateCampaign(baseUrl, authHeader, listId, body.campaign, headers)
      
      case 'create_automation':
        return await handleCreateAutomation(baseUrl, authHeader, listId, body.automation, headers)
      
      case 'get_campaign_stats':
        return await handleGetCampaignStats(baseUrl, authHeader, body.campaign_id, headers)
      
      case 'get_list_analytics':
        return await handleGetListAnalytics(baseUrl, authHeader, listId, headers)
      
      case 'trigger_automation':
        return await handleTriggerAutomation(baseUrl, authHeader, body.workflow_id, body.email, headers)
      
      default:
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: `Unknown action: ${action}` })
        }
    }

  } catch (error) {
    console.error('Mailchimp API Error:', error)
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ 
        error: 'Internal server error', 
        details: process.env.NODE_ENV === 'development' ? error.message : undefined 
      })
    }
  }
}

// ===== CONTACT MANAGEMENT =====

async function handleUpsertContact(baseUrl, authHeader, listId, contact, headers) {
  try {
    // Generate subscriber hash for upsert
    const subscriberHash = crypto.createHash('md5').update(contact.email_address.toLowerCase()).digest('hex')
    
    const response = await fetch(`${baseUrl}/lists/${listId}/members/${subscriberHash}`, {
      method: 'PUT',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email_address: contact.email_address,
        status_if_new: contact.status || 'subscribed',
        status: contact.status || 'subscribed',
        merge_fields: contact.merge_fields || {},
        tags: contact.tags || [],
        location: contact.location
      })
    })

    const data = await response.json()
    
    if (!response.ok) {
      throw new Error(`Mailchimp API error: ${data.title} - ${data.detail}`)
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ 
        success: true, 
        id: data.id,
        email: data.email_address,
        status: data.status
      })
    }
  } catch (error) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: error.message })
    }
  }
}

async function handleBatchUpsert(baseUrl, authHeader, listId, contacts, headers) {
  try {
    // Prepare batch operations
    const operations = contacts.map(contact => {
      const subscriberHash = crypto.createHash('md5').update(contact.email_address.toLowerCase()).digest('hex')
      return {
        method: 'PUT',
        path: `/lists/${listId}/members/${subscriberHash}`,
        body: JSON.stringify({
          email_address: contact.email_address,
          status_if_new: contact.status || 'subscribed',
          status: contact.status || 'subscribed', 
          merge_fields: contact.merge_fields || {},
          tags: contact.tags || [],
          location: contact.location
        })
      }
    })

    const response = await fetch(`${baseUrl}/batches`, {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ operations })
    })

    const data = await response.json()
    
    if (!response.ok) {
      throw new Error(`Mailchimp batch API error: ${data.title} - ${data.detail}`)
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ 
        success: true, 
        batch_id: data.id,
        total_operations: data.total_operations,
        status: data.status
      })
    }
  } catch (error) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: error.message })
    }
  }
}

// ===== SEGMENTATION =====

async function handleCreateSegments(baseUrl, authHeader, listId, segments, headers) {
  try {
    const results = []
    
    for (const segment of segments) {
      const response = await fetch(`${baseUrl}/lists/${listId}/segments`, {
        method: 'POST',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: segment.name,
          type: segment.type,
          options: segment.options
        })
      })

      const data = await response.json()
      
      if (response.ok) {
        results.push({ success: true, id: data.id, name: data.name })
      } else {
        results.push({ success: false, name: segment.name, error: data.detail })
      }
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, segments: results })
    }
  } catch (error) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: error.message })
    }
  }
}

// ===== CAMPAIGNS =====

async function handleCreateCampaign(baseUrl, authHeader, listId, campaign, headers) {
  try {
    // Create campaign
    const campaignData = {
      type: campaign.type,
      recipients: {
        list_id: listId,
        ...campaign.recipients
      },
      settings: campaign.settings
    }

    const response = await fetch(`${baseUrl}/campaigns`, {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(campaignData)
    })

    const data = await response.json()
    
    if (!response.ok) {
      throw new Error(`Campaign creation error: ${data.title} - ${data.detail}`)
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ 
        success: true, 
        id: data.id,
        web_id: data.web_id,
        status: data.status,
        create_time: data.create_time
      })
    }
  } catch (error) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: error.message })
    }
  }
}

// ===== AUTOMATIONS =====

async function handleCreateAutomation(baseUrl, authHeader, listId, automation, headers) {
  try {
    const automationData = {
      recipients: {
        list_id: listId,
        ...automation.recipients
      },
      settings: automation.settings,
      trigger_settings: automation.trigger_settings
    }

    const response = await fetch(`${baseUrl}/automations`, {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(automationData)
    })

    const data = await response.json()
    
    if (!response.ok) {
      throw new Error(`Automation creation error: ${data.title} - ${data.detail}`)
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ 
        success: true, 
        id: data.id,
        status: data.status,
        create_time: data.create_time
      })
    }
  } catch (error) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: error.message })
    }
  }
}

async function handleTriggerAutomation(baseUrl, authHeader, workflowId, email, headers) {
  try {
    const subscriberHash = crypto.createHash('md5').update(email.toLowerCase()).digest('hex')
    
    const response = await fetch(`${baseUrl}/automations/${workflowId}/emails/queue`, {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email_address: email
      })
    })

    const data = await response.json()
    
    if (!response.ok) {
      throw new Error(`Automation trigger error: ${data.title} - ${data.detail}`)
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ 
        success: true, 
        id: data.id,
        email_address: data.email_address,
        workflow_id: workflowId
      })
    }
  } catch (error) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: error.message })
    }
  }
}

// ===== ANALYTICS =====

async function handleGetCampaignStats(baseUrl, authHeader, campaignId, headers) {
  try {
    const response = await fetch(`${baseUrl}/reports/${campaignId}`, {
      method: 'GET',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json'
      }
    })

    const data = await response.json()
    
    if (!response.ok) {
      throw new Error(`Campaign stats error: ${data.title} - ${data.detail}`)
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ 
        success: true, 
        stats: {
          emails_sent: data.emails_sent,
          opens: data.opens,
          clicks: data.clicks,
          open_rate: data.open_rate,
          click_rate: data.click_rate,
          unsubscribed: data.unsubscribed,
          bounces: data.bounces
        }
      })
    }
  } catch (error) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: error.message })
    }
  }
}

async function handleGetListAnalytics(baseUrl, authHeader, listId, headers) {
  try {
    // Get list stats
    const listResponse = await fetch(`${baseUrl}/lists/${listId}`, {
      method: 'GET',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json'
      }
    })

    // Get recent activity
    const activityResponse = await fetch(`${baseUrl}/lists/${listId}/activity`, {
      method: 'GET',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json'
      }
    })

    const listData = await listResponse.json()
    const activityData = await activityResponse.json()
    
    if (!listResponse.ok) {
      throw new Error(`List analytics error: ${listData.title} - ${listData.detail}`)
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ 
        success: true, 
        analytics: {
          member_count: listData.stats.member_count,
          member_count_since_send: listData.stats.member_count_since_send,
          unsubscribe_count: listData.stats.unsubscribe_count,
          unsubscribe_count_since_send: listData.stats.unsubscribe_count_since_send,
          cleaned_count: listData.stats.cleaned_count,
          cleaned_count_since_send: listData.stats.cleaned_count_since_send,
          avg_open_rate: listData.stats.avg_open_rate,
          avg_click_rate: listData.stats.avg_click_rate,
          recent_activity: activityData.activity || []
        }
      })
    }
  } catch (error) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: error.message })
    }
  }
}

// ===== UTILITY FUNCTIONS =====

function sanitizeInput(input) {
  if (typeof input === 'string') {
    return input.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
                .replace(/[<>&"']/g, (char) => {
                  switch (char) {
                    case '<': return '&lt;'
                    case '>': return '&gt;'
                    case '&': return '&amp;'
                    case '"': return '&quot;'
                    case "'": return '&#x27;'
                    default: return char
                  }
                })
  }
  return input
}

function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

function logRequest(action, success, error) {
  const timestamp = new Date().toISOString()
  const logData = { 
    timestamp, 
    action, 
    success, 
    error: error ? error.message : null 
  }
  
  // In production, you might want to send this to a logging service
  console.log('Mailchimp API Log:', JSON.stringify(logData))
}