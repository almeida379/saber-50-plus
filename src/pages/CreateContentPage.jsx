import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BookOpen, Check, ImagePlus, Lightbulb, Link2, Plus, Save, Sparkles, Trash2, UploadCloud } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import TextField from '../components/TextField'
import { categories } from '../data/categories'
import { useApp } from '../context/AppContext'
import { isDemoMode } from '../services/apiClient'
import { mediaService } from '../services/mediaService'

const blankLesson = () => ({ id: `lesson-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, title: '', description: '', link: '' })
const emptyForm = (city = '') => ({ type: '', title: '', description: '', category: '', objectives: '', modality: 'Online', city, cover: '', offer: '', lessons: [] })

export default function CreateContentPage() {
  const { currentUser, publications, savePublication, notify } = useApp()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const editId = params.get('edit')
  const existing = editId ? publications.find((item) => item.id === editId) : null
  const [form, setForm] = useState(() => existing ? { ...emptyForm(currentUser?.city), ...existing } : emptyForm(currentUser?.city))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploadingCover, setUploadingCover] = useState(false)
  useEffect(() => {
    setForm(existing ? { ...emptyForm(currentUser?.city), ...existing } : emptyForm(currentUser?.city))
  }, [editId, existing?.id, currentUser?.city])
  if (editId && (!existing || existing.authorId !== currentUser?.id)) return <Navigate to="/perfil" replace />
  const update = (key, value) => setForm((previous) => ({ ...previous, [key]: value }))
  const updateLesson = (lessonId, key, value) => update('lessons', form.lessons.map((lesson) => lesson.id === lessonId ? { ...lesson, [key]: value } : lesson))
  const moveLesson = (index, direction) => {
    const nextIndex = index + direction
    if (nextIndex < 0 || nextIndex >= form.lessons.length) return
    const next = [...form.lessons]
    ;[next[index], next[nextIndex]] = [next[nextIndex], next[index]]
    update('lessons', next)
  }
  const uploadCover = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png'].includes(file.type)) { setError('Escolha uma imagem JPG ou PNG.'); return }
    if (file.size > 1_200_000) { setError('A imagem precisa ter até 1,2 MB.'); return }
    if (!isDemoMode) {
      setUploadingCover(true)
      try { const cover = await mediaService.upload(file); update('cover', cover); setError('') }
      catch (uploadError) { setError(uploadError.message || 'Não foi possível carregar a imagem.') }
      finally { setUploadingCover(false); event.target.value = '' }
      return
    }
    const reader = new FileReader()
    reader.onload = () => { update('cover', String(reader.result)); setError('') }
    reader.onerror = () => setError('Não foi possível carregar a imagem. Tente novamente.')
    reader.readAsDataURL(file)
  }
  const submit = async (publish) => {
    setError('')
    if (form.type !== 'course' && form.type !== 'project') return setError('Escolha se deseja criar um curso ou publicar um projeto.')
    if (form.title.trim().length < 4) return setError('O título precisa ter pelo menos 4 caracteres.')
    if (publish) {
      if (form.description.trim().length < 20) return setError('Escreva uma descrição de pelo menos 20 caracteres para publicar.')
      if (!form.category) return setError('Escolha uma categoria para seu conteúdo.')
      if (form.objectives.trim().length < 8) return setError(form.type === 'course' ? 'Conte o que as pessoas vão aprender no curso.' : 'Conte o objetivo do projeto.')
      if (!form.city.trim()) return setError('Informe o município onde o conteúdo acontece.')
      if (form.type === 'course' && !form.modality) return setError('Escolha uma modalidade para o curso.')
      if (form.type === 'course' && (!form.lessons.length || form.lessons.some((lesson) => !lesson.title.trim()))) return setError('Adicione pelo menos uma aula com título para publicar o curso.')
      if (form.type === 'project' && form.offer.trim().length < 8) return setError('Explique o que o projeto oferece ou está buscando.')
    }
    setSaving(true)
    try {
      const entry = await savePublication({ ...form, title: form.title.trim(), description: form.description.trim(), objectives: form.objectives.trim(), city: form.city.trim(), offer: form.offer.trim() }, publish)
      if (!entry) return setError('Entre na sua conta para salvar o conteúdo.')
      notify(publish ? 'Conteúdo publicado e disponível para a comunidade!' : 'Rascunho salvo no seu perfil.')
      navigate(publish ? `/publicacao/${entry.id}` : '/perfil?aba=rascunhos')
    } catch (saveError) {
      setError(saveError.message || 'Não foi possível salvar o conteúdo. Tente novamente.')
    } finally { setSaving(false) }
  }
  return (
    <div className="create-page">
      <div className="create-breadcrumb"><Link to="/explorar"><ArrowLeft size={16} /> Explorar</Link><span>/</span><span>{editId ? 'Editar conteúdo' : 'Criar conteúdo'}</span></div>
      <div className="create-heading"><div><span className="section-eyebrow">COMPARTILHE O QUE SABE</span><h1>{editId ? 'Edite seu conteúdo' : 'Toda boa ideia merece espaço.'}</h1><p>Transforme sua experiência em algo que outras pessoas possam descobrir.</p></div><span className="create-heading-icon"><Sparkles size={28} /></span></div>

      {!form.type ? <section className="type-picker" aria-labelledby="type-heading">
        <div className="type-picker-head"><span className="step-number">01</span><div><span className="section-eyebrow">ESCOLHA COMO QUER COMPARTILHAR</span><h2 id="type-heading">O que você quer criar?</h2><p>Você pode mudar esta escolha antes de começar.</p></div></div>
        <div className="type-card-grid">
          <button type="button" className="type-card type-card-course" onClick={() => update('type', 'course')}>
            <span className="type-card-icon"><BookOpen size={25} /></span><span className="type-card-tag">APRENDER PASSO A PASSO</span><strong>Criar um curso</strong><span className="type-card-description">Organize seu conhecimento em aulas e convide pessoas para aprender no seu ritmo.</span><span className="type-card-footer">Ideal para ensinar uma habilidade <ArrowRight size={17} /></span>
          </button>
          <button type="button" className="type-card type-card-project" onClick={() => update('type', 'project')}>
            <span className="type-card-icon"><Lightbulb size={25} /></span><span className="type-card-tag">IDEIA QUE CONECTA</span><strong>Publicar um projeto</strong><span className="type-card-description">Apresente uma iniciativa, encontre parceiros ou convide pessoas para participar.</span><span className="type-card-footer">Ideal para reunir pessoas <ArrowRight size={17} /></span>
          </button>
        </div>
      </section> : <>
        <div className="content-type-switch"><span className="type-switch-icon">{form.type === 'course' ? <BookOpen size={20} /> : <Lightbulb size={20} />}</span><div><strong>{form.type === 'course' ? 'Criando um curso' : 'Publicando um projeto'}</strong><small>Você pode mudar o tipo e as informações continuam no formulário.</small></div><button type="button" className="text-button" onClick={() => update('type', '')}>Trocar tipo <ArrowRight size={15} /></button></div>
        <div className="create-workspace">
          <form className="content-form" onSubmit={(event) => event.preventDefault()}>
            <section className="form-panel">
              <div className="form-panel-heading"><span className="step-number">02</span><div><span className="section-eyebrow">INFORMAÇÕES PRINCIPAIS</span><h2>Apresente sua ideia</h2></div></div>
              <TextField id="content-title" label={form.type === 'course' ? 'Título do curso' : 'Nome do projeto'} value={form.title} onChange={(event) => update('title', event.target.value)} placeholder={form.type === 'course' ? 'Ex.: Bordado livre para iniciantes' : 'Ex.: Roda de troca de saberes'} required maxLength={90} />
              <TextField id="content-description" label="Descrição" as="textarea" rows={5} value={form.description} onChange={(event) => update('description', event.target.value)} placeholder="Conte do que se trata, para quem é e por que é especial. Use uma linguagem acolhedora." required maxLength={1200} />
              <div className="form-grid-2">
                <div className="form-field"><label htmlFor="content-category">Categoria <span className="required-mark">*</span></label><select id="content-category" value={form.category} onChange={(event) => update('category', event.target.value)}><option value="">Escolha uma categoria</option>{categories.map(({ name }) => <option key={name} value={name}>{name}</option>)}</select></div>
                <TextField id="content-city" label="Município" value={form.city} onChange={(event) => update('city', event.target.value)} placeholder="Ex.: Aracaju, SE" required />
              </div>
              <TextField id="content-objectives" label={form.type === 'course' ? 'O que as pessoas vão aprender?' : 'Qual é o objetivo do projeto?'} as="textarea" rows={3} value={form.objectives} onChange={(event) => update('objectives', event.target.value)} placeholder={form.type === 'course' ? 'Descreva os principais aprendizados esperados.' : 'Que mudança ou resultado vocês querem alcançar?'} required />
              {form.type === 'course' && <div className="form-field"><label htmlFor="content-modality">Modalidade <span className="required-mark">*</span></label><select id="content-modality" value={form.modality} onChange={(event) => update('modality', event.target.value)}><option value="Online">Online</option><option value="Presencial">Presencial</option><option value="Híbrido">Híbrido</option></select></div>}
              {form.type === 'project' && <TextField id="content-offer" label="O que o projeto oferece ou busca?" as="textarea" rows={4} value={form.offer} onChange={(event) => update('offer', event.target.value)} placeholder="Conte como alguém pode participar, contribuir ou se beneficiar." required />}
            </section>

            {form.type === 'course' && <section className="form-panel lesson-panel">
              <div className="form-panel-heading form-panel-heading-between"><div className="form-panel-title-group"><span className="step-number">03</span><div><span className="section-eyebrow">O QUE VEM PELA FRENTE</span><h2>Organize as aulas</h2></div></div><button className="button button-secondary button-small" type="button" onClick={() => update('lessons', [...form.lessons, blankLesson()])}><Plus size={17} /> Adicionar aula</button></div>
              <p className="panel-description">Monte uma sequência simples. Você pode editar os detalhes e mudar a ordem depois.</p>
              {form.lessons.length === 0 && <div className="lesson-empty"><BookOpen size={23} /><span>Suas aulas aparecerão aqui.<br />Comece adicionando a primeira.</span></div>}
              <div className="lesson-editor-list">{form.lessons.map((lesson, index) => <div className="lesson-editor" key={lesson.id}>
                <div className="lesson-editor-top"><span className="lesson-number">Aula {String(index + 1).padStart(2, '0')}</span><div className="lesson-order-controls"><button type="button" className="icon-button small-icon-button" onClick={() => moveLesson(index, -1)} disabled={index === 0} aria-label={`Mover aula ${index + 1} para cima`}><ArrowUp size={16} /></button><button type="button" className="icon-button small-icon-button" onClick={() => moveLesson(index, 1)} disabled={index === form.lessons.length - 1} aria-label={`Mover aula ${index + 1} para baixo`}><ArrowDown size={16} /></button><button type="button" className="icon-button danger-icon-button" onClick={() => update('lessons', form.lessons.filter((item) => item.id !== lesson.id))} aria-label={`Remover aula ${index + 1}`}><Trash2 size={16} /></button></div></div>
                <TextField id={`lesson-title-${lesson.id}`} label="Título da aula" value={lesson.title} onChange={(event) => updateLesson(lesson.id, 'title', event.target.value)} placeholder="Ex.: Escolhendo os materiais" required />
                <TextField id={`lesson-description-${lesson.id}`} label="Descrição breve" as="textarea" rows={2} value={lesson.description} onChange={(event) => updateLesson(lesson.id, 'description', event.target.value)} placeholder="O que será abordado nesta aula?" />
                <div className="lesson-link-field"><Link2 size={17} /><TextField id={`lesson-link-${lesson.id}`} label="Link de apoio (opcional)" type="url" value={lesson.link} onChange={(event) => updateLesson(lesson.id, 'link', event.target.value)} placeholder="https://..." /></div>
              </div>)}</div>
            </section>}

            <section className="form-panel cover-panel">
              <div className="form-panel-heading"><span className="step-number">{form.type === 'course' ? '04' : '03'}</span><div><span className="section-eyebrow">UM CONVITE PARA OLHAR</span><h2>Imagem de capa</h2></div></div>
              <p className="panel-description">Escolha uma imagem que ajude a contar a história do seu conteúdo. Esta etapa é opcional.</p>
              <label className="upload-zone" htmlFor="cover-upload"><input id="cover-upload" type="file" accept="image/png,image/jpeg" onChange={uploadCover} /><span className="upload-icon"><UploadCloud size={23} /></span><strong>{uploadingCover ? 'Enviando imagem…' : 'Escolher imagem no dispositivo'}</strong><small>JPG ou PNG · até 1,2 MB</small></label>
              {form.cover && <div className="cover-preview"><img src={form.cover} alt="Pré-visualização da imagem de capa" /><button type="button" className="button button-quiet" onClick={() => update('cover', '')}>Remover imagem</button></div>}
            </section>

            {error && <div className="form-error-banner" role="alert">{error}</div>}
            <div className="form-submit-row"><Link to="/explorar" className="text-button"><ArrowLeft size={16} /> Cancelar</Link><div><button type="button" className="button button-secondary" disabled={saving} onClick={() => submit(false)}><Save size={17} /> Salvar rascunho</button><button type="button" className="button button-primary" disabled={saving} onClick={() => submit(true)}>{saving ? 'Salvando…' : editId ? 'Salvar alterações' : form.type === 'course' ? 'Publicar curso' : 'Publicar projeto'} {!saving && <Check size={17} />}</button></div></div>
          </form>
          <aside className="create-side-note"><div className="note-spark"><Sparkles size={19} /></div><span className="section-eyebrow">UMA DICA AMIGA</span><h3>Faça do seu jeito.</h3><p>Não precisa saber tudo. Conte com clareza o que você quer compartilhar e deixe a comunidade completar a conversa.</p><div className="note-checklist"><span><Check size={15} /> Prefira frases curtas</span><span><Check size={15} /> Conte o que torna sua ideia especial</span><span><Check size={15} /> Pessoas iniciantes são bem-vindas</span></div><div className="note-signature">Saber 50+ <span>·</span> aprender junto</div></aside>
        </div>
      </>}
    </div>
  )
}
