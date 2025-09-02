# 🚀 CRM Lite - Guía de Configuración Completa

Dashboard analítico 100% funcional para restaurantes, hoteles y bares con metodología PAS-E e integración Google Analytics 4.

## ✨ Características

- 🎯 **Dashboard intuitivo** con KPIs claros y visualización de datos
- 📊 **Integración GA4** simplificada con asistente paso a paso
- 🐍 **Análisis RFM** con Pyodide (Python en el navegador)
- 📱 **Diseño responsive** optimizado para todos los dispositivos
- ⚡ **Carga rápida** con lazy loading y componentes optimizados
- 🎨 **Interfaz moderna** con logos personalizados y tema oscuro

## 🏁 Inicio Rápido (5 minutos)

### 1. Instalar y ejecutar

```bash
# Clonar e instalar
git clone <tu-repo>
cd crm_lite
npm install

# Ejecutar en desarrollo
npm run dev
```

Abre http://localhost:5173 y verás el dashboard funcionando con datos de muestra.

### 2. Conectar Google Analytics 4

1. **Haz clic en el botón "GA4"** en la esquina superior derecha
2. **Sigue el asistente** de configuración paso a paso
3. **Ingresa tu Property ID** de GA4
4. **¡Listo!** Los datos se actualizarán automáticamente

## 📋 Configuración Detallada

### Google Analytics 4 - Opciones de Integración

#### Opción 1: Conexión Simple (Solo Property ID)
**✅ Recomendado para empezar**

