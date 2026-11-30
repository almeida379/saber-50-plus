import { ArrowUpRight, Heart, MapPin, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import Avatar from './Avatar'
import { useApp } from '../context/AppContext'
import { enrollmentCount, interestCount, isLikedBy, likeCount } from '../services/publicationPresentation'

export default function PublicationCard({ publication, featured = false }) {
  const { users, currentUser, toggleLike, notify } = useApp()
  const author = publication.author || users.find((user) => user.id === publication.authorId)
  const isDraft = publication.status === 'draft'
  const destination = isDraft ? `/criar?edit=${publication.id}` : `/publicacao/${publication.id}`
  const liked = Boolean(currentUser && isLikedBy(publication, currentUser.id))
  const participantCount = publication.type === 'course' ? enrollmentCount(publication) : interestCount(publication)
  const onLike = async () => {
    try { await toggleLike(publication.id) }
    catch (error) { notify(error.message || 'Não foi possível registrar sua curtida.', 'error') }
  }
  return (
    <article className={`publication-card ${featured ? 'publication-featured' : ''}`}>
      <Link className="publication-image-link" to={destination} aria-label={isDraft ? `Editar rascunho ${publication.title}` : `Ver detalhes de ${publication.title}`}>
        <img className="publication-cover" src={publication.cover || '/cover-placeholder.svg'} alt="" loading="lazy" />
        <span className={`publication-type type-${publication.type}`}>{isDraft ? 'Rascunho' : publication.type === 'course' ? 'Curso' : 'Projeto'}</span>
      </Link>
      <div className="publication-card-body">
        <div className="card-category-row"><span className="card-category">{publication.category}</span><span className="card-modality">{publication.modality || 'Comunidade'}</span></div>
        <Link className="publication-title-link" to={destination}><h3>{publication.title || 'Rascunho sem título'}</h3></Link>
        <p className="publication-summary">{publication.description}</p>
        <div className="publication-place"><MapPin size={15} aria-hidden="true" /><span>{publication.city}</span></div>
        <div className="publication-card-footer">
          <Link className="author-mini" to={`/perfil/${publication.authorId}`} aria-label={`Ver perfil de ${author?.name || 'criador'}`}>
            <Avatar user={author} size="xs" /><span>{author?.name || 'Criador Saber 50+'}</span>
          </Link>
          {!isDraft && <div className="card-actions">
            <span className="participant-count" title={publication.type === 'course' ? 'Pessoas inscritas' : 'Pessoas interessadas'}><Users size={15} aria-hidden="true" />{participantCount}</span>
            <button className={`like-button ${liked ? 'is-liked' : ''}`} type="button" onClick={onLike} aria-label={liked ? 'Descurtir publicação' : 'Curtir publicação'} aria-pressed={liked}>
              <Heart size={17} fill={liked ? 'currentColor' : 'none'} aria-hidden="true" /><span>{likeCount(publication)}</span>
            </button>
          </div>}
        </div>
        {(featured || isDraft) && <Link className="card-open-link" to={destination}>{isDraft ? 'Continuar editando' : 'Conhecer conteúdo'} <ArrowUpRight size={16} aria-hidden="true" /></Link>}
      </div>
    </article>
  )
}
