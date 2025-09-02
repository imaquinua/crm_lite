// Decision Tree Engine for Email Automation

import { CustomerProfile, DecisionTreeNode, EmailAction, CustomerArchetype } from '../types/customer'

export class DecisionTreeEngine {
  
  /**
   * Evaluate a decision tree against a customer profile
   */
  static evaluate(customer: CustomerProfile, tree: DecisionTreeNode): EmailAction | null {
    return this.evaluateNode(customer, tree)
  }

  private static evaluateNode(customer: CustomerProfile, node: DecisionTreeNode): EmailAction | null {
    // Check if current node condition is met
    if (!this.evaluateCondition(customer, node)) {
      return null
    }

    // If this node has an action and no children, return the action
    if (node.action && (!node.children || node.children.length === 0)) {
      return node.action
    }

    // If this node has children, evaluate them
    if (node.children) {
      for (const child of node.children) {
        const result = this.evaluateNode(customer, child)
        if (result) {
          return result
        }
      }
    }

    // If no children matched but this node has an action, return it
    return node.action || null
  }

  private static evaluateCondition(customer: CustomerProfile, node: DecisionTreeNode): boolean {
    const value = this.getFieldValue(customer, node.field)
    const targetValue = node.value

    switch (node.operator) {
      case '=':
        return value === targetValue
      case '>':
        return Number(value) > Number(targetValue)
      case '<':
        return Number(value) < Number(targetValue)
      case '>=':
        return Number(value) >= Number(targetValue)
      case '<=':
        return Number(value) <= Number(targetValue)
      case 'contains':
        return String(value).toLowerCase().includes(String(targetValue).toLowerCase())
      case 'in':
        return Array.isArray(targetValue) ? targetValue.includes(value) : false
      default:
        return false
    }
  }

  private static getFieldValue(customer: CustomerProfile, field: string): any {
    // Handle nested fields like 'rfm.recency' or 'archetype.type'
    const parts = field.split('.')
    let value: any = customer

    for (const part of parts) {
      if (value && typeof value === 'object' && part in value) {
        value = value[part]
      } else {
        return undefined
      }
    }

    return value
  }
}

