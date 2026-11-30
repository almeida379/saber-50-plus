import { Bell, Menu, Search, X } from 'lucide-react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useApp } from '../context/AppContext'
import AccessibilityControls from './AccessibilityControls'
import Avatar from './Avatar'
import Brand from './Brand'
import Sidebar from './Sidebar'

export default function AppLayout() {
  const { currentUser } = useApp()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [pendingSearch, setPendingSearch] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const isExplore = location.pathname === '/explorar'
  const openSearch = () => {
    if (isExplore) document.getElementById('explore-search')?.focus()
    else { setPendingSearch(true); navigate('/explorar') }
  }
  useEffect(() => {
    if (!isExplore || !pendingSearch) return
    window.requestAnimationFrame(() => document.getElementById('explore-search')?.focus())
    setPendingSearch(false)
  }, [isExplore, pendingSearch])
  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (isExplore) document.getElementById('explore-search')?.focus()
        else { setPendingSearch(true); navigate('/explorar') }
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [isExplore, navigate])
  return (
    <div className="app-frame">
      {mobileOpen && <button className="mobile-scrim" type="button" onClick={() => setMobileOpen(false)} aria-label="Fechar menu" />}
      <div className={`mobile-sidebar ${mobileOpen ? 'mobile-sidebar-open' : ''}`}>
        <button type="button" className="mobile-close icon-button" onClick={() => setMobileOpen(false)} aria-label="Fechar menu"><X size={21} /></button>
        <Sidebar />
      </div>
      <div className="desktop-sidebar"><Sidebar /></div>
      <div className="main-column">
        <header className="topbar">
          <button type="button" className="icon-button mobile-menu-button" aria-label="Abrir menu" onClick={() => setMobileOpen(true)}><Menu size={23} /></button>
          <div className="mobile-brand"><Brand compact /></div>
          <button type="button" className="topbar-search" onClick={openSearch} aria-label="Buscar cursos, projetos e pessoas">
            <Search size={18} aria-hidden="true" />
            <span>{isExplore ? 'Busque cursos, projetos e pessoas' : 'Explore novos conhecimentos'}</span>
            <kbd>⌘ K</kbd>
          </button>
          <AccessibilityControls />
          <button type="button" className="topbar-alert" aria-label="Ver minhas atividades" onClick={() => navigate('/atividades')}><Bell size={20} /><span className="alert-dot" /></button>
          <button type="button" className="topbar-profile" onClick={() => navigate('/perfil')} aria-label={`Abrir perfil de ${currentUser?.name}`}><Avatar user={currentUser} size="sm" /></button>
        </header>
        <main className="page-content" id="main-content"><Outlet /></main>
      </div>
    </div>
  )
}
