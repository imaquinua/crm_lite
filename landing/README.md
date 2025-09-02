# CRM Lite - Landing Page

Una landing page de alta conversión diseñada específicamente para restaurantes, bares y hoteles que buscan transformar visitantes ocasionales en clientes leales mediante la metodología PAS-E.

## Características de Conversión

### 🎯 Estrategia Narrativa
- **Hero Section**: Estadística impactante (67% de clientes perdidos) que conecta emocionalmente
- **Problem-Solution-Outcome**: Estructura clara que guía al usuario desde el dolor hasta la solución
- **Social Proof**: Testimonios reales con métricas específicas de ROI
- **Urgency Elements**: Notificaciones de actividad reciente y garantías limitadas

### 📱 Funcionalidades Técnicas
- **WhatsApp Integration**: Botones dinámicos con mensajes personalizados
- **Form Handling**: Validación en tiempo real y envío asíncrono
- **Analytics Tracking**: Google Analytics 4 y Facebook Pixel integrados
- **Performance Monitoring**: Seguimiento de scroll depth y tiempos de carga
- **Mobile-First Design**: Totalmente responsivo con Progressive Enhancement

### 🎨 Elementos de Diseño
- **Dashboard Preview**: Mockup interactivo del producto real
- **Gradient Backgrounds**: Paleta de colores profesional y moderna
- **Micro-interactions**: Animaciones sutiles que mejoran la UX
- **Typography Hierarchy**: Jerarquía visual clara para fácil escaneo

## Configuración

### 1. WhatsApp
Edita el archivo `script.js` línea 3:
```javascript
const CONFIG = {
    whatsappNumber: '34900123456', // Cambia por tu número real
    // ...
};
```

### 2. Form Endpoint
Configura tu endpoint de formulario en `script.js` línea 4:
```javascript
const CONFIG = {
    formEndpoint: 'https://your-api.com/leads', // Tu API real
    // ...
};
```

### 3. Analytics (Opcional)
Agrega Google Analytics 4 al `<head>` de `index.html`:
```html
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

## Estructura de Archivos

```
landing/
├── index.html          # Landing page principal
├── styles.css          # Estilos responsivos y modernos
├── script.js           # Funcionalidad interactiva
└── README.md           # Esta documentación
```

## Elementos de Conversión Implementados

### 🔥 Above the Fold
- **Headline impactante**: "¿Tu Restaurante Pierde 67% de sus Clientes Después de la Primera Visita?"
- **Value Proposition**: Metodología PAS-E probada en +500 establecimientos
- **Social Proof**: Estadísticas de resultados (284% aumento en retención)
- **CTA Principal**: "Descubre Cómo Funciona (Gratis)"
- **CTA Secundario**: WhatsApp directo

### 📊 Proof Points
- **Case Study**: Antes/Después con métricas reales
- **Testimoniales**: 3 casos específicos con nombres y resultados
- **Dashboard Preview**: Visualización interactiva del producto
- **Metodología**: Explicación clara del framework PAS-E

### 🎯 Lead Capture
- **Form Optimizado**: 7 campos estratégicos para calificación
- **Progressive Profiling**: Campos adaptativos según tipo de negocio
- **Multi-CTA Strategy**: Formulario + WhatsApp + Teléfono
- **Guarantee**: "Resultados en 45 días o dinero de vuelta"

## Métricas de Conversión Esperadas

| Métrica | Objetivo | Notas |
|---------|----------|-------|
| Conversion Rate | 3-5% | Visitantes → Leads |
| WhatsApp CTR | 8-12% | Clicks en botones de WhatsApp |
| Form Completion | 15-25% | Usuarios que inician el formulario |
| Scroll Depth | >75% | Usuarios que ven toda la propuesta |
| Time on Page | >3 min | Engagement con el contenido |

## Optimizaciones A/B Sugeridas

### Headlines
- A: "¿Tu Restaurante Pierde 67% de sus Clientes Después de la Primera Visita?"
- B: "Convierte Cada Cliente en un Cliente de Por Vida con CRM Lite"

### CTAs
- A: "Descubre Cómo Funciona (Gratis)"
- B: "Ver Mi Análisis Personalizado"

### Form Length
- A: Formulario actual (7 campos)
- B: Formulario reducido (4 campos esenciales)

## Integración con CRM Lite

Esta landing está diseñada para complementar tu sistema CRM Lite:

1. **Data Flow**: Los leads capturados pueden alimentar directamente tu dashboard
2. **Attribution**: UTM parameters para medir ROI de campañas
3. **Segmentation**: Campos de formulario alineados con arquetipos de cliente
4. **Journey Mapping**: Primera touchpoint en customer journey completo

## Deployment

### Hosting Estático
```bash
# Subir archivos a tu hosting
cp -r landing/* /path/to/public_html/landing/
```

### Netlify
```bash
# Deploy directo desde carpeta
netlify deploy --dir=landing --prod
```

### GitHub Pages
```bash
git subtree push --prefix landing origin gh-pages
```

## Personalización por Vertical

### Restaurantes
- Enfoque en experiencia gastronómica
- KPIs: Ticket promedio, frecuencia de visita
- Testimonios de restaurantes exitosos

### Hoteles
- Enfoque en experiencia del huésped
- KPIs: Ocupación, reservas directas
- Testimonios de propiedades hoteleras

### Bares/Tapas
- Enfoque en ambiente y lealtad
- KPIs: Consumo por cliente, horarios pico
- Testimonios de bares con clientela fija

## Mantenimiento

### Content Updates
- Actualizar testimonios cada trimestre
- Rotar case studies según estacionalidad
- Ajustar métricas basado en resultados reales

### Performance Monitoring
- Revisar Core Web Vitals mensualmente
- Optimizar imágenes según analytics
- A/B test elementos críticos trimestralmente

## Contacto y Soporte

Para modificaciones o dudas sobre la implementación de esta landing page, contacta al equipo de desarrollo o consulta la documentación técnica del sistema CRM Lite principal.