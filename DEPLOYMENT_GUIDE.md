# Guía de Despliegue para GoDaddy Hosting

## 🚀 Estado del Build
✅ **BUILD EXITOSO** - La aplicación se construye correctamente
✅ **ASSETS GENERADOS** - Todos los archivos estáticos están listos
✅ **PREVIEW LOCAL FUNCIONAL** - Probado en `http://localhost:4173/`

## 📁 Archivos para Subir a GoDaddy

Sube **TODOS** los archivos y carpetas de la carpeta `dist/` a tu hosting de GoDaddy:

```
dist/
├── index.html          # Archivo principal de la SPA
├── assets/
│   ├── index-LAfGh2Y2.js      # JavaScript bundle (622KB)
│   └── index-SytRGkgw.css     # CSS bundle (11.6KB)
└── img/
    ├── favicon.png
    ├── iso.png
    └── logo_completo.png
```

## 🎯 Instrucciones Paso a Paso para GoDaddy

### 1. Acceso al Panel de Control
- Entra a tu cuenta de GoDaddy
- Ve a "My Products" → "Web Hosting" 
- Haz clic en "Manage" en tu hosting

### 2. File Manager
- Abre "File Manager" o "cPanel File Manager"
- Navega a la carpeta `public_html/` (o la carpeta raíz de tu dominio)

### 3. Limpieza (Opcional)
- **Elimina** cualquier archivo index.html o index.php existente
- **Mantén** archivos importantes como `.htaccess` si existen

### 4. Subida de Archivos
- **Arrastra y suelta** o sube todos los archivos de `dist/`:
  - `index.html` → `public_html/index.html`
  - `assets/` → `public_html/assets/`
  - `img/` → `public_html/img/`

### 5. Configuración .htaccess (IMPORTANTE para SPA)
Crea un archivo `.htaccess` en `public_html/` con el siguiente contenido:

```apache
# Habilitar compresión GZIP
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/plain
    AddOutputFilterByType DEFLATE text/html
    AddOutputFilterByType DEFLATE text/xml
    AddOutputFilterByType DEFLATE text/css
    AddOutputFilterByType DEFLATE application/xml
    AddOutputFilterByType DEFLATE application/xhtml+xml
    AddOutputFilterByType DEFLATE application/rss+xml
    AddOutputFilterByType DEFLATE application/javascript
    AddOutputFilterByType DEFLATE application/x-javascript
</IfModule>

# Configuración para React Router (HashRouter)
<IfModule mod_rewrite.c>
    RewriteEngine On
    
    # Manejar archivos estáticos
    RewriteRule ^assets/ - [L]
    RewriteRule ^img/ - [L]
    
    # Fallback a index.html para rutas de React
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule . /index.html [L]
</IfModule>

# Cache headers para archivos estáticos
<IfModule mod_expires.c>
    ExpiresActive on
    ExpiresByType text/css "access plus 1 year"
    ExpiresByType application/javascript "access plus 1 year"
    ExpiresByType image/png "access plus 1 year"
    ExpiresByType image/jpg "access plus 1 year"
    ExpiresByType image/jpeg "access plus 1 year"
</IfModule>
```

## 🔧 Variables de Entorno (Opcional)

Para que funcione la integración con GA4, configura las siguientes variables en tu hosting:

### Si usas cPanel:
1. Ve a "Environment Variables"
2. Añade:
   - `VITE_GA4_PROXY_URL` = `https://tudominio.com/.netlify/functions/ga4`
   - `GA4_CLIENT_EMAIL` = `tu-service-account@proyecto.iam.gserviceaccount.com`
   - `GA4_PRIVATE_KEY` = `"-----BEGIN PRIVATE KEY-----..."`

### Si NO tienes soporte para variables de entorno:
- La aplicación funcionará con datos de muestra
- Los usuarios pueden subir archivos CSV manualmente

## ✅ Verificación Post-Despliegue

1. **Acceso básico**: `https://tudominio.com/` debe cargar el dashboard
2. **Rutas**: `https://tudominio.com/#/dashboard` debe funcionar
3. **Assets**: Las imágenes y estilos deben cargar correctamente
4. **Consola del navegador**: No debe haber errores críticos

## 🐛 Solución de Problemas Comunes

### Error: "Página en blanco"
- ✅ Verifica que subiste `index.html` a la carpeta raíz
- ✅ Revisa la consola del navegador (F12) para errores

### Error: "Assets no cargan" 
- ✅ Verifica que la carpeta `assets/` esté en el lugar correcto
- ✅ Comprueba permisos de archivos (644 para archivos, 755 para carpetas)

### Error: "Rutas no funcionan"
- ✅ Asegúrate de tener el archivo `.htaccess` configurado
- ✅ Verifica que mod_rewrite esté habilitado en tu hosting

### Bundle muy grande (622KB)
- ℹ️ Es normal para esta aplicación (incluye Recharts + Pyodide)
- ✅ GZIP está habilitado para reducir tamaño de transferencia
- 🔄 Considera implementar code-splitting en futuras versiones

## 📊 Métricas del Build

- **JavaScript Bundle**: 622KB (minificado) → ~175KB (gzip)
- **CSS Bundle**: 11.6KB → ~3.1KB (gzip)
- **Imágenes**: ~32KB total
- **Tiempo de Build**: ~1.7s

## 🔄 Comandos de Re-build

Para futuras actualizaciones:

```bash
# Limpiar build anterior
rm -rf dist/

# Generar nuevo build
npm run build

# Probar localmente
npm run preview
```

¡Tu aplicación CRM Lite está lista para producción! 🎉