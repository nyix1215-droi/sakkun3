import { useEffect, useState } from 'react'

type ToastItem = { id: number; msg: string; type: 'ok'|'del'|'err' }
let _show: ((msg: string, type?: ToastItem['type']) => void) | null = null
export const toast = (msg: string, type: ToastItem['type'] = 'ok') => _show?.(msg, type)

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  useEffect(() => {
    _show = (msg, type = 'ok') => {
      const id = Date.now()
      setToasts(p => [...p, { id, msg, type }])
      setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 2200)
    }
    return () => { _show = null }
  }, [])
  return (
    <div style={{ position:'fixed', bottom:20, right:20, zIndex:200, display:'flex', flexDirection:'column', gap:8 }}>
      {toasts.map(t => (
        <div key={t.id} className="toast" style={{
          opacity:1,
          background: t.type==='del'?'#c0392b':t.type==='err'?'#e67e22':'#1a1a1a'
        }}>
          {t.type==='ok'?'✓ ':t.type==='del'?'🗑 ':'⚠ '}{t.msg}
        </div>
      ))}
    </div>
  )
}
