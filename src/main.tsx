import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import './index.css'

// Add error handling
try {
  const rootElement = document.getElementById('root')
  
  if (!rootElement) {
    throw new Error('Root element not found. Make sure there is a <div id="root"></div> in your HTML.')
  }
  
  console.log('CRM Lite: Initializing React app...')
  
  const root = ReactDOM.createRoot(rootElement)
  
  root.render(
    <React.StrictMode>
      <HashRouter>
        <App />
      </HashRouter>
    </React.StrictMode>
  )
  
  console.log('CRM Lite: React app initialized successfully')
} catch (error) {
  console.error('CRM Lite: Failed to initialize app:', error)
  // Show error in the page
  document.body.innerHTML = `
    <div style="background: #1B1E1E; color: #F3EFE7; min-height: 100vh; display: flex; align-items: center; justify-content: center; font-family: system-ui;">
      <div style="background: #232726; border: 1px solid #2B302F; border-radius: 1rem; padding: 2rem; max-width: 600px;">
        <h1 style="color: #FF6B6B;">Error al cargar CRM Lite</h1>
        <p>${error}</p>
        <pre style="background: #000; padding: 1rem; border-radius: 0.5rem; overflow: auto;">${error}</pre>
      </div>
    </div>
  `
}

