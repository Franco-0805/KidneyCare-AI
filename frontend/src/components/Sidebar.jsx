import { NavLink } from 'react-router-dom'

const items = [
  ['Dashboard', '/dashboard'],
  ['Medical Report', '/medical-report'],
  ['Diet & Lifestyle', '/diet-analysis'],
  ['AI Assistant', '/ai-assistant'],
  ['Health Trends', '/health-trends'],
]

export default function Sidebar() {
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
        <div style={{fontWeight: 700, marginTop: 5}}>Demo User</div>
        <NavLink to="/login" style={{display:'inline-block', marginTop:12, color:'#2563eb', fontSize:14}}>
          Log out
        </NavLink>
      </div>
    </aside>
  )
}
