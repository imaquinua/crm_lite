// Restaurant types and archetypes from the business analysis

export interface RestaurantCategory {
  id: string
  name: string
  icon: string
  description: string
  characteristics: {
    frequencyPattern: 'high' | 'medium' | 'low'
    ticketRange: 'low' | 'medium' | 'high' | 'very_high'
    experience: string
  }
  criticalSignals: string[]
  examples: string[]
}

export interface CustomerArchetypeDetailed {
  id: string
  name: string
  categoryId: string
  description: string
  rfmProfile: {
    recency: string
    frequency: string
    monetary: string
  }
  criticalAlerts: {
    condition: string
    threshold: string
    message: string
  }[]
  recommendedFields: string[]
  emailStrategy: string[]
}

// Restaurant Categories from the analysis
export const RESTAURANT_CATEGORIES: Record<string, RestaurantCategory> = {
  fine_dining: {
    id: 'fine_dining',
    name: '🍽️ Fine Dining / Lujo',
    icon: '👑',
    description: 'Restaurantes de alta cocina con experiencias rituales',
    characteristics: {
      frequencyPattern: 'low',
      ticketRange: 'very_high',
      experience: 'Visitas 1-3 veces al año, experiencias de celebración'
    },
    criticalSignals: ['Recency baja pero aceptable', 'Monetary muy alta'],
    examples: ['Central', 'Maido', 'Astrid y Gastón']
  },
  
  tourist_iconic: {
    id: 'tourist_iconic',
    name: '🌍 Turístico / Iconos',
    icon: '🗺️',
    description: 'Destinos obligados para visitantes',
    characteristics: {
      frequencyPattern: 'low',
      ticketRange: 'high',
      experience: 'Clientes de paso, dependencia de reviews'
    },
    criticalSignals: ['NPS', 'CSAT', 'Reviews TripAdvisor/Google'],
    examples: ['La Rosa Náutica', 'Panchita', 'La Mar Cevichería']
  },
  
  trendy_top50: {
    id: 'trendy_top50',
    name: '🏆 Tendencia / 50 Best',
    icon: '⭐',
    description: 'Restaurantes de vanguardia y reconocimiento internacional',
    characteristics: {
      frequencyPattern: 'medium',
      ticketRange: 'high',
      experience: 'Público foodie, sensible a menús de temporada'
    },
    criticalSignals: ['Recency vinculada a lanzamientos', 'Cobertura mediática'],
    examples: ['Kjolle', 'Mérito']
  },
  
  neighborhood_cafe: {
    id: 'neighborhood_cafe',
    name: '☕ Cafés de Barrio',
    icon: '☕',
    description: 'Espacios de comunidad con alta frecuencia',
    characteristics: {
      frequencyPattern: 'high',
      ticketRange: 'low',
      experience: '2-4 veces al mes, experiencia cotidiana'
    },
    criticalSignals: ['Caída rápida de Recency = alerta fuerte', 'Frequency es clave'],
    examples: ['La Bodega Verde', 'Tostaduría Bisetti', 'Colonia & Co.']
  },
  
  cafe_bar_social: {
    id: 'cafe_bar_social',
    name: '🍷 Café-Bar / Social',
    icon: '🥂',
    description: 'Puntos de encuentro social con cócteles',
    characteristics: {
      frequencyPattern: 'medium',
      ticketRange: 'medium',
      experience: 'Punto de encuentro, mayor ticket por cócteles'
    },
    criticalSignals: ['Frequency vinculada a grupos', 'Monetary escala con compañía'],
    examples: ['Café de la Paz', 'Neira Café Lab', 'Pan Sal Aire']
  },
  
  casual_everyday: {
    id: 'casual_everyday',
    name: '🍛 Casual / Cotidianos',
    icon: '🍽️',
    description: 'Alimentación diaria con alta frecuencia',
    characteristics: {
      frequencyPattern: 'high',
      ticketRange: 'medium',
      experience: 'Alta frecuencia, almuerzo y delivery'
    },
    criticalSignals: ['Abandono rápido si Recency baja', 'Cross-sell a delivery'],
    examples: ['La Lucha Sanguchería', 'Pardos Chicken', 'Tanta']
  },
  
  specialized_thematic: {
    id: 'specialized_thematic',
    name: '🍲 Especializados / Temáticos',
    icon: '🎭',
    description: 'Restaurantes de nicho con público leal',
    characteristics: {
      frequencyPattern: 'medium',
      ticketRange: 'medium',
      experience: 'Frecuencia según ocasión, público leal'
    },
    criticalSignals: ['Recurrencia según ocasión', 'Festividades temáticas'],
    examples: ['IK Restaurante', 'El Bodegón']
  }
}

