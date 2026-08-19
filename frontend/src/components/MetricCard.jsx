export default function MetricCard({ label, value, status, warning = false }) {
  return (
    <div className="metric-card">
      <div className="small muted">{label}</div>
      <div className="metric-value">{value}</div>
      <div className="tiny" style={{color: warning ? '#d97706' : '#059669', marginTop:8}}>
        {status}
      </div>
    </div>
  )
}