// Predefined Decision Trees for Restaurant Email Automation
export const EMAIL_DECISION_TREES = {

  // New Customer Welcome Flow
  newCustomerFlow: {
    condition: 'New Customer Classification',
    field: 'archetype.type', 
    operator: '=' as const,
    value: 'new_customer',
    children: [
      {
        condition: 'High Value First Visit',
        field: 'avgTicket',
        operator: '>=' as const,
        value: 120,
        action: {
          type: 'add_to_sequence' as const,
          sequenceId: 'welcome_vip',
          tags: ['high_value_new']
        }
      },
      {
        condition: 'Standard First Visit', 
        field: 'avgTicket',
        operator: '<' as const,
        value: 120,
        action: {
          type: 'add_to_sequence' as const,
          sequenceId: 'welcome_standard', 
          tags: ['standard_new']
        }
      }
    ]
  } as DecisionTreeNode,

  // At Risk Customer Recovery
  atRiskFlow: {
    condition: 'At Risk Classification',
    field: 'archetype.type',
    operator: '=' as const, 
    value: 'at_risk',
    children: [
      {
        condition: 'High Historical Value',
        field: 'totalSpent',
        operator: '>=' as const,
        value: 1000,
        action: {
          type: 'send_campaign' as const,
          campaignId: 'winback_premium',
          tags: ['winback_high_value']
        }
      },
      {
        condition: 'Long Time Since Visit',
        field: 'daysSinceLastVisit', 
        operator: '>' as const,
        value: 60,
        action: {
          type: 'send_campaign' as const,
          campaignId: 'winback_standard',
          tags: ['winback_long_absence']
        }
      },
      {
        condition: 'Recent But Decreasing',
        field: 'daysSinceLastVisit',
        operator: '<=' as const,
        value: 30,
        action: {
          type: 'send_campaign' as const,
          campaignId: 'gentle_reminder',
          tags: ['gentle_winback']
        }
      }
    ]
  } as DecisionTreeNode,

  // Loyalty Program Targeting
  loyaltyFlow: {
    condition: 'Loyalty Candidates',
    field: 'archetype.type',
    operator: 'in' as const,
    value: ['loyal', 'champion', 'potential_loyalist'],
    children: [
      {
        condition: 'High Frequency Visitor',
        field: 'totalVisits',
        operator: '>=' as const,
        value: 10,
        action: {
          type: 'add_to_sequence' as const,
          sequenceId: 'loyalty_program',
          tags: ['loyalty_eligible']
        }
      },
      {
        condition: 'Birthday Month',
        field: 'tags',
        operator: 'contains' as const,
        value: 'birthday_this_month',
        action: {
          type: 'send_campaign' as const,
          campaignId: 'birthday_special',
          tags: ['birthday_campaign']
        }
      }
    ]
  } as DecisionTreeNode,

  // Occasion-Based Targeting
  occasionFlow: {
    condition: 'Occasion Pattern Targeting',
    field: 'occasionPattern.type',
    operator: '=' as const,
    value: 'celebracion',
    children: [
      {
        condition: 'Celebration Customer with Groups',
        field: 'tags',
        operator: 'contains' as const,
        value: 'group_reservations',
        action: {
          type: 'send_campaign' as const,
          campaignId: 'group_celebration_packages',
          tags: ['celebration_groups']
        }
      },
      {
        condition: 'Anniversary Approaching',
        field: 'tags', 
        operator: 'contains' as const,
        value: 'anniversary_soon',
        action: {
          type: 'send_campaign' as const,
          campaignId: 'anniversary_dinner',
          tags: ['anniversary_campaign']
        }
      }
    ]
  } as DecisionTreeNode,

  // Re-engagement Flow
  reengagementFlow: {
    condition: 'Hibernating Customers',
    field: 'archetype.type',
    operator: '=' as const,
    value: 'hibernating',
    children: [
      {
        condition: 'Former Champion',
        field: 'tags',
        operator: 'contains' as const,
        value: 'former_champion',
        action: {
          type: 'add_to_sequence' as const,
          sequenceId: 'reactivation_vip',
          tags: ['reactivation_priority']
        }
      },
      {
        condition: 'Long Hibernation',
        field: 'daysSinceLastVisit',
        operator: '>' as const,
        value: 180,
        action: {
          type: 'send_campaign' as const,
          campaignId: 'final_goodbye',
          tags: ['final_attempt']
        }
      },
      {
        condition: 'Recent Hibernation',
        field: 'daysSinceLastVisit',
        operator: '<=' as const,
        value: 90,
        action: {
          type: 'send_campaign' as const,
          campaignId: 'we_miss_you',
          tags: ['gentle_reactivation']
        }
      }
    ]
  } as DecisionTreeNode
}

// Email Sequence Definitions
export const EMAIL_SEQUENCES = {
  welcome_vip: {
    name: 'Welcome VIP Series',
    emails: [
      { delay: 0, template: 'welcome_vip_1', subject: '¡Bienvenido a nuestra familia VIP!' },
      { delay: 3, template: 'welcome_vip_2', subject: 'Tu segunda visita nos espera 🍽️' },
      { delay: 7, template: 'welcome_vip_3', subject: 'Conoce nuestros platos signature' }
    ]
  },
  
  welcome_standard: {
    name: 'Welcome Standard Series',
    emails: [
      { delay: 0, template: 'welcome_std_1', subject: '¡Gracias por visitarnos!' },
      { delay: 5, template: 'welcome_std_2', subject: '15% off en tu próxima visita' },
      { delay: 14, template: 'welcome_std_3', subject: 'Descubre nuestro menú completo' }
    ]
  },

  loyalty_program: {
    name: 'Loyalty Program Onboarding',
    emails: [
      { delay: 0, template: 'loyalty_intro', subject: '🎉 ¡Bienvenido al Club de Sabores!' },
      { delay: 7, template: 'loyalty_benefits', subject: 'Todos tus beneficios como miembro' },
      { delay: 30, template: 'loyalty_milestone', subject: '¡Alcanzaste tu primer hito!' }
    ]
  },

  reactivation_vip: {
    name: 'VIP Reactivation Series', 
    emails: [
      { delay: 0, template: 'miss_you_vip', subject: 'Tu mesa favorita te extraña...' },
      { delay: 7, template: 'exclusive_offer', subject: 'Oferta exclusiva solo para ti' },
      { delay: 14, template: 'personal_invite', subject: 'El chef quiere invitarte personalmente' }
    ]
  }
}

