import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import ImprovedAjiDashboard from './features/dashboard/ImprovedAjiDashboard'
import ArchetypeDashboard from './features/archetypes/ArchetypeDashboard'
import JourneysDashboard from './features/journeys/JourneysDashboard'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<ImprovedAjiDashboard />} />
        <Route path="/audiencias" element={<ArchetypeDashboard />} />
        <Route path="/journeys" element={<JourneysDashboard />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Layout>
  )
}

