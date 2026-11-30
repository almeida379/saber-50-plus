import { ArrowDownRight, ArrowRight, BookOpen, BriefcaseBusiness, Camera, Check, Heart, MessageCircle, Pencil, Plus, Save, Settings2, Sparkles, Trash2, Users } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Avatar from '../components/Avatar'
import EmptyState from '../components/EmptyState'
import PublicationCard from '../components/PublicationCard'
import TextField from '../components/TextField'
import { useApp } from '../context/AppContext'
import { enrollmentCount, interestCount, isParticipating, likeCount } from '../services/publicationPresentation'
import { isApiMode, isDemoMode } from '../services/apiClient'
import { activityService } from '../services/activityService'
import { enrollmentService } from '../services/enrollmentService'
import { mediaService } from '../services/mediaService'
import { userService } from '../services/userService'

const tabs = [
  { key: 'cursos', label: 'Meus cursos', icon: BookOpen },
  { key: 'projetos', label: 'Meus projetos', icon: BriefcaseBusiness },
  { key: 'inscricoes', label: 'Minhas inscrições', icon: Heart },
  { key: 'rascunhos', label: 'Rascunhos', icon: Pencil },
]

export default function ProfilePage() {
  const { userId } = useParams()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { currentUser, users, publications, updateProfile, deletePublication, notify } = useApp()
  const isOwner = !userId || userId === currentUser?.id
  const contextProfile = users.find((user) => user.id === userId)
  const [remoteProfile, setRemoteProfile] = useState(null)
  const [remotePublications, setRemotePublications] = useState([])
  const [remoteParticipations, setRemoteParticipations] = useState([])
  const [remoteInteractions, setRemoteInteractions] = useState([])
  const [participationLoading, setParticipationLoading] = useState(false)
  const [interactionsLoading, setInteractionsLoading] = useState(false)
  const [profileLoading, setProfileLoading] = useState(false)
  const profile = isOwner ? currentUser : contextProfile || remoteProfile
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: '', city: '', bio: '', skills: '', avatar: '' })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const tab = searchParams.get('aba') || 'cursos'
  useEffect(() => {
    if (!isApiMode || !userId || contextProfile) return undefined
    let active = true
    setProfileLoading(true)
    Promise.all([userService.getProfile(userId), userService.getUserPublications(userId)])
      .then(([publicUser, userPosts]) => {
        if (!active) return
        setRemoteProfile(publicUser)
        setRemotePublications(userPosts || [])
      })
      .catch((loadError) => { if (active) setError(loadError.message || 'Não foi possível carregar este perfil.') })
      .finally(() => { if (active) setProfileLoading(false) })
    return () => { active = false }
  }, [contextProfile, userId])
  useEffect(() => {
    if (!isApiMode || !isOwner || tab !== 'inscricoes') return undefined
    let active = true
    setParticipationLoading(true)
    enrollmentService.listMine()
      .then((items) => { if (active) setRemoteParticipations(items || []) })
      .catch((loadError) => { if (active) notify(loadError.message || 'Não foi possível carregar suas inscrições.', 'error') })
      .finally(() => { if (active) setParticipationLoading(false) })
    return () => { active = false }
  }, [isOwner, notify, tab])
  useEffect(() => {
    if (!isApiMode || !isOwner) return undefined
    let active = true
    setInteractionsLoading(true)
    activityService.listReceived()
      .then((items) => {
        if (active) setRemoteInteractions((items || []).map((item) => ({
          type: item.kind,
          user: item.actor,
          post: item.publication,
          comment: item.comment,
        })))
      })
      .catch((loadError) => { if (active) notify(loadError.message || 'Não foi possível carregar as interações recebidas.', 'error') })
      .finally(() => { if (active) setInteractionsLoading(false) })
    return () => { active = false }
  }, [isOwner, notify])
  useEffect(() => {
    if (profile) setForm({ name: profile.name, city: profile.city, bio: profile.bio || '', skills: profile.skills?.join(', ') || '', avatar: profile.avatar || '' })
  }, [profile?.id, profile?.name, profile?.city, profile?.bio, profile?.avatar])
  const owned = [...publications, ...remotePublications].filter((item, index, all) => item.authorId === profile?.id && all.findIndex((candidate) => candidate.id === item.id) === index)
  const published = owned.filter((item) => item.status === 'published')
  const receivedLikes = published.reduce((total, item) => total + likeCount(item), 0)
  const participants = published.reduce((total, item) => total + enrollmentCount(item) + interestCount(item), 0)
  const visible = useMemo(() => {
    if (!isOwner && tab === 'inscricoes') return []
    if (tab === 'projetos') return owned.filter((item) => item.type === 'project' && item.status === 'published')
    if (tab === 'inscricoes') return isApiMode ? remoteParticipations : publications.filter((item) => isParticipating(item, profile?.id))
    if (tab === 'rascunhos' && isOwner) return owned.filter((item) => item.status === 'draft')
    return owned.filter((item) => item.type === 'course' && item.status === 'published')
  }, [isOwner, owned, publications, profile?.id, remoteParticipations, tab])
  const pageTitle = tab === 'projetos' ? 'Meus projetos' : tab === 'inscricoes' ? 'Minhas inscrições' : tab === 'rascunhos' ? 'Rascunhos' : isOwner ? 'Meus cursos' : 'Cursos compartilhados'

  if (profileLoading) return <div className="session-loading" role="status">Carregando perfil…</div>
  if (!profile) return isOwner ? <Navigate to="/entrar" replace /> : <Navigate to="/explorar" replace />
  const selectTab = (key) => navigate(`${isOwner ? '/perfil' : `/perfil/${profile.id}`}?aba=${key}`)
  const saveProfile = async (event) => {
    event.preventDefault()
    setError('')
    if (form.name.trim().length < 3) return setError('Informe um nome com pelo menos 3 caracteres.')
    if (!form.city.trim()) return setError('Informe seu município.')
    setSaving(true)
    try {
      await updateProfile({ name: form.name.trim(), city: form.city.trim(), bio: form.bio.trim(), skills: form.skills.split(',').map((skill) => skill.trim()).filter(Boolean).slice(0, 8), avatar: form.avatar.trim() })
      setEditing(false)
      notify('Seu perfil foi atualizado.')
    } catch (saveError) {
      setError(saveError.message || 'Não foi possível atualizar o perfil.')
    } finally { setSaving(false) }
  }
  const uploadAvatar = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png'].includes(file.type) || file.size > 1_200_000) { setError('Escolha uma imagem JPG ou PNG de até 1,2 MB.'); return }
    if (!isDemoMode) {
      try { const avatar = await mediaService.upload(file); setForm((previous) => ({ ...previous, avatar })); setError('') }
      catch (uploadError) { setError(uploadError.message || 'Não foi possível carregar a foto.') }
      return
    }
    const reader = new FileReader()
    reader.onload = () => setForm((previous) => ({ ...previous, avatar: String(reader.result) }))
    reader.onerror = () => setError('Não foi possível carregar a foto. Tente novamente.')
    reader.readAsDataURL(file)
  }
  const removePublication = async (id) => {
    if (!window.confirm('Deseja remover este conteúdo? Esta ação não poderá ser desfeita.')) return
    try { await deletePublication(id); notify('Conteúdo removido do seu perfil.') }
    catch (deleteError) { notify(deleteError.message || 'Não foi possível remover o conteúdo.', 'error') }
  }
  const interactions = []
  published.forEach((post) => {
    ;(post.likedBy || []).forEach((personId) => interactions.push({ type: 'like', user: users.find((person) => person.id === personId), post }))
    ;(post.enrolledBy || []).forEach((personId) => interactions.push({ type: 'enroll', user: users.find((person) => person.id === personId), post }))
    ;(post.interestedBy || []).forEach((personId) => interactions.push({ type: 'interest', user: users.find((person) => person.id === personId), post }))
    post.comments.forEach((comment) => interactions.push({ type: 'comment', user: comment.author || users.find((person) => person.id === comment.authorId), post, comment }))
  })
  const recentInteractions = isApiMode
    ? remoteInteractions
    : interactions.filter((item) => item.user && item.user.id !== profile.id).slice(-5).reverse()

  return (
    <div className="profile-page">
      <div className="profile-breadcrumb"><Link to="/explorar"><ArrowDownRight size={15} /> Explorar</Link><span>/</span><span>{isOwner ? 'Meu perfil' : 'Perfil da comunidade'}</span></div>
      <section className="profile-hero">
        <div className="profile-cover-pattern"><span className="profile-pattern-circle" /><span className="profile-pattern-line" /><span className="profile-pattern-mark">50<span>+</span></span></div>
        <div className="profile-identity"><Avatar user={profile} size="xl" className="profile-photo" /><div className="profile-name-block"><span className="profile-community-tag"><Sparkles size={14} /> COMUNIDADE SABER 50+</span><h1>{profile.name}</h1><p className="profile-place"><span className="profile-place-dot" />{profile.city}</p></div>{isOwner && <button className="button button-secondary edit-profile-trigger" type="button" onClick={() => setEditing((value) => !value)}><Settings2 size={17} /> {editing ? 'Fechar edição' : 'Editar perfil'}</button>}</div>
        <p className="profile-bio">{profile.bio || 'Compartilhe um pouco sobre você e o que gostaria de aprender.'}</p>
        <div className="profile-skills"><span>Gosto de compartilhar</span>{profile.skills?.length ? profile.skills.map((skill) => <span className="skill-chip" key={skill}>{skill}</span>) : <span className="skill-chip muted-skill">Adicione seus saberes</span>}</div>
        <div className="profile-stats"><div><strong>{published.length}</strong><span>publicações</span></div><span className="profile-stats-divider" /><div><strong>{receivedLikes}</strong><span>curtidas recebidas</span></div><span className="profile-stats-divider" /><div><strong>{participants}</strong><span>pessoas participando</span></div></div>
      </section>

      {isOwner && editing && <section className="profile-edit-panel"><div className="profile-edit-heading"><span className="edit-profile-icon"><Pencil size={20} /></span><div><span className="section-eyebrow">SEU ESPAÇO, SUA HISTÓRIA</span><h2>Editar perfil</h2></div></div><form onSubmit={saveProfile}><div className="profile-edit-avatar"><Avatar user={{ ...profile, avatar: form.avatar }} size="lg" /><label htmlFor="profile-avatar"><Camera size={15} /> Alterar foto<input id="profile-avatar" type="file" accept="image/png,image/jpeg" onChange={uploadAvatar} /></label></div><div className="form-grid-2"><TextField id="profile-name" label="Nome" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /><TextField id="profile-city" label="Município" value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} required /></div><TextField id="profile-bio" label="Apresentação pessoal" as="textarea" rows={3} maxLength={280} value={form.bio} onChange={(event) => setForm({ ...form, bio: event.target.value })} placeholder="Conte um pouco da sua história." /><TextField id="profile-skills" label="Conhecimentos e habilidades" hint="Separe cada habilidade com vírgula." value={form.skills} onChange={(event) => setForm({ ...form, skills: event.target.value })} placeholder="Ex.: culinária, jardinagem, música" />{error && <div className="inline-error" role="alert">{error}</div>}<div className="profile-edit-actions"><button type="button" className="button button-quiet" onClick={() => setEditing(false)}>Cancelar</button><button type="submit" className="button button-primary" disabled={saving}><Save size={17} /> {saving ? 'Salvando…' : 'Salvar perfil'}</button></div></form></section>}

      <section className="profile-content-section"><div className="profile-tabs-heading"><div><span className="section-eyebrow">{isOwner ? 'SEU ESPAÇO DE APRENDIZADO' : 'SABERES COMPARTILHADOS'}</span><h2>{isOwner ? 'Meu espaço' : 'Conteúdos de ' + profile.name.split(' ')[0]}</h2></div>{isOwner && <Link className="button button-primary" to="/criar"><Plus size={18} /> Criar conteúdo</Link>}</div>
        <div className="profile-tabs" role="tablist" aria-label="Conteúdos do perfil">{(isOwner ? tabs : tabs.slice(0, 2)).map(({ key, label, icon: Icon }) => <button type="button" role="tab" aria-selected={tab === key} className={`profile-tab ${tab === key ? 'active' : ''}`} key={key} onClick={() => selectTab(key)}><Icon size={17} />{label}{key === 'rascunhos' && isOwner && <span className="tab-count">{owned.filter((item) => item.status === 'draft').length}</span>}</button>)}</div>
        <div className="profile-tab-content"><div className="profile-tab-summary"><h3>{pageTitle}</h3><span>{visible.length} {visible.length === 1 ? 'item' : 'itens'}</span></div>{participationLoading && tab === 'inscricoes' ? <div className="session-loading" role="status">Carregando suas inscrições…</div> : visible.length ? <div className="publication-grid">{visible.map((publication) => <div className="profile-publication-wrap" key={publication.id}><PublicationCard publication={publication} />{isOwner && <div className="profile-publication-actions"><button type="button" className="button button-quiet button-small" onClick={() => navigate(`/criar?edit=${publication.id}`)}><Pencil size={15} /> Editar</button><button type="button" className="button button-quiet button-small danger-text" onClick={() => removePublication(publication.id)}><Trash2 size={15} /> Remover</button></div>}</div>)}</div> : <EmptyState title={tab === 'rascunhos' ? 'Nenhum rascunho salvo' : tab === 'inscricoes' ? 'Você ainda não participa de um conteúdo' : tab === 'projetos' ? 'Seu próximo projeto começa com uma ideia' : 'Seu primeiro curso começa com uma experiência'} description={tab === 'inscricoes' ? 'Explore cursos e projetos e escolha o que desperta sua curiosidade.' : 'Compartilhe uma habilidade, uma história ou uma vontade de aprender.'} action={isOwner ? 'Criar conteúdo' : undefined} to={isOwner ? '/criar' : undefined} />}</div>
      </section>

      {isOwner && published.length > 0 && <section className="profile-interactions"><div className="section-heading"><div><span className="section-eyebrow">CONEXÕES QUE SEGUEM CRESCENDO</span><h2>Interações recebidas</h2></div><Link to="/atividades" className="text-button">Todas as atividades <ArrowRight size={16} /></Link></div>{interactionsLoading ? <p className="empty-interactions" role="status">Carregando interações…</p> : recentInteractions.length ? <div className="interaction-list">{recentInteractions.map((item, index) => <article className="interaction-row" key={`${item.type}-${item.post.id}-${item.comment?.id || index}`}><Avatar user={item.user} size="sm" /><p><strong>{item.user.name}</strong> {item.type === 'like' ? 'curtiu' : item.type === 'enroll' ? 'se inscreveu em' : item.type === 'interest' ? 'demonstrou interesse em' : 'comentou em'} <Link to={`/publicacao/${item.post.id}`}>{item.post.title}</Link>{item.comment && <span className="interaction-quote">“{item.comment.text}”</span>}</p><span className="interaction-action" aria-hidden="true">{item.type === 'like' ? <Heart size={17} /> : item.type === 'comment' ? <MessageCircle size={17} /> : <Users size={17} />}</span></article>)}</div> : <p className="empty-interactions">Quando alguém curtir, comentar ou participar das suas publicações, você verá as novidades aqui.</p>}</section>}
    </div>
  )
}
