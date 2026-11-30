import { BookOpen, BriefcaseBusiness, ChefHat, Flower2, Languages, Music2, Palette, Sparkles } from 'lucide-react'

export const categories = [
  { name: 'Tecnologia e informática', short: 'Tecnologia', icon: Sparkles, tone: 'lavender' },
  { name: 'Culinária', short: 'Culinária', icon: ChefHat, tone: 'peach' },
  { name: 'Artesanato', short: 'Artesanato', icon: Palette, tone: 'pink' },
  { name: 'Música', short: 'Música', icon: Music2, tone: 'blue' },
  { name: 'Jardinagem', short: 'Jardinagem', icon: Flower2, tone: 'green' },
  { name: 'Empreendedorismo', short: 'Empreender', icon: BriefcaseBusiness, tone: 'gold' },
  { name: 'Idiomas', short: 'Idiomas', icon: Languages, tone: 'sky' },
  { name: 'Educação e conhecimentos gerais', short: 'Educação', icon: BookOpen, tone: 'plum' },
]

export const categoryNames = categories.map(({ name }) => name)
