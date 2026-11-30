import { BookOpen, Search } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function EmptyState({ title = 'Ainda não há conteúdos por aqui', description = 'Quando houver novidades, elas aparecerão nesta área.', action, to, icon = 'book' }) {
  const Icon = icon === 'search' ? Search : BookOpen
  const actionLabel = typeof action === 'string' ? action : action?.label
  return (
    <div className="empty-state">
      <span className="empty-icon"><Icon size={25} aria-hidden="true" /></span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action && (to ? <Link className="button button-secondary" to={to}>{actionLabel}</Link> : <button className="button button-secondary" type="button" onClick={typeof action === 'object' ? action.onClick : undefined}>{actionLabel}</button>)}
    </div>
  )
}
