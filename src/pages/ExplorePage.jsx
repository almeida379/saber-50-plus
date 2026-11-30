import { ArrowRight, ArrowUpRight, BookOpen, ChevronDown, Compass, Filter, Leaf, Search, SlidersHorizontal, Users } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Avatar from '../components/Avatar'
import EmptyState from '../components/EmptyState'
import PublicationCard from '../components/PublicationCard'
import { categories } from '../data/categories'
import { useApp } from '../context/AppContext'
import { likeCount } from '../services/publicationPresentation'

export default function ExplorePage() {
  const { currentUser, publications, users } = useApp()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [city, setCity] = useState('')
  const [type, setType] = useState('')
  const published = publications.filter((item) => item.status === 'published')
  const cities = [...new Set(published.map((item) => item.city))].sort()
  const filtered = useMemo(() => published.filter((item) => {
    const author = users.find((user) => user.id === item.authorId)
    const query = search.trim().toLocaleLowerCase('pt-BR')
    const matchesSearch = !query || `${item.title} ${item.description} ${item.category} ${author?.name || ''}`.toLocaleLowerCase('pt-BR').includes(query)
    return matchesSearch && (!category || item.category === category) && (!city || item.city === city) && (!type || item.type === type)
  }), [published, search, category, city, type, users])
  const popular = [...published].sort((a, b) => likeCount(b) - likeCount(a)).slice(0, 3)
  const recentProjects = [...published].filter((item) => item.type === 'project').sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 2)
  const firstName = currentUser?.name?.split(' ')[0] || 'Olá'
  const resetFilters = () => { setSearch(''); setCategory(''); setCity(''); setType('') }
  const today = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date()).toLocaleUpperCase('pt-BR')
  return (
    <div className="explore-page">
      <section className="welcome-row">
        <div>
          <div className="page-kicker"><span className="kicker-dot" /> {today}</div>
          <h1>Bom dia, {firstName}<span className="hello-period">.</span></h1>
          <p className="welcome-subtitle">Uma nova descoberta pode estar a uma conversa de distância.</p>
        </div>
        <Link to="/criar" className="button button-primary welcome-create"><span className="plus-sign">＋</span> Compartilhar meu saber</Link>
      </section>

      <section className="hero-banner" aria-label="Boas-vindas à comunidade Saber 50+">
        <div className="hero-copy">
          <span className="hero-eyebrow"><span className="hero-eyebrow-dot" /> APRENDER NÃO TEM IDADE</span>
          <h2>Uma vida inteira de saberes.<br /><em>Novas histórias para viver.</em></h2>
          <p>O que você sabe pode abrir caminhos. O que outra pessoa ensina pode ser sua próxima paixão.</p>
          <Link className="hero-link" to="/criar">Encontre seu próximo passo <ArrowRight size={17} /></Link>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-art-ring ring-one" /><div className="hero-art-ring ring-two" />
          <div className="hero-art-leaf"><Leaf size={112} strokeWidth={1.1} /></div>
          <div className="hero-art-bubble hero-bubble-top"><BookOpen size={20} /><span>Aprender<br />junto</span></div>
          <div className="hero-art-bubble hero-bubble-bottom"><Users size={18} /><span>Gente que<br />compartilha</span></div>
          <div className="hero-art-note">50<span>+</span></div>
        </div>
        <span className="hero-decoration hero-decoration-a" /><span className="hero-decoration hero-decoration-b" />
      </section>

      <section className="section-block category-section">
        <div className="section-heading"><div><span className="section-eyebrow">UM MUNDO DE POSSIBILIDADES</span><h2>O que você gostaria de descobrir?</h2></div><button type="button" className="text-button" onClick={() => { setCategory(''); document.getElementById('publications')?.scrollIntoView({ behavior: 'smooth' }) }}>Ver todas <ArrowRight size={16} /></button></div>
        <div className="category-grid">
          {categories.map(({ name, short, icon: Icon, tone }) => (
            <button type="button" key={name} className={`category-tile ${category === name ? 'category-selected' : ''}`} onClick={() => { setCategory(category === name ? '' : name); document.getElementById('publications')?.scrollIntoView({ behavior: 'smooth' }) }} aria-pressed={category === name}>
              <span className={`category-icon category-${tone}`}><Icon size={22} strokeWidth={1.85} aria-hidden="true" /></span>
              <span className="category-name">{short}</span>
              <span className="category-arrow"><ArrowUpRight size={15} /></span>
            </button>
          ))}
        </div>
      </section>

      <section className="section-block content-section" id="publications">
        <div className="section-heading content-heading"><div><span className="section-eyebrow">FEITO PELA COMUNIDADE</span><h2>Explore cursos e projetos</h2></div><span className="result-label">{filtered.length} {filtered.length === 1 ? 'conteúdo' : 'conteúdos'}</span></div>
        <div className="filter-toolbar">
          <label className="explore-search"><Search size={19} aria-hidden="true" /><span className="sr-only">Buscar conteúdos</span><input id="explore-search" type="search" placeholder="Busque por tema, habilidade ou pessoa" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
          <div className="filter-select-wrap"><Filter size={16} aria-hidden="true" /><label className="sr-only" htmlFor="filter-category">Filtrar por categoria</label><select id="filter-category" value={category} onChange={(event) => setCategory(event.target.value)}><option value="">Todas as categorias</option>{categories.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}</select><ChevronDown size={15} aria-hidden="true" /></div>
          <div className="filter-select-wrap"><label className="sr-only" htmlFor="filter-city">Filtrar por município</label><select id="filter-city" value={city} onChange={(event) => setCity(event.target.value)}><option value="">Todos os municípios</option>{cities.map((item) => <option key={item} value={item}>{item}</option>)}</select><ChevronDown size={15} aria-hidden="true" /></div>
          <div className="filter-select-wrap"><SlidersHorizontal size={16} aria-hidden="true" /><label className="sr-only" htmlFor="filter-type">Filtrar por tipo de publicação</label><select id="filter-type" value={type} onChange={(event) => setType(event.target.value)}><option value="">Todos os tipos</option><option value="course">Cursos</option><option value="project">Projetos</option></select><ChevronDown size={15} aria-hidden="true" /></div>
          {(category || city || type || search) && <button className="clear-filters" type="button" onClick={resetFilters}>Limpar filtros</button>}
        </div>
        {filtered.length ? <div className="publication-grid">{filtered.map((publication) => <PublicationCard key={publication.id} publication={publication} />)}</div> : <EmptyState title="Nenhum conteúdo encontrado" description="Tente outro termo ou ajuste os filtros para ver mais possibilidades." action={{ label: 'Limpar filtros', onClick: resetFilters }} icon="search" />}
      </section>

      <section className="section-block recent-section">
        <div className="section-heading"><div><span className="section-eyebrow">IDEIAS QUE ESTÃO GANHANDO VIDA</span><h2>Projetos recentes</h2></div><Link to="/criar" className="text-button">Criar projeto <ArrowRight size={16} /></Link></div>
        <div className="project-strip">{recentProjects.map((publication) => <PublicationCard key={publication.id} publication={publication} featured />)}</div>
      </section>

      <section className="section-block popular-section">
        <div className="section-heading"><div><span className="section-eyebrow">QUERIDINHOS DA COMUNIDADE</span><h2>Populares esta semana</h2></div><span className="popular-badge">♡ Mais curtidos</span></div>
        <div className="popular-grid">{popular.map((publication, index) => {
          const author = publication.author || users.find((person) => person.id === publication.authorId)
          return <Link className="popular-row" key={publication.id} to={`/publicacao/${publication.id}`}><span className="popular-rank">0{index + 1}</span><img src={publication.cover || '/cover-placeholder.svg'} alt="" loading="lazy" /><span className="popular-copy"><strong>{publication.title}</strong><small><Avatar user={author} size="xs" /> {author?.name} · {publication.category}</small></span><span className="popular-likes">♡ {likeCount(publication)}</span><ArrowUpRight size={17} className="popular-arrow" /></Link>
        })}</div>
      </section>

      <section className="bottom-invite"><div className="bottom-invite-mark"><Users size={24} /></div><div><strong>Seu saber também pode inspirar.</strong><p>Uma experiência, uma habilidade, uma ideia — tudo pode ser o começo.</p></div><Link to="/criar" className="button button-light">Compartilhar uma ideia <ArrowRight size={17} /></Link></section>
      <footer className="app-footer"><span>© 2026 Saber 50+ · Projeto acadêmico UNINASSAU Aracaju</span><span>Aprender junto faz a vida crescer.</span></footer>
    </div>
  )
}
