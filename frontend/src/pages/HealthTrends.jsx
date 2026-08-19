import { Line } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend } from 'chart.js'
import SectionCard from '../components/SectionCard'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend)

const labels = ['Mar','Apr','May','Jun','Jul','Aug']

export default function HealthTrends() {
  const uric = { labels, datasets:[{label:'Uric Acid', data:[485,470,455,468,450,460], tension:.35}] }
  const egfr = { labels, datasets:[{label:'eGFR', data:[94,95,95,96,95,96], tension:.35}] }
  const options = { responsive:true, plugins:{legend:{display:false}} }

  return (
    <>
      <div className="grid-even">
        <SectionCard>
          <h3 className="section-title">Uric acid trend</h3>
          <div className="small muted" style={{marginTop:4}}>Mock historical values</div>
          <div style={{marginTop:18}}><Line data={uric} options={options} /></div>
        </SectionCard>

        <SectionCard>
          <h3 className="section-title">eGFR trend</h3>
          <div className="small muted" style={{marginTop:4}}>Mock historical values</div>
          <div style={{marginTop:18}}><Line data={egfr} options={options} /></div>
        </SectionCard>
      </div>

      <SectionCard style={{marginTop:22}}>
        <h3 className="section-title">AI progress summary</h3>
        <p className="small muted" style={{lineHeight:1.7, marginBottom:0}}>
          Kidney filtration appears stable in this demo data. Uric acid has fluctuated above the selected target range and may benefit from continued lifestyle review and clinician-guided follow-up.
        </p>
      </SectionCard>
    </>
  )
}
