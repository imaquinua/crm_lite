# Plan de Integración Mailchimp - CRM Lite Restaurantes

## 🎯 Objetivo
Conectar Mailchimp con el dashboard CRM para automatizar email marketing basado en arquetipos de clientes, análisis RFM y tracking de fuentes de audiencia.

## 👥 Sistema de Arquetipos de Cliente

### 1. Arquetipos Basados en RFM + Comportamiento

#### **Champions (R5-F5-M5)**
- **Perfil**: Clientes que visitaron recientemente, con alta frecuencia y alto gasto
- **Comportamiento**: Reservan regularmente, gastan en promedio alto, traen invitados
- **Email Strategy**: VIP rewards, early access, experiences exclusivas

#### **Loyal Customers (R4-F4-M3+)**
- **Perfil**: Clientes constantes con visitas regulares
- **Comportamiento**: Patrones predecibles, ocasiones especiales
- **Email Strategy**: Programas de fidelidad, invitaciones eventos

#### **Potential Loyalists (R5-F2-M3+)**
- **Perfil**: Clientes nuevos con buena primera impresión
- **Comportamiento**: Alta satisfacción inicial, potencial de crecimiento
- **Email Strategy**: Welcome series, segunda visita incentive

#### **New Customers (R5-F1-M1+)**
- **Perfil**: Primera visita o muy recientes
- **Comportamiento**: Explorando, evaluando experiencia
- **Email Strategy**: Welcome journey, feedback request, segunda visita

#### **At Risk (R2-F4-M3+)**
- **Perfil**: Clientes leales que no han visitado recientemente
- **Comportamiento**: Cambio de patrón, posible pérdida
- **Email Strategy**: Win-back campaigns, ofertas especiales

#### **Cannot Lose Them (R2-F5-M5)**
- **Perfil**: Mejores clientes históricos que están alejándose
- **Comportamiento**: Cambio crítico, máxima prioridad
- **Email Strategy**: Personal outreach, experiencias VIP

### 2. Arquetipos por Ocasión de Consumo

#### **Cotidiano** (Ticket: ~S/.86)
- **Características**: Comidas rápidas, menús del día, frecuencia alta
- **Triggers**: Horarios de almuerzo, días laborables
- **Emails**: Menús semanales, promociones lunch

#### **Exploración** (Ticket: ~S/.112) 
- **Características**: Probar platos nuevos, experiencias variadas
- **Triggers**: Nuevos menús, eventos temáticos
- **Emails**: Nuevos platos, degustaciones, eventos

#### **Celebración** (Ticket: ~S/.158)
- **Características**: Ocasiones especiales, grupos grandes
- **Triggers**: Fechas importantes, reservas grupales
- **Emails**: Paquetes celebración, fechas importantes

## 🌳 Árbol de Decisión para Email Automation

```
Cliente entra al sistema
│
├─ NUEVO CLIENTE (R5-F1)
│  ├─ Ticket Alto (M4-5) → Welcome VIP Series
│  ├─ Ticket Medio (M2-3) → Welcome Standard
│  └─ Ticket Bajo (M1) → Welcome + Incentivo
│
├─ CLIENTE ACTIVO (R4-5-F2+)
│  ├─ Patrón Cotidiano → Menús semanales + Lunch offers
│  ├─ Patrón Exploración → Nuevos platos + Eventos
│  ├─ Patrón Celebración → Fechas importantes + Paquetes
│  └─ Sin patrón claro → Segmentación general
│
├─ CLIENTE EN RIESGO (R2-3)
│  ├─ Alta valor histórico (M4-5) → Win-back premium
│  ├─ Medio valor (M2-3) → Win-back standard
│  └─ Bajo valor (M1) → Survey + incentivo básico
│
└─ CLIENTE PERDIDO (R1)
   ├─ Ex-loyal (F4-5) → Reactivation campaign
   └─ Otros → Removal consideration
```

## 📊 Tracking de Fuentes de Audiencia

### 1. Fuentes de Adquisición
```typescript
interface AudienceSource {
  customerId: string
  source: 'organic' | 'paid_social' | 'paid_search' | 'direct' | 'referral' | 'email'
  campaign?: string
  medium?: string
  firstTouchDate: Date
  lastTouchDate: Date
  totalInteractions: number
  conversionEvents: ConversionEvent[]
}
```

