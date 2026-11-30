import { ArrowLeft, Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import Brand from '../components/Brand'

export default function NotFoundPage() {
  return <main className="not-found-page"><Brand /><span className="not-found-number">404</span><h1>Este caminho ainda não existe.</h1><p>Vamos encontrar algo interessante para você explorar.</p><Link className="button button-primary" to="/explorar"><Compass size={18} /> Ir para explorar</Link><Link className="not-found-back" to="/"><ArrowLeft size={15} /> Voltar ao início</Link></main>
}