// Detailed Customer Archetypes by Category
export const CUSTOMER_ARCHETYPES_DETAILED: Record<string, CustomerArchetypeDetailed[]> = {
  fine_dining: [
    {
      id: 'celebrador_premium',
      name: 'Celebrador Premium',
      categoryId: 'fine_dining',
      description: 'Cliente que busca experiencias únicas para celebraciones importantes',
      rfmProfile: {
        recency: 'Anual (1-12 meses)',
        frequency: 'Baja (1-3 veces/año)',
        monetary: 'Muy alta (>S/.300/visita)'
      },
      criticalAlerts: [
        {
          condition: '>12 meses sin reserva',
          threshold: '365 días',
          message: 'Celebremos juntos de nuevo. Tenemos una experiencia especial para ti.'
        }
      ],
      recommendedFields: [
        'Motivo de visita (celebración)',
        'Compañía (pareja, familia)',
        'Preferencia de experiencia'
      ],
      emailStrategy: ['experiencias_exclusivas', 'early_access', 'celebraciones_personalizadas']
    },
    {
      id: 'foodie_global',
      name: 'Foodie Global',
      categoryId: 'fine_dining',
      description: 'Conocedor gastronómico sensible a lanzamientos y novedades',
      rfmProfile: {
        recency: 'Ligada a lanzamientos',
        frequency: 'Baja-Media (2-4 veces/año)',
        monetary: 'Alta (>S/.250/visita)'
      },
      criticalAlerts: [
        {
          condition: 'No viene en temporada de menú nuevo',
          threshold: '90 días desde lanzamiento',
          message: 'Hay nuevas creaciones esperándote. ¿Reservamos tu mesa?'
        }
      ],
      recommendedFields: [
        '¿Cómo se enteró? (medios, 50 Best, redes)',
        'Interés en menús de temporada'
      ],
      emailStrategy: ['nuevos_menus', 'chef_specials', 'eventos_gastronomicos']
    },
    {
      id: 'corporate_host',
      name: 'Corporate Host',
      categoryId: 'fine_dining',
      description: 'Profesional que organiza cenas de negocios',
      rfmProfile: {
        recency: 'Variable según necesidades',
        frequency: 'Baja (1-3 veces/año)',
        monetary: 'Muy alta (grupos grandes)'
      },
      criticalAlerts: [
        {
          condition: '>12 meses sin reservar',
          threshold: '365 días',
          message: 'Haz que tu próxima reunión de negocios sea memorable.'
        }
      ],
      recommendedFields: [
        'Motivo (cena de negocios)',
        'Número de personas',
        'Facturación a empresa'
      ],
      emailStrategy: ['corporate_packages', 'business_events', 'group_experiences']
    }
  ],

  tourist_iconic: [
    {
      id: 'viajero_paso',
      name: 'Viajero de Paso',
      categoryId: 'tourist_iconic',
      description: 'Turista que visita una sola vez durante su estancia',
      rfmProfile: {
        recency: 'Variable',
        frequency: '1 vez',
        monetary: 'Media-Alta'
      },
      criticalAlerts: [
        {
          condition: 'No regresa en 12 meses',
          threshold: '365 días',
          message: 'En tu próxima visita a Lima, tenemos nuevas sorpresas.'
        }
      ],
      recommendedFields: [
        'Origen (local/turista)',
        'País de procedencia',
        'Motivo (visita turística)'
      ],
      emailStrategy: ['return_visit', 'new_experiences', 'seasonal_offers']
    },
    {
      id: 'local_anfitrion',
      name: 'Local Anfitrión',
      categoryId: 'tourist_iconic',
      description: 'Local que trae invitados de fuera de la ciudad',
      rfmProfile: {
        recency: 'Según visitas de invitados',
        frequency: 'Media (3-6 veces/año)',
        monetary: 'Alta con grupos'
      },
      criticalAlerts: [
        {
          condition: '>6 meses sin reserva',
          threshold: '180 días',
          message: '¿Nuevos invitados en la ciudad? Hagamos que brillen con nosotros.'
        }
      ],
      recommendedFields: [
        'Motivo (traer invitados)',
        'Compañía',
        'Nacionalidad de acompañantes'
      ],
      emailStrategy: ['host_packages', 'group_experiences', 'guest_specials']
    }
  ],

  neighborhood_cafe: [
    {
      id: 'habitual',
      name: 'Habitual',
      categoryId: 'neighborhood_cafe',
      description: 'Cliente de rutina diaria con alta frecuencia',
      rfmProfile: {
        recency: 'Semanal',
        frequency: 'Muy alta (8-20 veces/mes)',
        monetary: 'Baja-Media'
      },
      criticalAlerts: [
        {
          condition: '>30 días sin venir',
          threshold: '30 días',
          message: 'Tu café de siempre te espera, ¿nos vemos esta semana?'
        }
      ],
      recommendedFields: [
        'Motivo (rutina, trabajo)',
        'Hora habitual de visita'
      ],
      emailStrategy: ['rutina_diaria', 'ofertas_frecuencia', 'loyalty_rewards']
    },
    {
      id: 'work_from_cafe',
      name: 'Work-from-Café',
      categoryId: 'neighborhood_cafe',
      description: 'Profesional que usa el café como oficina',
      rfmProfile: {
        recency: 'Semanal',
        frequency: 'Alta (10-15 veces/mes)',
        monetary: 'Media (largas estancias)'
      },
      criticalAlerts: [
        {
          condition: 'Caída >30% en visitas',
          threshold: '30% reducción mensual',
          message: 'Tu spot de productividad está listo con café recién tostado.'
        }
      ],
      recommendedFields: [
        'Motivo (trabajo/estudio)',
        'Horas de permanencia',
        'Preferencia de mesa'
      ],
      emailStrategy: ['workspace_offers', 'productivity_packages', 'wifi_specials']
    },
    {
      id: 'vecino_leal',
      name: 'Vecino Leal',
      categoryId: 'neighborhood_cafe',
      description: 'Residente del barrio con conexión emocional',
      rfmProfile: {
        recency: 'Quincenal',
        frequency: 'Alta (6-12 veces/mes)',
        monetary: 'Media'
      },
      criticalAlerts: [
        {
          condition: '>2 meses sin venir',
          threshold: '60 días',
          message: 'El barrio se siente vacío sin ti, ¿volvemos a la rutina?'
        }
      ],
      recommendedFields: [
        'Dirección/barrio',
        'Motivo de visita',
        'Mesa preferida'
      ],
      emailStrategy: ['community_events', 'neighbor_specials', 'local_news']
    }
  ],

  casual_everyday: [
    {
      id: 'comensal_diario',
      name: 'Comensal Diario',
      categoryId: 'casual_everyday',
      description: 'Cliente que almuerza regularmente',
      rfmProfile: {
        recency: 'Diaria/Semanal',
        frequency: 'Muy alta (15-25 veces/mes)',
        monetary: 'Baja-Media'
      },
      criticalAlerts: [
        {
          condition: '7 días sin visita',
          threshold: '7 días',
          message: 'Hace rato no te vemos, ven por tu plato favorito.'
        }
      ],
      recommendedFields: [
        'Motivo (almuerzo rápido)',
        'Horario',
        'Preferencia de plato'
      ],
      emailStrategy: ['menu_diario', 'lunch_specials', 'quick_service']
    },
    {
      id: 'practico',
      name: 'Práctico',
      categoryId: 'casual_everyday',
      description: 'Cliente orientado a conveniencia y delivery',
      rfmProfile: {
        recency: 'Semanal',
        frequency: 'Alta (8-15 veces/mes)',
        monetary: 'Baja-Media'
      },
      criticalAlerts: [
        {
          condition: 'Sin pedidos en 14 días',
          threshold: '14 días',
          message: 'Te lo llevamos donde estés, sin complicaciones.'
        }
      ],
      recommendedFields: [
        'Motivo (delivery/take out)',
        'Dirección',
        'Canal favorito'
      ],
      emailStrategy: ['delivery_offers', 'quick_orders', 'convenience_packages']
    }
  ]
}

// Utility functions
export function getArchetypesByCategory(categoryId: string): CustomerArchetypeDetailed[] {
  return CUSTOMER_ARCHETYPES_DETAILED[categoryId] || []
}

export function getAllArchetypes(): CustomerArchetypeDetailed[] {
  return Object.values(CUSTOMER_ARCHETYPES_DETAILED).flat()
}

export function getArchetypeById(id: string): CustomerArchetypeDetailed | undefined {
  return getAllArchetypes().find(archetype => archetype.id === id)
}

export function getCategoryById(id: string): RestaurantCategory | undefined {
  return RESTAURANT_CATEGORIES[id]
}