// Campaign Templates
export const EMAIL_CAMPAIGNS = {
  winback_premium: {
    name: 'Premium Win-Back Campaign',
    subject: 'Tu experiencia VIP te está esperando',
    template: 'winback_premium',
    discount: 25
  },

  winback_standard: {
    name: 'Standard Win-Back Campaign', 
    subject: '¿Nos extrañas? Nosotros a ti sí 💫',
    template: 'winback_standard',
    discount: 15
  },

  birthday_special: {
    name: 'Birthday Special Campaign',
    subject: '🎂 ¡Feliz cumpleaños! Tu mesa especial te espera',
    template: 'birthday_celebration',
    freeItem: 'dessert'
  },

  new_menu_announcement: {
    name: 'New Menu Launch',
    subject: '🍽️ Nuevos sabores que debes probar',
    template: 'menu_launch'
  },

  group_celebration_packages: {
    name: 'Group Celebration Packages',
    subject: 'Celebra en grande con nuestros paquetes grupales',
    template: 'group_packages'
  }
}

// Utility Functions
export function shouldTriggerAutomation(
  customer: CustomerProfile, 
  trigger: 'new_visit' | 'no_visit' | 'birthday' | 'anniversary' | 'high_spend'
): DecisionTreeNode | null {
  
  switch (trigger) {
    case 'new_visit':
      if (customer.archetype.type === 'new_customer') {
        return EMAIL_DECISION_TREES.newCustomerFlow
      }
      break
      
    case 'no_visit':
      if (customer.daysSinceLastVisit > 30) {
        if (customer.archetype.type === 'at_risk') {
          return EMAIL_DECISION_TREES.atRiskFlow
        }
        if (customer.archetype.type === 'hibernating') {
          return EMAIL_DECISION_TREES.reengagementFlow
        }
      }
      break
      
    case 'birthday':
      if (customer.tags.includes('birthday_this_month')) {
        return EMAIL_DECISION_TREES.loyaltyFlow
      }
      break
      
    case 'high_spend':
      if (customer.archetype.priority === 'high') {
        return EMAIL_DECISION_TREES.loyaltyFlow
      }
      break
  }
  
  return null
}

export function executeEmailAction(action: EmailAction, customer: CustomerProfile): Promise<boolean> {
  // This would integrate with Mailchimp API
  console.log(`Executing email action for customer ${customer.id}:`, action)
  
  switch (action.type) {
    case 'send_campaign':
      return sendCampaign(action.campaignId!, customer)
    case 'add_to_sequence':
      return addToSequence(action.sequenceId!, customer) 
    case 'tag_customer':
      return tagCustomer(action.tags!, customer)
    case 'delay':
      return delay(action.delayHours!)
    default:
      return Promise.resolve(false)
  }
}

// Mock implementations - replace with actual Mailchimp API calls
async function sendCampaign(campaignId: string, customer: CustomerProfile): Promise<boolean> {
  // TODO: Integrate with Mailchimp API
  console.log(`Sending campaign ${campaignId} to ${customer.email}`)
  return true
}

async function addToSequence(sequenceId: string, customer: CustomerProfile): Promise<boolean> {
  // TODO: Integrate with Mailchimp automation sequences
  console.log(`Adding ${customer.email} to sequence ${sequenceId}`)
  return true
}

async function tagCustomer(tags: string[], customer: CustomerProfile): Promise<boolean> {
  // TODO: Add tags to customer in Mailchimp
  console.log(`Adding tags ${tags.join(', ')} to ${customer.email}`)
  return true
}

async function delay(hours: number): Promise<boolean> {
  // TODO: Implement delay logic
  console.log(`Delaying action by ${hours} hours`)
  return true
}