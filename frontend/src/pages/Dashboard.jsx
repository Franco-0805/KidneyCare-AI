import { Line } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend } from 'chart.js'
import { useNavigate } from 'react-router-dom'
import MetricCard from '../components/MetricCard'
import SectionCard from '../components/SectionCard'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend)

export default function Dashboard() {
  const navigate = useNavigate()
  const chartData = {
    labels: ['Mar','Apr','May','Jun','Jul','Aug'],
    datasets: [{ label:'Kidney Health Score', data:[76,79,80,81,80,82], tension:.35 }]
  }

  return (
    <div className="grid-2">
      <div>
        <div className="hero-card soft-shadow">
          <div className="small" style={{opacity:.8}}>Kidney health overview</div>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'end', gap:20, marginTop:16}}>
            <div>
              <div className="hero-score">82<span>/100</span></div>
              <div style={{marginTop:12, opacity:.9}}>Stable overall. One indicator needs follow-up.</div>
            </div>
            <div className="small" style={{textAlign:'right'}}>
              <div style={{opacity:.7}}>Last report</div>
              <div style={{fontWeight:700, marginTop:4}}>2 Aug 2026</div>
            </div>
          </div>
        </div>

        <div className="metrics">
          <MetricCard label="eGFR" value="96" status="Within range" />
          <MetricCard label="Creatinine" value="82" status="Within range" />
          <MetricCard label="Uric Acid" value="460" status="Above range" warning />
          <MetricCard label="Blood Pressure" value="108/58" status="Normal" />
        </div>

        <SectionCard style={{marginTop:22}}>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <div>
              <h3 className="section-title">Recent kidney indicators</h3>
              <div className="small muted" style={{marginTop:4}}>Mock trend preview</div>
            </div>
            <button onClick={() => navigate('/health-trends')} style={{border:0, background:'none', color:'#2563eb'}}>View trends</button>
          </div>
          <div style={{marginTop:20}}>
            <Line data={chartData} options={{plugins:{legend:{display:false}}, scales:{y:{display:false}, x:{grid:{display:false}}}}} />
          </div>
        </SectionCard>
      </div>

      <div style={{display:'grid', gap:22, alignContent:'start'}}>
        <SectionCard>
          <h3 className="section-title">AI summary</h3>
          <p className="small muted" style={{lineHeight:1.7, marginTop:12}}>
            Your kidney filtration markers appear stable in this demo profile. Uric acid is above the selected reference range, so the system would recommend reviewing diet, hydration, and follow-up testing with a clinician.
          </p>
          <div className="callout callout-blue small" style={{marginTop:18}}>Educational guidance only — not a diagnosis.</div>
        </SectionCard>

        <SectionCard>
          <h3 className="section-title">Quick actions</h3>
          <div className="quick-grid" style={{marginTop:16}}>
            <button className="quick-btn" onClick={() => navigate('/medical-report')}>Upload report</button>
            <button className="quick-btn" onClick={() => navigate('/diet-analysis')}>Analyze food</button>
            <button className="quick-btn" onClick={() => navigate('/ai-assistant')}>Ask AI</button>
            <button className="quick-btn" onClick={() => navigate('/health-trends')}>View trends</button>
          </div>
        </SectionCard>
      </div>
    </div>
  )
}
