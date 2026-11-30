import { ArrowRight, BookOpen, CalendarClock, CheckCircle2, Clock3, Heart, MessageCircle, Sparkles, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Avatar from '../components/Avatar'
import EmptyState from '../components/EmptyState'
import { useApp } from '../context/AppContext'
import { isEnrolledBy, isInterestedBy, isLikedBy } from '../services/publicationPresentation'
import { activityService } from '../services/activityService'
import { enrollmentService } from '../services/enrollmentService'
import { isDemoMode } from '../services/apiClient'

const dateLabel = (value) => new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${value}T12:00:00`))

export default function ActivitiesPage() {
  const { currentUser, users, publications, notify } = useApp()
  const [apiParticipations, setApiParticipations] = useState([])
  const [apiHistory, setApiHistory] = useState([])
  const [apiLoading, setApiLoading] = useState(!isDemoMode)
  useEffect(() => {
    if (isDemoMode) return undefined
    let active = true
    Promise.all([enrollmentService.listMine(), activityService.listMine()])
      .then(([participationItems, historyItems]) => {
        if (!active) return
        setApiParticipations(participationItems || [])
        setApiHistory((historyItems || []).map((item) => ({
          kind: item.kind,
          post: item.publication,
          date: item.date,
          comment: item.comment,
          author: item.actor,
        })))
      })
      .catch((error) => { if (active) notify(error.message || 'Não foi possível carregar suas atividades.', 'error') })
      .finally(() => { if (active) setApiLoading(false) })
    return () => { active = false }
  }, [notify])
  const participations = isDemoMode
    ? publications.filter((item) => isEnrolledBy(item, currentUser.id) || isInterestedBy(item, currentUser.id))
    : apiParticipations
  const courseCount = participations.filter((item) => item.type === 'course').length
  const projectCount = participations.filter((item) => item.type === 'project').length
  const demoHistory = []
  publications.forEach((item) => {
    const author = item.author || users.find((user) => user.id === item.authorId)
    if (isEnrolledBy(item, currentUser.id)) demoHistory.push({ kind: 'enroll', post: item, date: item.createdAt })
    if (isInterestedBy(item, currentUser.id)) demoHistory.push({ kind: 'interest', post: item, date: item.createdAt })
    if (isLikedBy(item, currentUser.id)) demoHistory.push({ kind: 'like', post: item, date: item.createdAt })
    item.comments.filter((comment) => comment.authorId === currentUser.id).forEach((comment) => demoHistory.push({ kind: 'comment', post: item, date: comment.createdAt, comment }))
    if (item.authorId === currentUser.id) item.comments.filter((comment) => comment.authorId !== currentUser.id).forEach((comment) => demoHistory.push({ kind: 'received', post: item, date: comment.createdAt, comment, author: comment.author || users.find((user) => user.id === comment.authorId) || author }))
  })
  demoHistory.sort((a, b) => b.date.localeCompare(a.date))
  const history = isDemoMode ? demoHistory : apiHistory

  return (
    <div className="activities-page">
      <div className="activities-heading"><div><span className="section-eyebrow">ACOMPANHE SUA JORNADA</span><h1>Minhas atividades</h1><p>Veja onde você está aprendendo e as conexões que estão acontecendo.</p></div><span className="activities-heading-icon"><CalendarClock size={27} /></span></div>
      <section className="activity-overview"><div className="activity-overview-copy"><span className="activity-overview-icon"><Sparkles size={20} /></span><div><span className="section-eyebrow">SUA JORNADA DE APRENDIZADO</span><h2>Aprender é seguir em movimento.</h2><p>Cada curso e projeto é um novo encontro com algo que você ainda pode descobrir.</p></div></div><div className="activity-overview-stats"><div><strong>{courseCount}</strong><span>cursos</span></div><span className="activity-stat-divider" /><div><strong>{projectCount}</strong><span>projetos</span></div></div></section>

      <section className="activities-list-section"><div className="section-heading"><div><span className="section-eyebrow">O QUE ESTÁ EM ANDAMENTO</span><h2>Minhas participações</h2></div><span className="result-label">{participations.length} no total</span></div>
        {apiLoading ? <div className="session-loading" role="status">Carregando suas participações…</div> : participations.length ? <div className="activity-participation-grid">{participations.map((item) => {
          const author = item.author || users.find((user) => user.id === item.authorId)
          const isCourse = item.type === 'course'
          return <article className="activity-participation-card" key={item.id}><Link to={`/publicacao/${item.id}`} className="activity-card-image"><img src={item.cover || '/cover-placeholder.svg'} alt="" loading="lazy" /><span className={`publication-type type-${item.type}`}>{isCourse ? 'Curso' : 'Projeto'}</span></Link><div className="activity-card-body"><div className="activity-card-title-row"><span className={`activity-status ${isCourse ? 'status-enrolled' : 'status-interested'}`}><span />{isCourse ? 'Inscrito' : 'Tenho interesse'}</span><span className="activity-type-mini">{isCourse ? <BookOpen size={14} /> : <Users size={14} />}{item.category}</span></div><Link to={`/publicacao/${item.id}`} className="activity-card-title"><h3>{item.title}</h3></Link><span className="activity-card-author"><Avatar user={author} size="xs" /> Criado por {author?.name}</span><div className="activity-progress"><div><span>{isCourse ? 'Sua aprendizagem' : 'Situação do projeto'}</span><strong>{isCourse ? `${item.lessons.length} aulas disponíveis` : 'Aguardando novos encontros'}</strong></div><div className="progress-track"><span style={{ width: isCourse ? '30%' : '12%' }} /></div></div><Link className="button button-secondary button-full" to={`/publicacao/${item.id}`}>{isCourse ? 'Continuar curso' : 'Ver projeto'} <ArrowRight size={16} /></Link></div></article>
        })}</div> : <EmptyState title="Sua jornada começa com uma descoberta" description="Explore cursos e projetos e escolha uma experiência para acompanhar." action="Explorar conteúdos" to="/explorar" />}
      </section>

      <section className="activity-history-section"><div className="section-heading"><div><span className="section-eyebrow">CADA PASSO CONTA</span><h2>Histórico de atividades</h2></div><span className="history-count"><Clock3 size={15} /> {history.length} registros</span></div>{history.length ? <div className="activity-timeline">{history.map((item, index) => <article className="timeline-entry" key={`${item.kind}-${item.post.id}-${item.comment?.id || index}`}><span className={`timeline-icon timeline-${item.kind}`}>{item.kind === 'enroll' ? <BookOpen size={17} /> : item.kind === 'interest' ? <Users size={17} /> : item.kind === 'like' ? <Heart size={17} /> : item.kind === 'comment' ? <MessageCircle size={17} /> : <CheckCircle2 size={17} />}</span><div className="timeline-content"><p>{item.kind === 'enroll' ? <>Você se inscreveu em <Link to={`/publicacao/${item.post.id}`}>{item.post.title}</Link></> : item.kind === 'interest' ? <>Você demonstrou interesse em <Link to={`/publicacao/${item.post.id}`}>{item.post.title}</Link></> : item.kind === 'like' ? <>Você curtiu <Link to={`/publicacao/${item.post.id}`}>{item.post.title}</Link></> : item.kind === 'comment' ? <>Você comentou em <Link to={`/publicacao/${item.post.id}`}>{item.post.title}</Link></> : <><strong>{item.author?.name || 'Uma pessoa da comunidade'}</strong> comentou em <Link to={`/publicacao/${item.post.id}`}>{item.post.title}</Link></>}</p>{item.comment && <blockquote>{item.comment.text}</blockquote>}<span className="timeline-date">{dateLabel(item.date)}</span></div><Link className="timeline-open" to={`/publicacao/${item.post.id}`} aria-label={`Abrir ${item.post.title}`}><ArrowRight size={17} /></Link></article>)}</div> : <div className="history-empty"><Clock3 size={20} /><p>Suas inscrições, interesses, curtidas e comentários aparecerão aqui.</p></div>}</section>
      <footer className="app-footer"><span>© 2026 Saber 50+ · Projeto acadêmico UNINASSAU Aracaju</span><span>Aprender junto faz a vida crescer.</span></footer>
    </div>
  )
}
