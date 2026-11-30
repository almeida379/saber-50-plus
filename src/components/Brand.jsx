import { BookOpenCheck } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Brand({ compact = false, dark = false }) {
  return (
    <Link className={`brand ${compact ? 'brand-compact' : ''} ${dark ? 'brand-light' : ''}`} to="/explorar" aria-label="Saber 50+ — página inicial">
      <span className="brand-mark"><BookOpenCheck size={23} strokeWidth={2.1} aria-hidden="true" /></span>
      <span className="brand-name">Saber <b>50+</b>{!compact && <small>Experiência que inspira</small>}</span>
    </Link>
  )
}
