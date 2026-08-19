import { useLocation, useNavigate } from 'react-router-dom'

const titles = {
  '/dashboard': 'Dashboard',
  '/medical-report': 'Medical Report Analysis',
  '/diet-analysis': 'Diet & Lifestyle Analysis',
  '/ai-assistant': 'AI Kidney Health Assistant',
  '/health-trends': 'Health Trends',
}

export default function Topbar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  return (
    <header className="topbar">
      <div>
        <div className="tiny muted">KidneyCare AI</div>
        <div style={{fontSize:18, fontWeight:800, marginTop:2}}>{titles[pathname] || 'Dashboard'}</div>
      </div>
      <div style={{display:'flex', gap:10}}>
        <button className="btn btn-secondary">Notifications</button>
        <button className="btn btn-primary" onClick={() => navigate('/medical-report')}>New Analysis</button>
      </div>
    </header>
  )
}
