import SectionCard from '../components/SectionCard'
import {useState, useEffect} from "react";
import { useReport } from "../context/ReportContext";

export default function MedicalReport() {
  // state
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const { report, setReport } = useReport();

  // load history to ui
  useEffect(() => {
    loadHistory();
  }, []);

  async function loadHistory() {
    try {
      const response = await fetch("http://127.0.0.1:8000/api/reports/history");
      if (!response.ok) return;
      const data = await response.json();
      setHistory(data || []);
    } catch (err) {
      console.error('Failed to load history', err);
    }
  }





  async function analyzeReport() {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch("http://127.0.0.1:8000/api/reports/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      console.log("status:", response.status);
      console.log("data:", data);

      if (!response.ok) {
        const errorMessage =
          typeof data.detail === "string"
            ? data.detail
            : `${data.detail?.message ?? ""} ${data.detail?.reason ?? ""}`;
        setError(errorMessage);
        return;
      }

      setError("");
      setReport(data);
      // refresh history
      loadHistory();
    } catch (error) {
      console.error("Error occurred while analyzing report:", error);
      setError("Unable connect to the server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid-even">
      <SectionCard>
        <h3 className="section-title">Upload medical report</h3>
        <p className="small muted" style={{ marginTop: 8 }}>
          PDF, JPG or PNG. This UI currently simulates OCR extraction.
        </p>

        <label className="upload-box">
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            style={{ display: 'none' }}
            onChange={(event) => {
              const file = event.target.files[0];
              setSelectedFile(file);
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

        <button
          className="btn btn-primary"
          style={{ width: '100%', marginTop: 16 }}
          disabled={loading || !selectedFile}
          onClick={analyzeReport}
        >
          {loading ? 'Analyzing...' : 'Run demo analysis'}
        </button>

        {error && (
          <div className="callout callout-amber" style={{ marginTop: 16 }}>
            <strong>Unable to analyze this file</strong>
            <div className="small" style={{ marginTop: 6 }}>
              {error}
            </div>
          </div>
        )}
      </SectionCard>

      <SectionCard>
        <h3 className="section-title">Report History</h3>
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
            <div className="small muted" style={{ marginTop: 4, fontSize: '0.85rem' }}>
              {item.createdAt ? new Date(item.createdAt).toLocaleString() : ''}
            </div>
          </div>
        ))}
      </SectionCard>

      {report && (
        <div style={{ display: 'grid', gap: 22 }}>
          <SectionCard>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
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
                  {report.indicators.map((indicator) => (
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
                          fontWeight: 600,
                        }}
                      >
                        {indicator.status}
                      </td>

                      <td
                        style={{ fontSize: '0.85rem', color: '#6b7280', lineHeight: 1.5 }}
                      >
                        {indicator.meaning}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>

          <SectionCard>
            <h3 className="section-title">AI interpretation</h3>
            <p className="small muted" style={{ lineHeight: 1.7, marginTop: 12 }}>
              {report.summary}
            </p>
            <div className="grid-even" style={{ marginTop: 16 }}>
              <div className="callout callout-amber">
                <div style={{ fontWeight: 700 }}>Possible concern</div>
                <div className="small" style={{ marginTop: 7 }}>
                  {report.possibleConditions.map((condition) => (
                    <div key={condition} className="small">
                      {condition}
                    </div>
                  ))}
                </div>
              </div>
              <div className="callout callout-blue">
                <div style={{ fontWeight: 700 }}>Possible follow-up</div>
                <div className="small" style={{ marginTop: 7 }}>
                  {report.followUp.map((item) => (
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
  );
}
