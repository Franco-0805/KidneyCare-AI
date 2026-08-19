import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import MedicalReport from './pages/MedicalReport'
import DietAnalysis from './pages/DietAnalysis'
import AIAssistant from './pages/AIAssistant'
import HealthTrends from './pages/HealthTrends'
import { ReportProvider } from './context/ReportContext'

export default function App() {
  return (
   <ReportProvider>

    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/medical-report" element={<MedicalReport />} />
        <Route path="/diet-analysis" element={<DietAnalysis />} />
        <Route path="/ai-assistant" element={<AIAssistant />} />
        <Route path="/health-trends" element={<HealthTrends />} />
      </Route>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>

    </ReportProvider>
  )
}
