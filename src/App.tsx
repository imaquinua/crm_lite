import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import AjiDashboard from './features/dashboard/AjiDashboard'
import Permisos from './features/pase/Permisos'
import Atribucion from './features/pase/Atribucion'
import Senales from './features/pase/Senales'
import Experiencias from './features/pase/Experiencias'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<AjiDashboard />} />
      <Route path="/permisos" element={<Permisos />} />
      <Route path="/atribucion" element={<Atribucion />} />
      <Route path="/senales" element={<Senales />} />
      <Route path="/experiencias" element={<Experiencias />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

