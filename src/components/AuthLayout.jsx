import { ArrowLeft, ArrowRight, Flower2, HeartHandshake, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import AccessibilityControls from './AccessibilityControls'
import Brand from './Brand'

export default function AuthLayout({ children, backTo = '/entrar' }) {
  return (
    <main className="auth-page">
      <section className="auth-left">
        <div className="auth-top"><Brand /><AccessibilityControls /></div>
        <div className="auth-content">{children}</div>
        <p className="auth-footnote">Um espaço para aprender, ensinar e fazer novas conexões.</p>
      </section>
      <aside className="auth-visual">
        <div className="auth-decoration auth-decoration-one" />
        <div className="auth-decoration auth-decoration-two" />
        <div className="auth-visual-content">
          <div className="auth-pill"><Sparkles size={15} /> SABER É UM CAMINHO COMPARTILHADO</div>
          <h2>O que a vida ensinou a você pode inspirar alguém.</h2>
          <p>Troque experiências, descubra novos interesses e aprenda em boa companhia.</p>
          <div className="auth-community-row"><div className="auth-avatars"><span>IN</span><span>HC</span><span>AB</span><span>+</span></div><span>Gente de todos os caminhos, aprendendo junto</span></div>
          <div className="auth-quote"><HeartHandshake size={20} /><span>“A experiência de cada pessoa é um presente para a comunidade.”</span></div>
        </div>
        <div className="auth-orbit auth-orbit-one"><Flower2 size={28} /></div>
        <div className="auth-orbit auth-orbit-two"><span>50+</span></div>
        <div className="auth-visual-footer"><Link to={backTo}><ArrowLeft size={15} /> Voltar ao Saber 50+</Link><span>Aracaju, Sergipe</span></div>
        <div className="auth-visual-mark"><ArrowRight size={16} /></div>
      </aside>
    </main>
  )
}
