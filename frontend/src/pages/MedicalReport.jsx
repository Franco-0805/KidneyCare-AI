import { useEffect, useState } from 'react'
import SectionCard from '../components/SectionCard'
import { useReport } from '../context/ReportContext'
import { apiUrl } from '../api'

export default function MedicalReport() {
  // State
  const [selectedFile, setSelectedFile] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState([])

  const { report, setReport } = useReport()

  // Load report history when page opens
  useEffect(() => {
    loadHistory()
  }, [])

  // Load current user's report history
  async function loadHistory() {
    try {
      const token = localStorage.getItem('access_token')

      if (!token) {
        console.log('No access token found')
        return
      }

      const response = await fetch(
        apiUrl('/api/reports/history'),
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!response.ok) {
        console.error('Failed to load history:', response.status)
        return
      }

      const data = await response.json()
      console.log('Report history:', data)
      setHistory(data || [])
    } catch (err) {
      console.error('Failed to load history:', err)
    }
  }

  // Upload and analyze medical report
  async function analyzeReport() {
    if (!selectedFile) {
      setError('Please select a file first.')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Get JWT
      const token = localStorage.getItem('access_token')

      if (!token) {
        setError('Please sign in first.')
        return
      }

      // Create multipart/form-data
      const formData = new FormData()
      formData.append('file', selectedFile)

      // Send report to backend
      const response = await fetch(
        apiUrl('/api/reports/analyze'),
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        }
      )

      const data = await response.json()
      console.log('Analyze status:', response.status)
      console.log('Analyze data:', data)

      // Backend returned error
      if (!response.ok) {
        const errorMessage =
          typeof data.detail === 'string'
            ? data.detail
            : `${data.detail?.message ?? ''} ${data.detail?.reason ?? ''}`

        setError(errorMessage || 'Unable to analyze this report.')
        return
      }

      // Save report to global ReportContext
      setReport(data)
      setError('')

      // Reload history after successful upload
      await loadHistory()
    } catch (error) {
      console.error('Error occurred while analyzing report:', error)
      setError('Unable to connect to the server')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid-even">
      {/* Upload Medical Report */}
      <SectionCard>
        <h3 className="section-title">Upload medical report</h3>
        <p className="small muted" style={{ marginTop: 8 }}>
          PDF, JPG or PNG. Upload your laboratory report for AI-assisted
          extraction and interpretation.
        </p>

        <label className="upload-box">
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            style={{ display: 'none' }}
            onChange={(event) => {
              const file = event.target.files[0]
              setSelectedFile(file)

              // Clear old error when new file selected
              setError('')
            }}
          />

          <div style={{ fontSize: 34 }}>↑</div>
          <div style={{ fontWeight: 700, marginTop: 10 }}>
            {selectedFile ? selectedFile.name : 'Drop a report here'}
          </div>
          <div className="small muted" style={{ marginTop: 5 }}>
            {selectedFile ? 'File selected' : 'or click to browse'}
          </div>
        </label>

        {/* Analyze Button */}
        <button
          className="btn btn-primary"
          style={{ width: '100%', marginTop: 16 }}
          disabled={loading || !selectedFile}
          onClick={analyzeReport}
        >
          {loading ? 'Analyzing...' : 'Analyze report'}
        </button>

        {/* Error Message */}
        {error && (
          <div className="callout callout-amber" style={{ marginTop: 16 }}>
            <strong>Unable to analyze this file</strong>
            <div className="small" style={{ marginTop: 6 }}>
              {error}
            </div>
          </div>
        )}
      </SectionCard>

      {/* Report History */}
      <SectionCard>
        <h3 className="section-title">Report History</h3>

        {/* Empty History */}
        {history.length === 0 && (
          <div className="small muted" style={{ marginTop: 12 }}>
            No reports uploaded yet.
          </div>
        )}

        {/* History List */}
        {history.map((item) => (
          <div
            key={item.id}
            className="callout callout-blue"
            style={{ marginTop: 12, cursor: 'pointer' }}
            onClick={() => setReport(item)}
          >
            <div>
              <strong>{item.filename}</strong>
            </div>
            <div className="small muted" style={{ marginTop: 6 }}>
              {item.summary}
            </div>
            <div
              className="small muted"
              style={{ marginTop: 4, fontSize: '0.85rem' }}
            >
              {item.reportDate
                ? `Report date: ${new Date(`${item.reportDate}T00:00:00`).toLocaleDateString()}`
                : item.createdAt
                  ? `Uploaded: ${new Date(item.createdAt).toLocaleString()}`
                  : ''}
            </div>
          </div>
        ))}
      </SectionCard>

      {/* Current Report */}
      {report && (
        <div style={{ display: 'grid', gap: 22 }}>
          {/* Extracted Indicators */}
          <SectionCard>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <h3 className="section-title">Extracted indicators</h3>
              <span className="badge badge-success">OCR complete</span>
            </div>

            <div style={{ overflowX: 'auto', marginTop: 18 }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Indicator</th>
                    <th>Value</th>
                    <th>Status</th>
                    <th>Meaning</th>
                  </tr>
                </thead>
                <tbody>
                  {report.indicators?.map((indicator) => (
                    <tr key={indicator.name}>
                      <td>
                        <strong>{indicator.name}</strong>
                      </td>
                      <td>
                        {indicator.value} {indicator.unit}
                      </td>
                      <td
                        style={{
                          color:
                            indicator.status === 'high'
                              ? '#d97706'
                              : indicator.status === 'normal'
                                ? '#059669'
                                : '#2563eb',
                          fontWeight: 600
                        }}
                      >
                        {indicator.status}
                      </td>
                      <td
                        style={{
                          fontSize: '0.85rem',
                          color: '#6b7280',
                          lineHeight: 1.5
                        }}
                      >
                        {indicator.meaning}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>

          {/* AI Interpretation */}
          <SectionCard>
            <h3 className="section-title">AI interpretation</h3>
            <p
              className="small muted"
              style={{ lineHeight: 1.7, marginTop: 12 }}
            >
              {report.summary}
            </p>

            <div className="grid-even" style={{ marginTop: 16 }}>
              {/* Possible Conditions */}
              <div className="callout callout-amber">
                <div style={{ fontWeight: 700 }}>Possible concern</div>
                <div className="small" style={{ marginTop: 7 }}>
                  {report.possibleConditions?.map((condition) => (
                    <div key={condition} className="small">
                      {condition}
                    </div>
                  ))}
                </div>
              </div>

              {/* Follow Up */}
              <div className="callout callout-blue">
                <div style={{ fontWeight: 700 }}>Possible follow-up</div>
                <div className="small" style={{ marginTop: 7 }}>
                  {report.followUp?.map((item) => (
                    <div key={item} className="small">
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </SectionCard>
        </div>
      )}
    </div>
  )
}
