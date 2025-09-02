# CRM Lite (PAS-E)

MVP web para restaurantes, bares y hoteles. Metodología PAS-E:
- Permisos
- Atribución
- Señales
- Experiencias

Incluye un Dashboard visual (AjiDashboard) con KPIs, canales y un heatmap RFM con Pyodide para procesar un CSV local.

## Stack
- Vite + React + TypeScript
- Tailwind CSS
- React Router
- Zustand (estado ligero)
- Recharts + Lucide React
- Pyodide (procesamiento opcional de CSV en el navegador)

## Estructura
- `src/features/dashboard/AjiDashboard.tsx`: Dashboard principal
- `src/features/pase/*`: Páginas placeholder para PAS-E

## Requisitos previos
- Node 18+

## Instalación

Preferido (abre en Cursor):

```bash
cursor .
```

Instala dependencias y corre el proyecto:

```bash
npm install
npm run dev
```

Luego abre `http://localhost:5173`.

## Fuentes de datos

### 1) CSV (RFM)
El Dashboard permite subir un CSV con columnas sugeridas:
- `customer_id`, `recency_days`, `frequency`, `monetary`

El cálculo RFM se ejecuta en el navegador usando Pyodide (Python). Si no subes CSV, se usa data mock. Ahora Pyodide se carga perezosamente (solo cuando subes un CSV) para mejorar el performance.

### 2) Google Analytics 4 (GA4)
Hay dos formas:

- Sin servidor (sencillo): Exporta un CSV desde GA4 y cárgalo con el botón "Cargar GA4.csv".
- Con servidor (recomendado): Usa la función serverless incluida para consultar GA4 Data API:
  1. Crea un Service Account en Google Cloud y agrega permisos de lector a tu propiedad GA4.
  2. En Netlify, configura variables de entorno:
     - `GA4_CLIENT_EMAIL`
     - `GA4_PRIVATE_KEY` (si tu llave tiene \n, usa `\\n` en el valor)
  3. Despliega el repo a Netlify.
  4. Obtén la URL de la función `/.netlify/functions/ga4` y ponla como `VITE_GA4_PROXY_URL` en tu entorno del frontend.
  5. En la UI (bloque "Fuentes de datos"), ingresa `Property ID`, rango de fechas, `Evento reserva (GA4)` (por defecto `reserve_submit`) y la `Proxy URL` si no usas env vars.

Ruta esperada de la función: `POST /.netlify/functions/ga4` con body `{ propertyId, startDate, endDate }`.

## Variables de entorno
Copia `.env.example` a `.env` y completa según tus necesidades:
- `VITE_GA4_PROXY_URL` — URL de la función proxy (opcional si la indicas en la UI)

## Scripts
- `npm run dev` — modo desarrollo
- `npm run build` — build de producción
- `npm run preview` — sirve el build
- `npm run typecheck` — chequeo de tipos

## Despliegue
- Estático tradicional: usar `dist/` (usa HashRouter + rutas relativas; no requiere .htaccess)
- Netlify: incluido `netlify.toml` y función `netlify/functions/ga4.cjs`

## GitHub
Para crear el repo y subir:

```bash
# inicializa repo
git init
git add -A
git commit -m "chore: initial CRM Lite PAS-E"

# con GitHub CLI (no interactivo)
# reemplaza USER/REPO
gh repo create USER/REPO --public --source=. --remote=origin --push

# o si ya creaste el repo manualmente en GitHub
git remote add origin https://github.com/USER/REPO.git
git branch -M main
git push -u origin main
```

Si no tienes `gh` autenticado, te daré los comandos exactos para la alternativa manual.

