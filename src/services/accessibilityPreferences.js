// Preferências visuais de acessibilidade (tamanho da letra e alto contraste).
// Ficam só no navegador da pessoa: não são dados de negócio e não vão para a API.

const STORAGE_KEY = 'saber50-a11y'
export const FONT_SCALES = [1, 1.125, 1.25, 1.375]
const DEFAULTS = { scaleIndex: 0, highContrast: false }

export function readPreferences() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || 'null')
    if (!stored) return { ...DEFAULTS }
    const scaleIndex = Number.isInteger(stored.scaleIndex) ? Math.min(Math.max(stored.scaleIndex, 0), FONT_SCALES.length - 1) : 0
    return { scaleIndex, highContrast: stored.highContrast === true }
  } catch {
    return { ...DEFAULTS }
  }
}

export function applyPreferences({ scaleIndex, highContrast }) {
  const root = document.documentElement
  root.style.fontSize = `${FONT_SCALES[scaleIndex] * 100}%`
  root.classList.toggle('high-contrast', highContrast)
}

export function savePreferences(preferences) {
  applyPreferences(preferences)
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences))
  } catch {
    // Navegação privada pode bloquear o armazenamento; a preferência vale só nesta visita.
  }
}
