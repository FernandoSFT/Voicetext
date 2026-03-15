import { useState, useEffect, useRef } from 'react'

declare global {
  interface Window {
    ipcRenderer: {
      on(channel: string, func: (...args: any[]) => void): void;
      off(channel: string, func: (...args: any[]) => void): void;
      send(channel: string, ...args: any[]): void;
      removeAllListeners(channel: string): void;
    }
  }
}

function App() {
  const [isRecording, setIsRecording] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [transcripts, setTranscripts] = useState<{text: string, time: Date}[]>([])
  const [status, setStatus] = useState('Listo')

  useEffect(() => {
    if (window.ipcRenderer) {
      window.ipcRenderer.send('recording-state-changed', isRecording)
      
      const handleTranscription = (text: string) => {
        setTranscripts(prev => [{ text, time: new Date() }, ...prev.slice(0, 49)])
        setStatus('Transcrito')
        setTimeout(() => setStatus('Listo'), 3000)
      }
      const handleToggle = () => setIsRecording(prev => !prev)

      window.ipcRenderer.on('transcription-result', handleTranscription)
      window.ipcRenderer.on('toggle-dictation', handleToggle)

      return () => {
        window.ipcRenderer.off('transcription-result', handleTranscription)
        window.ipcRenderer.off('toggle-dictation', handleToggle)
      }
    }
  }, [isRecording])

  const toggleExpand = () => {
    const next = !expanded
    setExpanded(next)
    window.ipcRenderer?.send('resize-panel', next)
  }

  const copyLast = () => {
    if (transcripts.length > 0) {
      navigator.clipboard.writeText(transcripts[0].text)
      setStatus('Copiado!')
      setTimeout(() => setStatus('Listo'), 2000)
    }
  }

  const lastText = transcripts.length > 0 ? transcripts[0].text : ''

  if (!expanded) {
    return (
      <div className="minibar" title="Arrastra desde aquí para mover">
        {/* Manejador de Arrastre */}
        <div className="drag-handle">
          <span></span><span></span><span></span>
        </div>

        {/* Botón Grabar */}
        <button 
          className={`btn rec ${isRecording ? 'active' : ''}`}
          onClick={() => setIsRecording(!isRecording)}
        >
          {isRecording ? '⏹' : '🎙'}
        </button>

        {/* Texto (Zona de Arrastre también) */}
        <div className={`text-line ${isRecording ? 'active' : ''}`}>
          {isRecording ? 'Escuchando voces...' : (lastText || 'VozLibre preparada')}
        </div>

        {/* Acciones Rápidas */}
        <button className="btn" onClick={copyLast} title="Copiar última" style={{fontSize: '12px'}}>📋</button>
        <button className="btn" onClick={toggleExpand} title="Ver historial">▼</button>
        <button className="btn" onClick={() => window.ipcRenderer?.send('quit-app')} title="Cerrar">✕</button>
      </div>
    )
  }

  return (
    <div className="expanded-panel">
      <div className="expanded-header">
        <div className="drag-handle"><span></span><span></span></div>
        <span className="exp-title">VozLibre Historial</span>
        <button className="btn" onClick={toggleExpand} style={{width: 24, height: 24}}>▲</button>
        <button className="btn" onClick={() => window.ipcRenderer?.send('quit-app')} style={{width: 24, height: 24}}>✕</button>
      </div>
      <div className="exp-content">
        {transcripts.length === 0 ? (
          <div style={{display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', height:'100%', opacity:0.3}}>
            <span style={{fontSize: 24}}>🎙️</span>
            <span style={{fontSize: 10}}>Sin mensajes</span>
          </div>
        ) : (
          transcripts.map((t, i) => (
            <div key={i} className="item" onClick={() => navigator.clipboard.writeText(t.text)}>
              <div className="item-text">{t.text}</div>
              <div className="item-meta">{t.time.toLocaleTimeString()} · Click para copiar</div>
            </div>
          ))
        )}
      </div>
      <div style={{padding: 4, textAlign:'center', fontSize: 9, opacity: 0.5, borderTop: '1px solid rgba(255,255,255,0.1)'}}>
        Estado: {status}
      </div>
    </div>
  )
}

export default App
