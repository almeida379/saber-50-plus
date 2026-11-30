import { useEffect } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { AppProvider, useApp } from './context/AppContext'
import AppLayout from './components/AppLayout'
import ToastViewport from './components/ToastViewport'
import ActivitiesPage from './pages/ActivitiesPage'
import CreateContentPage from './pages/CreateContentPage'
import ExplorePage from './pages/ExplorePage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import ProfilePage from './pages/ProfilePage'
import PublicationDetailPage from './pages/PublicationDetailPage'
import RegisterPage from './pages/RegisterPage'

function RequireAuth() {
  const { isAuthenticated, authReady } = useApp()
  const location = useLocation()
  if (!authReady) return <div className="session-loading" role="status">Verificando sua sessão segura…</div>
  if (!isAuthenticated) return <Navigate to="/entrar" replace state={{ from: location.pathname }} />
  return <Outlet />
}

function HomeRedirect() {
  const { isAuthenticated, authReady } = useApp()
  if (!authReady) return <div className="session-loading" role="status">Verificando sua sessão segura…</div>
  return <Navigate to={isAuthenticated ? '/explorar' : '/entrar'} replace />
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'auto' }) }, [pathname])
  return null
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <a className="skip-link" href="#main-content">Pular para o conteúdo</a>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/entrar" element={<LoginPage />} />
        <Route path="/cadastro" element={<RegisterPage />} />
        <Route path="/recuperar-senha" element={<ForgotPasswordPage />} />
        <Route element={<RequireAuth />}>
          <Route element={<AppLayout />}>
            <Route path="/explorar" element={<ExplorePage />} />
            <Route path="/criar" element={<CreateContentPage />} />
            <Route path="/publicacao/:id" element={<PublicationDetailPage />} />
            <Route path="/perfil" element={<ProfilePage />} />
            <Route path="/perfil/:userId" element={<ProfilePage />} />
            <Route path="/atividades" element={<ActivitiesPage />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <ToastViewport />
    </BrowserRouter>
  )
}

export default function App() {
  return <AppProvider><AppRoutes /></AppProvider>
}
