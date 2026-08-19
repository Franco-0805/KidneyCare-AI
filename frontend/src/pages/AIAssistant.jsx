import { useState } from 'react'
import SectionCard from '../components/SectionCard'

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    {role:'ai', text:'Hi! I can explain kidney-related indicators, help you understand your report, and discuss diet or lifestyle questions. I do not replace a doctor.'},
    {role:'user', text:'Is beef hotpot suitable for me?'},
    {role:'ai', text:'Because the demo profile shows elevated uric acid, I would classify beef hotpot as something to limit rather than eat frequently. A smaller meat portion and less broth would generally be preferable.'},
  ])
  const [input, setInput] = useState('')

  const send = () => {
    if (!input.trim()) return
    setMessages([...messages,
      {role:'user', text:input.trim()},
      {role:'ai', text:'This is a UI prototype response. In the final system, this reply will come from the LLM/RAG backend using the user profile and uploaded reports.'},
    ])
    setInput('')
  }

  return (
    <div className="card chat-shell">
      <div className="card-pad" style={{display:'flex', justifyContent:'space-between', alignItems:'center', borderBottom:'1px solid #e2e8f0'}}>
        <div>
          <h3 className="section-title">AI Kidney Health Assistant</h3>
          <div className="small muted" style={{marginTop:4}}>Answers can use your uploaded report data.</div>
        </div>
        <span className="badge badge-success">Online</span>
      </div>

      <div className="chat-body">
        {messages.map((m, i) => (
          <div key={i} className={`chat-bubble ${m.role === 'user' ? 'chat-user' : 'chat-ai'}`}>{m.text}</div>
        ))}
      </div>

      <div className="chat-input-row">
        <input className="input" value={input} onChange={e => setInput(e.target.value)}
          placeholder="Ask about your report, food, or kidney health..."
          onKeyDown={e => e.key === 'Enter' && send()} />
        <button className="btn btn-primary" onClick={send}>Send</button>
      </div>
    </div>
  )
}
