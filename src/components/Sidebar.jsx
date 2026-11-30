import { Bell, Compass, HeartHandshake, LayoutGrid, LogOut, PlusCircle, UserRound } from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Avatar from './Avatar'
import Brand from './Brand'

const navItems = [
  { to: '/explorar', label: 'Explorar', icon: Compass },
  { to: '/criar', label: 'Criar conteúdo', icon: PlusCircle },
  { to: '/atividades', label: 'Minhas atividades', icon: Bell },
  { to: '/perfil', label: 'Meu perfil', icon: UserRound },
]

export default function Sidebar() {
  const { currentUser, signOut, notify } = useApp()
  const navigate = useNavigate()
  const exit = () => {
    signOut()
    notify('Você saiu da demonstração.')
    navigate('/entrar')
  }
  return (
    <aside className="sidebar">
      <div className="sidebar-brand"><Brand /></div>
      <p className="nav-label">MENU PRINCIPAL</p>
      <nav className="side-nav" aria-label="Navegação principal">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/explorar'} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Icon size={20} strokeWidth={1.9} aria-hidden="true" /><span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-community">
        <div className="community-icon"><HeartHandshake size={21} aria-hidden="true" /></div>
        <strong>Conhecimento floresce em comunidade.</strong>
        <p>Compartilhe o que sabe. Descubra o que ainda pode aprender.</p>
      </div>
      <div className="sidebar-bottom">
        <div className="sidebar-user">
          <Avatar user={currentUser} size="sm" />
          <span className="sidebar-user-info"><strong>{currentUser?.name}</strong><small>{currentUser?.city}</small></span>
        </div>
        <button className="signout-button" type="button" onClick={exit}><LogOut size={18} aria-hidden="true" /> Sair</button>
      </div>
    </aside>
  )
}
