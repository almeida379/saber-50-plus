import { CircleCheck, CircleAlert, X } from 'lucide-react'
import { useApp } from '../context/AppContext'

export default function ToastViewport() {
  const { toast, dismissToast } = useApp()
  if (!toast) return null
  const Icon = toast.kind === 'error' ? CircleAlert : CircleCheck
  return (
    <div className={`toast toast-${toast.kind}`} role={toast.kind === 'error' ? 'alert' : 'status'}>
      <Icon size={21} aria-hidden="true" />
      <span>{toast.message}</span>
      <button type="button" className="icon-button toast-close" onClick={dismissToast} aria-label="Fechar mensagem"><X size={18} /></button>
    </div>
  )
}
