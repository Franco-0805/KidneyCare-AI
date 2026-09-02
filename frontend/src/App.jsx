import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import MedicalReport from './pages/MedicalReport'
import DietAnalysis from './pages/DietAnalysis'
import AIAssistant from './pages/AIAssistant'
import HealthTrends from './pages/HealthTrends'
import { ReportProvider } from './context/ReportContext'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'

// 只有存在登录 token 时，才允许访问应用内部页面
function ProtectedLayout() {
  const token = localStorage.getItem('access_token')

  return token ? <AppLayout /> : <Navigate to="/login" replace />
}

export default function App() {
  return (
   <ReportProvider>

    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route element={<ProtectedLayout />}>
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
