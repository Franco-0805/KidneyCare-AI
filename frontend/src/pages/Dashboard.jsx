import { useEffect, useMemo, useState } from 'react'
import { Line } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend } from 'chart.js'
import { useNavigate } from 'react-router-dom'
import MetricCard from '../components/MetricCard'
import SectionCard from '../components/SectionCard'
import { apiUrl } from '../api'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend)

function isAbnormal(status = '') {
  return ['high', 'low', 'abnormal', 'critical'].some(value =>
    status.toLowerCase().includes(value)
  )
}

function numericValue(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value !== 'string') return null
  const match = value.replace(/,/g, '').match(/-?\d+(?:\.\d+)?/)
  return match ? Number(match[0]) : null
}

function formatDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Unknown date'
  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [reports, setReports] = useState([])
  const [dietHistory, setDietHistory] = useState([])
  const [aiSummary, setAiSummary] = useState('')
  const [summaryError, setSummaryError] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadDashboard() {
      const token = localStorage.getItem('access_token')
      if (!token) {
        setError('Please sign in to load your dashboard.')
        setLoading(false)
        return
      }

      const request = async path => {
        const response = await fetch(apiUrl(path), {
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await response.json()
        if (!response.ok) {
          throw new Error(typeof data.detail === 'string' ? data.detail : 'Unable to load dashboard data.')
        }
        return data
      }

      try {
        const [reportData, dietData] = await Promise.all([
          request('/api/reports/history'),
          request('/api/diet/history'),
        ])
        setReports(Array.isArray(reportData) ? reportData : [])
        setDietHistory(Array.isArray(dietData) ? dietData : [])

        try {
          const summaryData = await request('/api/dashboard/summary')
          setAiSummary(summaryData.summary || '')
        } catch (summaryErr) {
          setSummaryError(summaryErr.message || 'AI summary is temporarily unavailable.')
        }
      } catch (err) {
        setError(err.message || 'Unable to connect to the server.')
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  const latestReport = reports[0]
  const latestIndicators = latestReport?.indicators || []
  const abnormalIndicators = latestIndicators.filter(indicator => isAbnormal(indicator.status))
  const latestMeal = dietHistory[0]

  const trendMetrics = useMemo(() => {
    const preferred = ['uric acid', 'egfr', 'creatinine', 'urea']
    const chronological = [...reports].reverse()
    const groups = new Map()

    chronological.forEach(report => {
      ;(report.indicators || []).forEach(indicator => {
        const value = numericValue(indicator.value)
        if (value === null) return
        const key = indicator.name.trim().toLowerCase()
        if (!groups.has(key)) {
          groups.set(key, { key, name: indicator.name, unit: indicator.unit || '', readings: [] })
        }
        groups.get(key).readings.push({ date: report.reportDate || report.createdAt, value })
      })
    })

    return [...groups.values()]
      .sort((a, b) => {
        const aPriority = preferred.indexOf(a.key)
        const bPriority = preferred.indexOf(b.key)
        if (aPriority !== -1 || bPriority !== -1) {
          if (aPriority === -1) return 1
          if (bPriority === -1) return -1
          return aPriority - bPriority
        }
        return a.name.localeCompare(b.name)
      })
      .slice(0, 4)
  }, [reports])

  const chartDataFor = trend => ({
    labels: trend.readings.map(reading => formatDate(reading.date)),
    datasets: [{
      label: trend.name,
      data: trend.readings.map(reading => reading.value),
      borderColor: '#2563eb',
      backgroundColor: 'rgba(37, 99, 235, .08)',
      pointBackgroundColor: '#2563eb',
      pointRadius: 5,
      tension: .3,
    }],
  })

  if (loading) return <SectionCard>Loading your dashboard…</SectionCard>

  if (error) {
    return <SectionCard><div className="callout callout-amber">{error}</div></SectionCard>
  }

  return (
    <div className="grid-2">
      <div>
        <div className="hero-card soft-shadow">
          <div className="small" style={{opacity:.8}}>Kidney health overview</div>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'end', gap:20, marginTop:16}}>
            <div>
              <div className="hero-score">{latestReport ? abnormalIndicators.length : '—'}</div>
              <div style={{marginTop:12, opacity:.9}}>
                {latestReport
                  ? abnormalIndicators.length
                    ? `${abnormalIndicators.length} indicator${abnormalIndicators.length === 1 ? '' : 's'} flagged in your latest report.`
                    : 'No indicators were flagged in your latest report.'
                  : 'Upload a medical report to create your health overview.'}
              </div>
            </div>
            <div className="small" style={{textAlign:'right'}}>
              <div style={{opacity:.7}}>Last report</div>
              <div style={{fontWeight:700, marginTop:4}}>
                {latestReport ? formatDate(latestReport.reportDate || latestReport.createdAt) : 'No report yet'}
              </div>
            </div>
          </div>
        </div>

        {latestIndicators.length > 0 ? (
          <div className="metrics">
            {latestIndicators.slice(0, 4).map(indicator => (
              <MetricCard
                key={indicator.name}
                label={indicator.name}
                value={`${indicator.value}${indicator.unit ? ` ${indicator.unit}` : ''}`}
                status={indicator.status || 'Unknown status'}
                warning={isAbnormal(indicator.status)}
              />
            ))}
          </div>
        ) : (
          <div className="callout callout-blue" style={{marginTop:22}}>
            No report indicators are available yet.
          </div>
        )}

        <SectionCard style={{marginTop:22}}>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <div>
              <h3 className="section-title">Important kidney indicator trends</h3>
              <div className="small muted" style={{marginTop:4}}>
                Uric acid, filtration, and kidney function markers from all reports.
              </div>
            </div>
            <button onClick={() => navigate('/health-trends')} style={{border:0, background:'none', color:'#2563eb'}}>View trends</button>
          </div>
          {trendMetrics.length ? (
            <div className="grid-even" style={{marginTop:20}}>
              {trendMetrics.map(trend => (
                <div key={trend.key} style={{border:'1px solid #e2e8f0', borderRadius:16, padding:14}}>
                  <div style={{display:'flex', justifyContent:'space-between', gap:8, alignItems:'baseline'}}>
                    <strong>{trend.name}</strong>
                    <span className="tiny muted">{trend.unit}</span>
                  </div>
                  <div className="small muted" style={{marginTop:4}}>
                    Latest: {trend.readings.at(-1).value} {trend.unit}
                  </div>
                  <div style={{height:150, marginTop:10}}>
                    <Line
                      data={chartDataFor(trend)}
                      options={{
                        responsive:true,
                        maintainAspectRatio:false,
                        plugins:{legend:{display:false}},
                        scales:{
                          y:{beginAtZero:false, ticks:{maxTicksLimit:4}},
                          x:{grid:{display:false}, ticks:{maxTicksLimit:3}},
                        },
                      }}
                    />
                  </div>
                  {trend.readings.length === 1 && (
                    <div className="tiny muted" style={{marginTop:6}}>Baseline only</div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="callout callout-blue" style={{marginTop:18}}>
              Upload reports with numeric indicators to see a trend preview.
            </div>
          )}
        </SectionCard>
      </div>

      <div style={{display:'grid', gap:22, alignContent:'start'}}>
        <SectionCard>
          <h3 className="section-title">Longitudinal AI summary</h3>
          <div className="tiny muted" style={{marginTop:5}}>
            Based on all {reports.length} saved report{reports.length === 1 ? '' : 's'}
          </div>
          <p className="small muted" style={{lineHeight:1.7, marginTop:12}}>
            {aiSummary || summaryError || 'Upload a medical report to receive an AI-generated longitudinal summary.'}
          </p>
          <div className="callout callout-blue small" style={{marginTop:18}}>Educational guidance only — not a diagnosis.</div>
        </SectionCard>

        <SectionCard>
          <h3 className="section-title">Latest food analysis</h3>
          {latestMeal ? (
            <>
              <div style={{fontSize:22, fontWeight:800, marginTop:14}}>
                {latestMeal.foods?.[0]?.name || 'Analyzed food'}
              </div>
              <div className="small muted" style={{marginTop:6}}>
                {latestMeal.createdAt ? formatDate(latestMeal.createdAt) : 'Recently analyzed'}
              </div>
              <p className="small muted" style={{lineHeight:1.7, marginBottom:0}}>
                {latestMeal.recommendation?.limitAdvice || 'Open Diet & Lifestyle to review the full analysis.'}
              </p>
            </>
          ) : (
            <p className="small muted" style={{lineHeight:1.7, marginBottom:0}}>
              No food has been analyzed yet.
            </p>
          )}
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
