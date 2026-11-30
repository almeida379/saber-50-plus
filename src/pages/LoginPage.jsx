import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import TextField from '../components/TextField'
import { useApp } from '../context/AppContext'

export default function LoginPage() {
  const { isAuthenticated, authReady, isDemoMode, signIn, notify } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  if (!authReady) return <div className="session-loading" role="status">Verificando sua sessão segura…</div>
  if (isAuthenticated) return <Navigate to="/explorar" replace />
  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('Digite um e-mail válido para continuar.')
    if (!password.trim()) return setError('Digite sua senha para continuar.')
    setLoading(true)
    try {
      await signIn({ email, password })
      notify(isDemoMode ? 'Acesso ao modo demonstração realizado.' : 'Acesso realizado com segurança.')
      navigate(location.state?.from || '/explorar')
    } catch (loginError) {
      setError(loginError.message || 'Não foi possível entrar. Confira seus dados e tente novamente.')
    } finally {
      setLoading(false)
    }
  }
  return (
    <AuthLayout>
      <div className="auth-eyebrow"><span>Bem-vindo de volta</span><span className="eyebrow-line" /></div>
      <h1>Que bom ter você <em>por aqui.</em></h1>
      <p className="auth-intro">Entre para continuar aprendendo e compartilhando experiências.</p>
      <form className="auth-form" onSubmit={submit} noValidate>
        <TextField id="login-email" label="E-mail" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="voce@exemplo.com" required />
        <div className="password-field-wrap">
          <TextField id="login-password" label="Senha" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Digite sua senha" required />
          <button className="password-toggle" type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}>{showPassword ? <EyeOff size={19} /> : <Eye size={19} />}</button>
        </div>
        {error && <div className="inline-error" role="alert"><ShieldCheck size={18} />{error}</div>}
        <div className="auth-options"><span><LockKeyhole size={14} /> Seus dados ficam protegidos</span><Link to="/recuperar-senha">Esqueci minha senha</Link></div>
        <button className="button button-primary button-full" type="submit" disabled={loading}>{loading ? 'Entrando…' : 'Entrar'} <ArrowRight size={18} /></button>
      </form>
      <div className="auth-divider"><span>ou continue com</span></div>
      <button className="button button-google button-full" type="button" onClick={() => notify('A integração com Google será habilitada quando o serviço OAuth estiver configurado.', 'error')}><span className="google-mark">G</span> Entrar com Google</button>
      {isDemoMode && <div className="demo-hint"><span className="demo-hint-dot" /><span><strong>Modo demonstração</strong> — use qualquer e-mail válido e uma senha para conhecer a plataforma.</span></div>}
      <p className="auth-switch">Ainda não tem uma conta? <Link to="/cadastro">Criar conta gratuita</Link></p>
      <div className="auth-mini-note"><Mail size={15} />{isDemoMode ? 'Seus dados de acesso não são guardados nesta demonstração.' : 'Sua senha é protegida e nunca é armazenada no navegador.'}</div>
    </AuthLayout>
  )
}
