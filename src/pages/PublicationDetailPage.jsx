import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Check, CirclePlay, Heart, Link2, MapPin, MessageCircle, MoreHorizontal, Share2, Sparkles, Users, UserPlus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import Avatar from '../components/Avatar'
import EmptyState from '../components/EmptyState'
import { useApp } from '../context/AppContext'
import { commentCount, enrollmentCount, interestCount, isEnrolledBy, isInterestedBy, isLikedBy, likeCount } from '../services/publicationPresentation'
import { isApiMode } from '../services/apiClient'

const dateLabel = (date) => new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${date}T12:00:00`))

export default function PublicationDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { currentUser, users, publications, loadPublication, toggleLike, addComment, toggleParticipation, notify } = useApp()
  const [comment, setComment] = useState('')
  const [commentBusy, setCommentBusy] = useState(false)
  const [participationBusy, setParticipationBusy] = useState(false)
  const [detailLoading, setDetailLoading] = useState(isApiMode)
  const [detailFailed, setDetailFailed] = useState(false)
  const publication = publications.find((item) => item.id === id)
  useEffect(() => {
    if (!isApiMode || publication?.commentsLoaded) { setDetailLoading(false); return undefined }
    let active = true
    setDetailFailed(false)
    setDetailLoading(true)
    loadPublication(id)
      .catch((error) => {
        if (!active) return
        setDetailFailed(true)
        notify(error.message || 'Não foi possível carregar este conteúdo.', 'error')
      })
      .finally(() => { if (active) setDetailLoading(false) })
    return () => { active = false }
  }, [id, isApiMode, loadPublication, notify, publication?.commentsLoaded])
  if (!publication && detailLoading) return <div className="session-loading" role="status">Carregando publicação…</div>
  if (!publication && detailFailed) return <EmptyState title="Não foi possível abrir este conteúdo" description="Ele pode ter sido removido ou sua conexão foi interrompida." action="Voltar a explorar" to="/explorar" />
  if (!publication) return <Navigate to="/explorar" replace />
  if (publication.status === 'draft') return <Navigate to={publication.authorId === currentUser?.id ? `/criar?edit=${publication.id}` : '/explorar'} replace />
  const author = publication.author || users.find((user) => user.id === publication.authorId)
  const comments = publication.comments || []
  const isAuthor = currentUser?.id === publication.authorId
  const liked = Boolean(currentUser && isLikedBy(publication, currentUser.id))
  const enrolled = Boolean(currentUser && isEnrolledBy(publication, currentUser.id))
  const interested = Boolean(currentUser && isInterestedBy(publication, currentUser.id))
  const participantCount = publication.type === 'course' ? enrollmentCount(publication) : interestCount(publication)
  const onLike = async () => {
    try { await toggleLike(publication.id) }
    catch (error) { notify(error.message || 'Não foi possível registrar sua curtida.', 'error') }
  }
  const submitComment = async (event) => {
    event.preventDefault()
    if (comment.trim().length < 2) return notify('Escreva um comentário antes de publicar.', 'error')
    setCommentBusy(true)
    try {
      const created = await addComment(publication.id, comment)
      if (created) { setComment(''); notify('Seu comentário foi adicionado à conversa.') }
    } catch (error) { notify(error.message || 'Não foi possível publicar o comentário.', 'error') }
    finally { setCommentBusy(false) }
  }
  const changeParticipation = async () => {
    setParticipationBusy(true)
    try {
      await toggleParticipation(publication.id, publication.type === 'course' ? 'enroll' : 'interest')
      notify(publication.type === 'course' ? enrolled ? 'Inscrição cancelada.' : 'Inscrição confirmada! Você já pode acompanhar este curso em Minhas atividades.' : interested ? 'Interesse removido.' : 'Interesse registrado. Você encontra o projeto em Minhas atividades.')
    } catch (error) { notify(error.message || 'Não foi possível atualizar sua participação.', 'error') }
    finally { setParticipationBusy(false) }
  }
  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: publication.title, text: `Conheça ${publication.title} no Saber 50+`, url })
      else if (navigator.clipboard) { await navigator.clipboard.writeText(url); notify('Link copiado. Compartilhe com quem possa se interessar!') }
      else notify(`Copie este endereço para compartilhar: ${url}`)
    } catch (error) {
      if (error.name !== 'AbortError') notify('Não foi possível compartilhar agora. Tente novamente.', 'error')
    }
  }
  return (
    <div className="detail-page">
      <div className="detail-breadcrumb"><Link to="/explorar"><ArrowLeft size={16} /> Explorar</Link><span>/</span><span>{publication.type === 'course' ? 'Curso' : 'Projeto'}</span></div>
      <div className="detail-layout">
        <div className="detail-main">
          <div className="detail-cover-wrap"><img className="detail-cover" src={publication.cover || '/cover-placeholder.svg'} alt="" /><div className="detail-cover-gradient" /><div className="detail-cover-labels"><span className={`publication-type type-${publication.type}`}>{publication.type === 'course' ? 'Curso' : 'Projeto'}</span><span className="detail-category">{publication.category}</span></div><div className="detail-cover-caption"><span><Sparkles size={15} /> Um saber para compartilhar</span></div></div>
          <section className="detail-intro">
            <div className="detail-meta-row"><span><MapPin size={16} />{publication.city}</span><span><CalendarDays size={16} />Publicado em {dateLabel(publication.createdAt)}</span></div>
            <h1>{publication.title}</h1>
            <p className="detail-description">{publication.description}</p>
            <div className="detail-social-row"><button type="button" className={`detail-social-button ${liked ? 'is-liked' : ''}`} onClick={onLike} aria-pressed={liked}><Heart size={19} fill={liked ? 'currentColor' : 'none'} /> <span>{liked ? 'Curtido' : 'Curtir'}</span> <b>{likeCount(publication)}</b></button><a className="detail-social-button" href="#comments"><MessageCircle size={19} /> <span>Comentários</span> <b>{commentCount(publication)}</b></a><button className="detail-social-button" type="button" onClick={share}><Share2 size={18} /> <span>Compartilhar</span></button>{isAuthor && <button className="detail-social-button detail-edit" type="button" onClick={() => navigate(`/criar?edit=${publication.id}`)}><MoreHorizontal size={19} /><span>Editar conteúdo</span></button>}</div>
          </section>

          {publication.objectives && <section className="detail-text-section"><span className="section-eyebrow">A INTENÇÃO</span><h2>{publication.type === 'course' ? 'O que você vai aprender' : 'O objetivo desta iniciativa'}</h2><p>{publication.objectives}</p></section>}

          {publication.type === 'course' && <section className="detail-lessons-section"><div className="section-heading"><div><span className="section-eyebrow">UM CAMINHO, AULA POR AULA</span><h2>Conteúdo do curso</h2></div><span className="lesson-total"><BookOpen size={17} /> {publication.lessons.length} aulas</span></div>{publication.lessons.length ? <div className="lesson-detail-list">{publication.lessons.map((lesson, index) => <article className="lesson-detail" key={lesson.id}><span className="lesson-detail-number">{String(index + 1).padStart(2, '0')}</span><span className="lesson-detail-icon"><CirclePlay size={20} /></span><div className="lesson-detail-copy"><h3>{lesson.title}</h3>{lesson.description && <p>{lesson.description}</p>}{lesson.link && <a href={lesson.link} target="_blank" rel="noreferrer">Material complementar <ArrowUpRight size={15} /></a>}</div><span className="lesson-detail-duration">Aula {index + 1}</span></article>)}</div> : <EmptyState title="Aulas em preparação" description="O criador está organizando as primeiras aulas deste curso." />}</section>}

          {publication.type === 'project' && <section className="detail-text-section project-offer"><span className="section-eyebrow">COMO PARTICIPAR</span><h2>O que este projeto oferece ou busca</h2><p>{publication.offer || 'Entre em contato com a pessoa criadora para saber mais sobre esta iniciativa.'}</p></section>}

          <section className="comments-section" id="comments"><div className="section-heading"><div><span className="section-eyebrow">CONVERSA ABERTA</span><h2>Comentários <span className="heading-count">({commentCount(publication)})</span></h2></div></div><form className="comment-form" onSubmit={submitComment}><Avatar user={currentUser} size="sm" /><label className="sr-only" htmlFor="new-comment">Escreva seu comentário</label><textarea id="new-comment" value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Compartilhe uma ideia ou faça uma pergunta..." rows={2} maxLength={600} /><button type="submit" className="button button-primary" disabled={!comment.trim() || commentBusy}>{commentBusy ? 'Enviando…' : 'Comentar'} <ArrowUpRight size={17} /></button></form><div className="comment-list">{comments.length ? comments.map((item) => { const commenter = item.author || users.find((user) => user.id === item.authorId); return <article className="comment-item" key={item.id}><Avatar user={commenter} size="sm" /><div className="comment-content"><div className="comment-byline"><Link to={`/perfil/${commenter?.id}`}><strong>{commenter?.name || 'Pessoa da comunidade'}</strong></Link><span>{dateLabel(item.createdAt)}</span></div><p>{item.text}</p></div></article> }) : <p className="no-comments">Ainda não há comentários. Seja a primeira pessoa a começar a conversa.</p>}</div></section>
        </div>

        <aside className="detail-side">
          <div className="creator-card"><span className="section-eyebrow">QUEM COMPARTILHA</span><Link className="creator-card-user" to={`/perfil/${author?.id}`}><Avatar user={author} size="lg" /><span><strong>{author?.name || 'Pessoa da comunidade'}</strong><small>Criador(a) da comunidade</small></span><ArrowUpRight size={17} /></Link><p>{author?.bio || 'Compartilhando saberes e criando novas conexões no Saber 50+.'}</p><div className="creator-skills">{author?.skills?.slice(0, 3).map((skill) => <span key={skill}>{skill}</span>)}</div><Link className="button button-secondary button-full" to={`/perfil/${author?.id}`}>Conhecer perfil <ArrowRight size={17} /></Link></div>
          <div className="participation-card"><span className="participation-icon">{publication.type === 'course' ? <BookOpen size={21} /> : <Users size={21} />}</span><span className="section-eyebrow">FAÇA PARTE</span><h3>{publication.type === 'course' ? 'Vamos aprender juntos?' : 'Sua participação faz diferença.'}</h3><p>{publication.type === 'course' ? 'Inscreva-se para acompanhar este curso e encontrar suas aulas em Minhas atividades.' : 'Demonstre interesse para receber este projeto nas suas atividades.'}</p><div className="participant-count-large"><Users size={18} /><strong>{participantCount}</strong><span>{participantCount === 1 ? 'pessoa participando' : 'pessoas participando'}</span></div><button type="button" className={`button ${publication.type === 'course' ? 'button-primary' : 'button-secondary'} button-full`} onClick={changeParticipation} disabled={participationBusy}>{publication.type === 'course' ? enrolled ? <><Check size={18} /> Inscrito</> : <><UserPlus size={18} /> Quero me inscrever</> : interested ? <><Check size={18} /> Interesse demonstrado</> : <><Heart size={18} /> Tenho interesse</>}</button><Link className="activity-link" to="/atividades">Ver minhas atividades <ArrowRight size={15} /></Link></div>
          {publication.type === 'course' && <div className="detail-modality"><span className="section-eyebrow">MODALIDADE</span><strong>{publication.modality || 'A combinar'}</strong><span><MapPin size={15} /> {publication.city}</span></div>}
          <div className="share-card"><span className="share-card-icon"><Link2 size={18} /></span><div><strong>Conhece alguém que vai gostar?</strong><p>Compartilhe este saber com sua rede.</p></div><button type="button" className="icon-button" onClick={share} aria-label="Compartilhar publicação"><ArrowUpRight size={18} /></button></div>
        </aside>
      </div>
    </div>
  )
}
