import { useState } from 'react'
import { apiUrl } from '../api'

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    {role:'ai', text:'Hi! I can explain kidney-related indicators, help you understand your latest report, and discuss diet or lifestyle questions. I provide educational guidance and do not replace your doctor.'},
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const send = async () => {
    const question = input.trim()
    if (!question || loading) return

    const token = localStorage.getItem('access_token')
    if (!token) {
      setError('Please sign in before using the AI assistant.')
      return
    }

    const conversationHistory = messages.slice(-10)
    setMessages(current => [...current, {role:'user', text:question}])
    setInput('')
    setError('')
    setLoading(true)

    try {
      const response = await fetch(apiUrl('/api/assistant/chat'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          question,
          history: conversationHistory,
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(
          typeof data.detail === 'string'
            ? data.detail
            : 'Unable to get an answer right now.'
        )
      }

      setMessages(current => [
        ...current,
        {role:'ai', text:data.answer},
      ])
    } catch (err) {
      setError(err.message || 'Unable to connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card chat-shell">
      <div className="card-pad" style={{display:'flex', justifyContent:'space-between', alignItems:'center', borderBottom:'1px solid #e2e8f0'}}>
        <div>
          <h3 className="section-title">AI Kidney Health Assistant</h3>
          <div className="small muted" style={{marginTop:4}}>Answers can use your uploaded report data.</div>
        </div>
        <span className="badge badge-success">AI-assisted</span>
      </div>

      <div className="chat-body">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`chat-bubble ${m.role === 'user' ? 'chat-user' : 'chat-ai'}`}
            style={{whiteSpace:'pre-wrap'}}
          >
            {m.text}
          </div>
        ))}
        {loading && (
          <div className="chat-bubble chat-ai">Thinking…</div>
        )}
        {error && (
          <div className="callout callout-amber" style={{marginTop:12}}>
            {error}
          </div>
        )}
      </div>

      <div className="chat-input-row">
        <input className="input" value={input} onChange={e => setInput(e.target.value)}
          placeholder="Ask about your report, food, or kidney health..."
          disabled={loading}
          onKeyDown={e => e.key === 'Enter' && send()} />
        <button className="btn btn-primary" disabled={loading || !input.trim()} onClick={send}>
          {loading ? 'Sending…' : 'Send'}
        </button>
      </div>
    </div>
  )
}