1. Ve a [Google Analytics](https://analytics.google.com)
2. Selecciona tu propiedad → Admin → Configuración de la propiedad
3. Copia el **Property ID** (formato: 123456789)
4. En el dashboard, haz clic en "GA4" → sigue el asistente
5. Ingresa el Property ID y las fechas

**Limitaciones:** Solo datos públicos, sin acceso a eventos personalizados.

#### Opción 2: Integración Completa (Service Account)
**🎯 Para acceso completo a datos**

##### Paso 1: Crear Service Account

1. Ve a [Google Cloud Console](https://console.cloud.google.com)
2. Selecciona tu proyecto (o crea uno nuevo)
3. Ve a **IAM y administración** → **Cuentas de servicio**
4. **Crear cuenta de servicio**:
   - Nombre: `ga4-crm-lite`
   - Descripción: `CRM Lite GA4 Data Access`
5. **Descargar las credenciales JSON**

##### Paso 2: Configurar permisos en GA4

1. Ve a [Google Analytics](https://analytics.google.com)
2. Admin → Acceso y recopilación de datos → Administración de acceso a datos
3. **Agregar usuarios** → Ingresa el email de la service account
4. Permisos: **Lector**

##### Paso 3: Variables de entorno

Para **desarrollo local**, crea `.env`:
```bash
VITE_GA4_PROXY_URL=http://localhost:8888/.netlify/functions/ga4
```

Para **producción en Netlify**:
```bash
# En Netlify Dashboard → Site Settings → Environment Variables
GA4_CLIENT_EMAIL=tu-service-account@proyecto.iam.gserviceaccount.com
GA4_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\ntu-clave-privada\n-----END PRIVATE KEY-----\n"
VITE_GA4_PROXY_URL=https://tu-sitio.netlify.app/.netlify/functions/ga4
```

### Estructura de Datos GA4

El dashboard espera estos eventos en GA4:

```javascript
// Eventos principales
{
  'purchase': 'Compra completada',
  'reserve_submit': 'Reserva enviada', 
  'form_submit': 'Formulario enviado',
  'page_view': 'Vista de página'
}

// Dimensiones utilizadas
{
  'date': 'Fecha (YYYYMMDD)',
  'sessionDefaultChannelGroup': 'Canal de adquisición',
  'eventName': 'Nombre del evento'
}

// Métricas utilizadas  
{
  'sessions': 'Sesiones',
  'eventCount': 'Conteo de eventos'
}
```

## 🛠️ Personalización

### Cambiar logos

Reemplaza los archivos en `/public/img/`:
- `logo_completo.png` - Logo completo (header)
- `iso.png` - Isotipo (8x8 header)
- `favicon.png` - Favicon del sitio

### Configurar colores

Edita el objeto `COLORS` en `/src/features/dashboard/ImprovedAjiDashboard.tsx`:

```typescript
const COLORS = {
  bg: "#1B1E1E",      // Fondo principal
  card: "#232726",     // Fondo de tarjetas
  border: "#2B302F",   // Bordes
  text: "#F3EFE7",     // Texto principal
  text2: "#A3A9A6",    // Texto secundario
  primary: "#F2B705",  // Color primario (tu marca)
  secondary: "#0C9B99", // Color secundario
  success: "#2ECC71",  // Verde éxito
  error: "#FF6B6B"     // Rojo error
}
```

### Agregar nuevos KPIs

En `/src/features/dashboard/ImprovedAjiDashboard.tsx`, modifica el array `kpis`:

```typescript
const kpis = [
  { 
    title: "Mi KPI", 
    value: fmt.format(miValor), 
    delta: 3.2, 
    spark: misDatos.map(d => d.valor),
    tooltip: "Descripción del KPI"
  },
  // ... más KPIs
]
```

## 📊 Análisis RFM con CSV

### Formato de archivo CSV esperado

```csv
customer_id,recency_days,frequency,monetary
CUST001,15,5,350.50
CUST002,45,2,180.25
CUST003,3,12,1250.75
```

### Campos requeridos:
- `customer_id`: ID único del cliente
- `recency_days`: Días desde la última compra
- `frequency`: Número de compras en el período
- `monetary`: Valor total gastado

### Usar el análisis:
1. Haz clic en "CSV" en el header
2. Selecciona tu archivo CSV con datos de clientes
3. El heatmap RFM se actualiza automáticamente

## 🚀 Despliegue

### Netlify (Recomendado)

1. **Conecta tu repositorio** a Netlify
2. **Build settings**:
   - Build command: `npm run build`
   - Publish directory: `dist`
3. **Variables de entorno** (si usas GA4 completo):
   ```
   GA4_CLIENT_EMAIL=tu-email@proyecto.iam.gserviceaccount.com
   GA4_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----..."
   ```
4. **Deploy**

### Otros servicios (Vercel, GitHub Pages)

```bash
# Build para producción
npm run build

# Los archivos están en /dist
# Sube el contenido de /dist a tu hosting
```

## 🐛 Solución de Problemas

### Error: "Property ID is required"
**Solución:** Ingresa un Property ID válido de GA4 en el formato numérico (ej: 123456789)

### Error: "GA4 proxy devolvió 500"
**Causas posibles:**
1. **Service Account sin permisos:** Verifica que el email de la service account tenga acceso de "Lector" en GA4
2. **Credenciales incorrectas:** Revisa `GA4_CLIENT_EMAIL` y `GA4_PRIVATE_KEY`
3. **Property ID incorrecto:** Confirma que el Property ID existe y es accesible

### Error: "No se pudo cargar Pyodide"
**Solución:** Problema de red o CDN. Recarga la página o verifica tu conexión a internet.

### Gráficos no se muestran correctamente
**Solución:** 
1. Verifica que las fechas estén en formato correcto
2. Confirma que hay datos para el rango de fechas seleccionado
3. Revisa la consola del navegador por errores JavaScript

### CSV no procesa correctamente
**Verificaciones:**
1. ✅ Archivo tiene las columnas: `customer_id`, `recency_days`, `frequency`, `monetary`
2. ✅ Los valores numéricos no tienen caracteres especiales
3. ✅ El archivo está en formato UTF-8
4. ✅ No hay filas completamente vacías

## 📞 Soporte

### Logs útiles para debug

```bash
# Ver logs en desarrollo
npm run dev

# En el navegador, abre Console (F12) y busca:
console.log('GA4 config:', ...)  # Configuración GA4
console.log('Trend data:', ...)  # Datos de tendencia
console.error('Error:', ...)     # Errores
```

### Verificar configuración

```javascript
// En la consola del navegador:
localStorage.getItem('ga4_config')     // Config guardada
localStorage.getItem('ga4_proxy')      // URL del proxy
```

## 🎯 Próximos Pasos

Una vez que tengas el dashboard funcionando:

1. **🔧 Personaliza** los colores y logos para tu marca
2. **📈 Configura** eventos personalizados en GA4 
3. **📊 Añade** KPIs específicos de tu negocio
4. **🤖 Automatiza** reportes con la API de GA4
5. **📱 Comparte** el dashboard con tu equipo

---

## 📚 Documentación Técnica

- **Framework:** React 18 + TypeScript + Vite
- **UI:** Tailwind CSS + Recharts + Lucide Icons
- **Estado:** Zustand (store ligero)
- **Python:** Pyodide (análisis RFM en el navegador)
- **GA4:** Google Analytics Data API v1

**🎉 ¡Tu dashboard está listo para ayudarte a tomar mejores decisiones!**