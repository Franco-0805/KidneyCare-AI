import { useEffect, useMemo, useState } from 'react'
import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import SectionCard from '../components/SectionCard'
import { apiUrl } from '../api'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler)

const preferredMetrics = ['uric acid', 'egfr', 'creatinine', 'urea']

function numericValue(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value !== 'string') return null
  const match = value.replace(/,/g, '').match(/-?\d+(?:\.\d+)?/)
  return match ? Number(match[0]) : null
}

function isAbnormal(status = '') {
  return ['high', 'low', 'abnormal', 'critical'].some(value =>
    status.toLowerCase().includes(value)
  )
}

function formatDate(value, includeYear = true) {
  if (!value) return 'Unknown date'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Unknown date'
  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    ...(includeYear ? { year: 'numeric' } : {}),
  }).format(date)
}

export default function HealthTrends() {
  const [reports, setReports] = useState([])
  const [selectedMetric, setSelectedMetric] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadReports() {
      const token = localStorage.getItem('access_token')
      if (!token) {
        setError('Please sign in to view your health trends.')
        setLoading(false)
        return
      }
      try {
        const response = await fetch(apiUrl('/api/reports/history'), {
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await response.json()
        if (!response.ok) {
          throw new Error(typeof data.detail === 'string' ? data.detail : 'Unable to load report history.')
        }
        setReports(Array.isArray(data) ? data : [])
      } catch (err) {
        setError(err.message || 'Unable to connect to the server.')
      } finally {
        setLoading(false)
      }
    }
    loadReports()
  }, [])

  const metrics = useMemo(() => {
    const groups = new Map()
    ;[...reports].reverse().forEach(report => {
      ;(report.indicators || []).forEach(indicator => {
        const value = numericValue(indicator.value)
        if (value === null) return
        const key = indicator.name.trim().toLowerCase()
        if (!groups.has(key)) {
          groups.set(key, { key, name: indicator.name, unit: indicator.unit || '', readings: [] })
        }
        groups.get(key).readings.push({
          value,
          status: indicator.status || 'unknown',
          date: report.reportDate || report.createdAt,
        })
      })
    })
    return [...groups.values()].sort((a, b) => {
      const aPriority = preferredMetrics.indexOf(a.key)
      const bPriority = preferredMetrics.indexOf(b.key)
      if (aPriority !== -1 || bPriority !== -1) {
        if (aPriority === -1) return 1
        if (bPriority === -1) return -1
        return aPriority - bPriority
      }
      return a.name.localeCompare(b.name)
    })
  }, [reports])

  useEffect(() => {
    if (metrics.length && !metrics.some(metric => metric.key === selectedMetric)) {
      setSelectedMetric(metrics[0].key)
    }
  }, [metrics, selectedMetric])

  const metric = metrics.find(item => item.key === selectedMetric)
  const latestReport = reports[0]
  const latestAbnormal = (latestReport?.indicators || []).filter(indicator => isAbnormal(indicator.status))
  const firstReading = metric?.readings[0]
  const latestReading = metric?.readings.at(-1)
  const change = metric && metric.readings.length > 1
    ? latestReading.value - firstReading.value
    : null

  const chartData = metric ? {
    labels: metric.readings.map(reading => formatDate(reading.date, false)),
    datasets: [{
      label: metric.name,
      data: metric.readings.map(reading => reading.value),
      borderColor: '#2563eb',
      backgroundColor: 'rgba(37, 99, 235, 0.10)',
      pointBackgroundColor: metric.readings.map(reading => isAbnormal(reading.status) ? '#d97706' : '#2563eb'),
      pointBorderColor: '#ffffff',
      pointBorderWidth: 2,
      pointRadius: 5,
      pointHoverRadius: 7,
      fill: true,
      tension: 0.3,
    }],
  } : null

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: context => `${context.parsed.y} ${metric?.unit || ''}`.trim() } },
    },
    scales: {
      x: { grid: { display: false } },
      y: {
        beginAtZero: false,
        ticks: { callback: value => `${value}${metric?.unit ? ` ${metric.unit}` : ''}` },
      },
    },
  }

  if (loading) return <SectionCard>Loading your health trends…</SectionCard>
  if (error) return <SectionCard><div className="callout callout-amber">{error}</div></SectionCard>

  if (!reports.length) {
    return (
      <SectionCard>
        <h3 className="section-title">No trend data yet</h3>
        <p className="small muted" style={{lineHeight:1.7, marginBottom:0}}>
          Upload and analyze a medical report first. After you add more reports,
          this page will compare the same indicators over time.
        </p>
      </SectionCard>
    )
  }

  return (
    <div style={{display:'grid', gap:22}}>
      <div className="metrics" style={{marginTop:0}}>
        <div className="metric-card">
          <div className="small muted">Reports analyzed</div>
          <div className="metric-value">{reports.length}</div>
        </div>
        <div className="metric-card">
          <div className="small muted">Numeric indicators</div>
          <div className="metric-value">{metrics.length}</div>
        </div>
        <div className="metric-card">
          <div className="small muted">Latest abnormal results</div>
          <div className="metric-value" style={{color:latestAbnormal.length ? '#b45309' : '#047857'}}>
            {latestAbnormal.length}
          </div>
        </div>
        <div className="metric-card">
          <div className="small muted">Latest report</div>
          <div style={{fontSize:20, fontWeight:800, marginTop:10}}>
            {formatDate(latestReport.reportDate || latestReport.createdAt)}
          </div>
        </div>
      </div>

      <SectionCard>
        <div style={{display:'flex', justifyContent:'space-between', gap:16, alignItems:'flex-start', flexWrap:'wrap'}}>
          <div>
            <h3 className="section-title">Indicator trend</h3>
            <div className="small muted" style={{marginTop:5}}>Values extracted from your analyzed medical reports.</div>
          </div>
          <select
            className="input"
            style={{width:'min(280px, 100%)'}}
            value={selectedMetric}
            onChange={event => setSelectedMetric(event.target.value)}
          >
            {metrics.map(item => <option key={item.key} value={item.key}>{item.name}</option>)}
          </select>
        </div>

        {metric ? (
          <>
            <div style={{display:'flex', alignItems:'baseline', gap:10, marginTop:22, flexWrap:'wrap'}}>
              <span style={{fontSize:32, fontWeight:800}}>{latestReading.value}</span>
              <span className="muted">{metric.unit}</span>
              <span className={`badge ${isAbnormal(latestReading.status) ? 'badge-warning' : 'badge-success'}`}>
                {latestReading.status}
              </span>
              {change !== null && (
                <span className="small muted">
                  {change > 0 ? '↑' : change < 0 ? '↓' : '→'} {Math.abs(change).toFixed(1)} since first report
                </span>
              )}
            </div>
            <div style={{height:330, marginTop:18}}><Line data={chartData} options={chartOptions} /></div>
            {metric.readings.length === 1 && (
              <div className="callout callout-blue" style={{marginTop:16}}>
                This is your baseline value. Add another report later to see a trend.
              </div>
            )}
          </>
        ) : (
          <div className="callout callout-amber" style={{marginTop:18}}>
            This report does not contain numeric indicators that can be charted.
          </div>
        )}
      </SectionCard>

      <div className="grid-even">
        <SectionCard>
          <h3 className="section-title">Latest health summary</h3>
          <p className="small muted" style={{lineHeight:1.7, marginBottom:0}}>
            {latestReport.summary || 'No summary was saved with this report.'}
          </p>
          {latestAbnormal.length > 0 && (
            <div className="callout callout-amber" style={{marginTop:16}}>
              <strong>Needs attention</strong>
              <div className="small" style={{marginTop:6}}>
                {latestAbnormal.map(item => `${item.name}: ${item.value} ${item.unit || ''}`.trim()).join(' · ')}
              </div>
            </div>
          )}
        </SectionCard>
        <SectionCard>
          <h3 className="section-title">How to read this page</h3>
          <p className="small muted" style={{lineHeight:1.7, marginBottom:0}}>
            Trends become more meaningful after multiple reports. Changes can also
            reflect hydration, diet, medication, illness, and laboratory variation.
            Use this view to support—not replace—review with a healthcare professional.
          </p>
        </SectionCard>
      </div>

      <SectionCard>
        <h3 className="section-title">Report history</h3>
        <div style={{overflowX:'auto', marginTop:18}}>
          <table className="table">
            <thead><tr><th>Date</th><th>File</th><th>Indicators</th><th>Abnormal</th></tr></thead>
            <tbody>
              {reports.map(report => {
                const abnormal = (report.indicators || []).filter(indicator => isAbnormal(indicator.status))
                return (
                  <tr key={report.id}>
                    <td>{formatDate(report.reportDate || report.createdAt)}</td>
                    <td>{report.filename || 'Medical report'}</td>
                    <td>{report.indicators?.length || 0}</td>
                    <td>
                      {abnormal.length ? (
                        <span className="badge badge-warning">{abnormal.map(item => item.name).join(', ')}</span>
                      ) : (
                        <span className="badge badge-success">None flagged</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  )
}
