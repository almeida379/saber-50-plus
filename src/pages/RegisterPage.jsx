import { ArrowRight, Eye, EyeOff, UserRoundPlus } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import TextField from '../components/TextField'
import { useApp } from '../context/AppContext'

export default function RegisterPage() {
  const { isAuthenticated, authReady, isDemoMode, register, notify } = useApp()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', city: '', bio: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  if (!authReady) return <div className="session-loading" role="status">Verificando sua sessão segura…</div>
  if (isAuthenticated) return <Navigate to="/explorar" replace />
  const change = (key) => (event) => setForm((previous) => ({ ...previous, [key]: event.target.value }))
  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (form.name.trim().length < 3) return setError('Informe seu nome completo com pelo menos 3 caracteres.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError('Digite um e-mail válido.')
    if (form.password.length < 12) return setError('Crie uma senha com pelo menos 12 caracteres.')
    if (form.password !== form.confirm) return setError('A confirmação precisa ser igual à senha informada.')
    if (form.city.trim().length < 2) return setError('Informe seu município para aproximar você da comunidade.')
    setLoading(true)
    try {
      await register({ name: form.name, email: form.email, password: form.password, city: form.city, bio: form.bio })
      notify(isDemoMode ? 'Seu perfil de demonstração está pronto. Seja bem-vindo(a)!' : 'Conta criada com segurança. Seja bem-vindo(a)!')
      navigate('/explorar')
    } catch (registerError) {
      setError(registerError.message || 'Não foi possível criar a conta. Confira seus dados e tente novamente.')
    } finally {
      setLoading(false)
    }
  }
  return (
    <AuthLayout>
      <div className="auth-eyebrow"><span>Faça parte da comunidade</span><span className="eyebrow-line" /></div>
      <h1>Seu próximo capítulo <em>começa aqui.</em></h1>
      <p className="auth-intro">Crie seu perfil para aprender, ensinar e encontrar pessoas com interesses em comum.</p>
      <form className="auth-form auth-form-register" onSubmit={submit} noValidate>
        <TextField id="register-name" label="Nome completo" autoComplete="name" value={form.name} onChange={change('name')} placeholder="Como podemos chamar você?" required />
        <TextField id="register-email" label="E-mail" type="email" autoComplete="email" value={form.email} onChange={change('email')} placeholder="voce@exemplo.com" required />
        <div className="auth-grid-2">
          <div className="password-field-wrap"><TextField id="register-password" label="Senha" type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={form.password} onChange={change('password')} placeholder="Mínimo 12 caracteres" required /><button className="password-toggle" type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
          <TextField id="register-confirm" label="Confirmar senha" type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={form.confirm} onChange={change('confirm')} placeholder="Repita a senha" required />
        </div>
        <TextField id="register-city" label="Município" autoComplete="address-level2" value={form.city} onChange={change('city')} placeholder="Ex.: Aracaju, SE" required />
        <TextField id="register-bio" label="Conte um pouco sobre você" as="textarea" rows={3} value={form.bio} onChange={change('bio')} placeholder="Uma apresentação breve (opcional)" maxLength={280} />
        <p className="privacy-note">{isDemoMode ? 'No modo demonstração, sua senha não é salva e o cadastro não cria uma conta real.' : 'Use uma senha exclusiva com pelo menos 12 caracteres. Ela será armazenada apenas como hash seguro no servidor.'}</p>
        {error && <div className="inline-error" role="alert">{error}</div>}
        <button className="button button-primary button-full" type="submit" disabled={loading}>{loading ? 'Criando perfil…' : 'Criar meu perfil'} <UserRoundPlus size={18} /></button>
      </form>
      <p className="auth-switch">Já faz parte da comunidade? <Link to="/entrar">Entrar na minha conta</Link></p>
    </AuthLayout>
  )
}
