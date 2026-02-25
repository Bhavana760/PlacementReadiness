import { Route, Routes, Navigate } from 'react-router-dom'
import { LandingPage } from './pages/LandingPage'
import { DashboardLayout } from './layout/DashboardLayout'
import { DashboardHome } from './pages/DashboardHome'
import { PracticePage } from './pages/PracticePage'
import { AssessmentsPage } from './pages/AssessmentsPage'
import { ResourcesPage } from './pages/ResourcesPage'
import { ProfilePage } from './pages/ProfilePage'
import { AnalysisProvider } from './context/AnalysisContext'

function App() {
  return (
    <AnalysisProvider>
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/app" element={<DashboardLayout />}>
            <Route index element={<DashboardHome />} />
            <Route path="practice" element={<PracticePage />} />
            <Route path="assessments" element={<AssessmentsPage />} />
            <Route path="resources" element={<ResourcesPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </AnalysisProvider>
  )
}

export default App