### 2. Attribution Model
- **First Touch**: Canal que trajo al cliente inicialmente
- **Last Touch**: Canal de la última conversión
- **Multi-Touch**: Contribución proporcional de cada canal
- **Email Attribution**: ROI específico de campañas Mailchimp

### 3. Customer Journey Mapping
```typescript
interface CustomerJourney {
  stages: {
    awareness: TouchPoint[]     // Primera exposición
    consideration: TouchPoint[] // Evaluación, comparación  
    decision: TouchPoint[]      // Reserva/visita
    retention: TouchPoint[]     // Email engagement
    advocacy: TouchPoint[]      // Referidos, reviews
  }
}
```

## 🔗 Integración Técnica Mailchimp

### 1. Arquitectura de Datos
```
GA4 → Dashboard → Mailchimp
 ↓      ↓          ↓
Fuentes RFM    Segments
        ↓          ↓
    Arquetipos → Email Campaigns
        ↓          ↓
  Decision Tree → Automation
```

### 2. Flujo de Sincronización
1. **GA4 → CRM**: Sessions, events, conversions
2. **CRM → RFM**: Cálculo automático arquetipos
3. **RFM → Mailchimp**: Sync segments y tags
4. **Mailchimp → Automation**: Trigger emails por archetype
5. **Results → Analytics**: ROI y performance tracking

### 3. API Endpoints Necesarios
```javascript
// Netlify Functions
POST /.netlify/functions/mailchimp-sync
POST /.netlify/functions/mailchimp-segment  
POST /.netlify/functions/mailchimp-campaign
GET  /.netlify/functions/mailchimp-analytics
```

## 🎬 Campañas de Email por Archetype

### Champions
- **Welcome Back**: "Tu mesa está lista"
- **Exclusive Preview**: Nuevos platos antes que otros
- **VIP Events**: Invitaciones especiales
- **Referral Program**: Incentivos por traer amigos

### Loyal Customers  
- **Seasonal Menus**: Actualizaciones regulares
- **Birthday/Anniversary**: Ofertas personalizadas
- **Loyalty Points**: Programa de puntos
- **Special Events**: Cenas temáticas

### Potential Loyalists
- **Second Visit**: Incentivo para regresar
- **Menu Discovery**: Platos recomendados
- **Feedback Request**: Experiencia primera visita
- **Social Proof**: Reviews otros clientes

### At Risk
- **We Miss You**: Mensaje personal
- **Special Comeback**: Descuento retorno
- **What Changed**: Survey satisfacción
- **New Menu**: Atraer con novedades

## 📈 KPIs y Métricas

### Email Performance
- Open Rate por archetype
- Click Rate por campaign type
- Conversion Rate email → reserva
- ROI por segmento

### Customer Lifecycle
- Time to Second Visit
- RFM Migration Rates
- Lifetime Value por archetype
- Churn Rate por segment

### Attribution
- Email-attributed reservations
- Multi-touch conversion paths
- Channel contribution analysis
- Campaign ROI comparison

## 🚀 Roadmap de Implementación

### Fase 1: Base (Semana 1-2)
- [ ] Mailchimp API connection
- [ ] Basic customer sync
- [ ] RFM segment creation
- [ ] Welcome automation

### Fase 2: Segmentation (Semana 3-4)
- [ ] Archetype classification
- [ ] Decision tree implementation
- [ ] Advanced automations
- [ ] A/B testing setup

### Fase 3: Analytics (Semana 5-6)
- [ ] Attribution tracking
- [ ] ROI measurement
- [ ] Performance dashboard
- [ ] Optimization loops

### Fase 4: Advanced (Semana 7-8)
- [ ] Predictive modeling
- [ ] Behavior triggers
- [ ] Cross-channel campaigns
- [ ] AI recommendations

Este plan establece una base sólida para convertir tu CRM dashboard en una herramienta completa de marketing automation centrada en el comportamiento del cliente restaurante. ¿Por dónde quieres que comencemos la implementación?