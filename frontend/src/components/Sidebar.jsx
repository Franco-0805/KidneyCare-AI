import { NavLink, useNavigate } from 'react-router-dom'
import { useReport } from '../context/ReportContext'

const items = [
  ['Dashboard', '/dashboard'],
  ['Medical Report', '/medical-report'],
  ['Diet & Lifestyle', '/diet-analysis'],
  ['AI Assistant', '/ai-assistant'],
  ['Health Trends', '/health-trends'],
]

export default function Sidebar() {
  const navigate = useNavigate()
  const { setReport } = useReport()

  // 登录接口会把当前用户资料保存到 localStorage
  const storedUser = localStorage.getItem('user')
  let userName = 'User'

  try {
    userName = JSON.parse(storedUser)?.name || 'User'
  } catch {
    // 本地用户资料损坏时使用默认名称，避免侧边栏渲染失败
    userName = 'User'
  }

  const handleLogout = () => {
    // 清除身份信息，防止退出后继续使用旧账号的 token
    localStorage.removeItem('access_token')
    localStorage.removeItem('user')

    // 清除当前账号留在 ReportContext 中的报告
    setReport(null)
    navigate('/login', { replace: true })
  }

  return (
    <aside className="sidebar">
      <div className="logo-row">
        <div className="logo-box">K</div>
        <div>
          <div style={{fontWeight: 800}}>KidneyCare AI</div>
          <div className="tiny muted">Health companion</div>
        </div>
      </div>

      <nav className="nav">
        {items.map(([label, to]) => (
          <NavLink key={to} to={to} className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}>
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="profile-card">
        <div className="tiny muted">Signed in as</div>
        <div style={{fontWeight: 700, marginTop: 5}}>{userName}</div>
        <button
          type="button"
          onClick={handleLogout}
          style={{
            display: 'inline-block',
            marginTop: 12,
            padding: 0,
            border: 0,
            background: 'none',
            color: '#2563eb',
            fontSize: 14,
            cursor: 'pointer'
          }}
        >
          Log out
        </button>
      </div>
    </aside>
  )
}
