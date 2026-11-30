import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import TextField from '../components/TextField'
import { useApp } from '../context/AppContext'
import { authService } from '../services/authService'

export default function ForgotPasswordPage() {
  const { isDemoMode } = useApp()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('Digite um e-mail válido para continuar.')
    if (isDemoMode) { setSent(true); return }
    setLoading(true)
    try {
      await authService.requestPasswordReset(email)
      setSent(true)
    } catch (requestError) {
      setError(requestError.message || 'Não foi possível solicitar a recuperação agora.')
    } finally {
      setLoading(false)
    }
  }
  return (
    <AuthLayout>
      <Link className="back-link" to="/entrar"><ArrowLeft size={17} /> Voltar ao login</Link>
      {sent ? <div className="recovery-success">
        <span className="recovery-success-icon"><CheckCircle2 size={31} /></span>
        <div className="auth-eyebrow"><span>Solicitação registrada</span><span className="eyebrow-line" /></div>
        <h1>Seu acesso merece <em>cuidado.</em></h1>
        <p className="auth-intro">{isDemoMode ? 'No modo demonstração, nenhum e-mail foi enviado. A recuperação de senha estará disponível quando o serviço de e-mail for configurado.' : 'Se a recuperação estiver habilitada, você receberá as próximas instruções no endereço cadastrado.'}</p>
        <Link className="button button-primary button-full" to="/entrar">Voltar para entrar <ArrowLeft size={18} /></Link>
      </div> : <>
        <div className="auth-eyebrow"><span>Recuperação de acesso</span><span className="eyebrow-line" /></div>
        <h1>Vamos ajudar você a <em>voltar.</em></h1>
        <p className="auth-intro">Informe o e-mail usado no cadastro. Vamos mostrar o próximo passo para recuperar seu acesso.</p>
        <form className="auth-form" onSubmit={submit} noValidate>
          <TextField id="recovery-email" label="E-mail" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="voce@exemplo.com" required />
          {error && <div className="inline-error" role="alert">{error}</div>}
          <button className="button button-primary button-full" type="submit" disabled={loading}>{loading ? 'Enviando…' : 'Continuar'} <Mail size={18} /></button>
        </form>
      </>}
      <p className="auth-switch">Lembrou da senha? <Link to="/entrar">Voltar ao login</Link></p>
    </AuthLayout>
  )
}
