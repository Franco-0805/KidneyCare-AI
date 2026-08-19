import { useNavigate } from 'react-router-dom'

export default function Login() {
  const navigate = useNavigate()

  return (
    <div className="login-grid">
      <section className="login-hero">
        <div style={{position:'relative', zIndex:1, maxWidth:620}}>
          <div className="tiny" style={{letterSpacing:5, textTransform:'uppercase', opacity:.8}}>KidneyCare AI</div>
          <h1 style={{fontSize:52, lineHeight:1.12, margin:'18px 0 0'}}>Understand your kidney health with clearer, smarter insights.</h1>
          <p style={{fontSize:18, lineHeight:1.75, opacity:.9, marginTop:20}}>
            Upload reports, review key indicators, analyze meals, and monitor trends in one patient-friendly health dashboard.
          </p>
          <div style={{display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:14, marginTop:30}}>
            {[
              ['AI', 'Report insights'],
              ['CV', 'Food analysis'],
              ['24/7', 'Health assistant'],
            ].map(([a,b]) => (
              <div key={a} style={{background:'rgba(255,255,255,.1)', borderRadius:18, padding:18}}>
                <div style={{fontSize:24, fontWeight:800}}>{a}</div>
                <div className="small" style={{opacity:.8, marginTop:5}}>{b}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="login-panel">
        <div className="login-form">
          <div className="logo-row" style={{marginBottom:36}}>
            <div className="logo-box">K</div>
            <div>
              <div style={{fontWeight:800, fontSize:20}}>KidneyCare AI</div>
              <div className="small muted">Kidney health management</div>
            </div>
          </div>

          <h2 className="title-lg">Welcome back</h2>
          <p className="muted" style={{marginTop:8}}>Sign in to continue to your dashboard.</p>

          <div style={{display:'grid', gap:16, marginTop:28}}>
            <label>
              <div className="small" style={{fontWeight:700}}>Email</div>
              <input className="input" style={{marginTop:7}} defaultValue="demo@kidneycare.ai" />
            </label>
            <label>
              <div className="small" style={{fontWeight:700}}>Password</div>
              <input className="input" type="password" style={{marginTop:7}} defaultValue="password" />
            </label>

            <div style={{display:'flex', justifyContent:'space-between', fontSize:14}}>
              <label><input type="checkbox" defaultChecked /> Remember me</label>
              <button style={{border:0, background:'none', color:'#2563eb'}}>Forgot password?</button>
            </div>

            <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>Sign in</button>
            <button className="btn btn-secondary" onClick={() => navigate('/dashboard')}>Create account</button>
          </div>
        </div>
      </section>
    </div>
  )
}
