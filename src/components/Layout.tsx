import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { BarChart3, Users, GitBranch } from 'lucide-react'
import { APP_CONFIG } from '../config'

const COLORS = {
  bg: '#1B1E1E',
  card: '#232726',
  border: '#2B302F',
  text: '#F3EFE7',
  text2: '#A3A9A6',
  primary: '#F2B705',
  secondary: '#0C9B99'
}

interface LayoutProps {
  children: React.ReactNode
}

export default function Layout({ children }: LayoutProps) {
  const location = useLocation()
  const navigate = useNavigate()

  const tabs = [
    {
      id: 'dashboard',
      name: 'Dashboard',
      path: '/dashboard',
      icon: <BarChart3 size={18} />,
      description: 'KPIs y métricas generales'
    },
    {
      id: 'audiencias',
      name: 'Audiencias',
      path: '/audiencias',
      icon: <Users size={18} />,
      description: 'Arquetipos y segmentación'
    },
    {
      id: 'journeys',
      name: 'Journeys',
      path: '/journeys',
      icon: <GitBranch size={18} />,
      description: 'Customer journeys y flujos'
    }
  ]

  const currentTab = tabs.find(tab => location.pathname.startsWith(tab.path))?.id || 'dashboard'

  return (
    <div className="min-h-screen" style={{ background: COLORS.bg, color: COLORS.text }}>
      {/* Header with Navigation */}
      <header className="sticky top-0 z-40 border-b" style={{ background: COLORS.bg, borderColor: COLORS.border }}>
        <div className="px-6 py-4">
          {/* App Title */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <img 
                src={APP_CONFIG.logo.iso} 
                alt="Logo" 
                className="w-8 h-8 object-contain"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23F2B705"><rect width="24" height="24" rx="4"/></svg>';
                }}
              />
              <div>
                <h1 className="font-bold text-xl" style={{ color: COLORS.text }}>
                  {APP_CONFIG.name}
                </h1>
                <p className="text-xs" style={{ color: COLORS.text2 }}>
                  {APP_CONFIG.description}
                </p>
              </div>
            </div>
            
            <div className="text-xs" style={{ color: COLORS.text2 }}>
              v{APP_CONFIG.version}
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex space-x-1">
            {tabs.map((tab) => {
              const isActive = currentTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => navigate(tab.path)}
                  className={`
                    flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200
                    hover:opacity-80
                    ${isActive ? 'shadow-sm' : ''}
                  `}
                  style={{
                    background: isActive ? COLORS.primary : 'transparent',
                    color: isActive ? '#0F1414' : COLORS.text2,
                    border: `1px solid ${isActive ? COLORS.primary : 'transparent'}`
                  }}
                >
                  {tab.icon}
                  <span className="text-sm">{tab.name}</span>
                </button>
              )
            })}
          </nav>
        </div>
      </header>

      {/* Page Content */}
      <main>
        {children}
      </main>

      {/* Footer - Optional */}
      <footer className="mt-auto py-4 px-6 border-t" style={{ borderColor: COLORS.border }}>
        <div className="flex items-center justify-between text-xs" style={{ color: COLORS.text2 }}>
          <div>
            {currentTab === 'dashboard' && 'Métricas y KPIs del restaurante'}
            {currentTab === 'audiencias' && 'Arquetipos de cliente y segmentación RFM'}
            {currentTab === 'journeys' && 'Customer journeys y automatización de email'}
          </div>
          <div>
            Última actualización: {new Date().toLocaleString('es-PE')}
          </div>
        </div>
      </footer>
    </div>
  )
}