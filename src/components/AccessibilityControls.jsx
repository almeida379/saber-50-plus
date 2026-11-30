import { Contrast, Minus, Plus, RotateCcw } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { FONT_SCALES, readPreferences, savePreferences } from '../services/accessibilityPreferences'

const SCALE_LABELS = ['Padrão', 'Grande', 'Muito grande', 'Máximo']

export default function AccessibilityControls() {
  const [open, setOpen] = useState(false)
  const [preferences, setPreferences] = useState(readPreferences)
  const panelId = useId()
  const wrapperRef = useRef(null)

  const update = (changes) => {
    const next = { ...preferences, ...changes }
    setPreferences(next)
    savePreferences(next)
  }

  useEffect(() => {
    if (!open) return undefined
    const closeOnOutside = (event) => { if (!wrapperRef.current?.contains(event.target)) setOpen(false) }
    const closeOnEscape = (event) => { if (event.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', closeOnOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  const { scaleIndex, highContrast } = preferences
  const atMin = scaleIndex === 0
  const atMax = scaleIndex === FONT_SCALES.length - 1

  return (
    <div className="a11y-controls" ref={wrapperRef}>
      <button type="button" className="a11y-trigger" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((value) => !value)}>
        <span aria-hidden="true">Aa</span>
        <span className="sr-only">Acessibilidade: tamanho da letra e contraste</span>
      </button>
      {open && (
        <div className="a11y-panel" id={panelId} role="group" aria-label="Opções de acessibilidade">
          <p className="a11y-panel-title">Tamanho da letra</p>
          <p className="a11y-panel-status" aria-live="polite">Atual: <strong>{SCALE_LABELS[scaleIndex]}</strong></p>
          <div className="a11y-font-row">
            <button type="button" className="a11y-option" onClick={() => update({ scaleIndex: scaleIndex - 1 })} disabled={atMin}><Minus size={18} aria-hidden="true" /> Diminuir</button>
            <button type="button" className="a11y-option" onClick={() => update({ scaleIndex: scaleIndex + 1 })} disabled={atMax}><Plus size={18} aria-hidden="true" /> Aumentar</button>
          </div>
          <button type="button" className="a11y-option a11y-option-wide" onClick={() => update({ scaleIndex: 0 })} disabled={atMin}><RotateCcw size={17} aria-hidden="true" /> Voltar ao padrão</button>
          <button type="button" className="a11y-option a11y-option-wide" aria-pressed={highContrast} onClick={() => update({ highContrast: !highContrast })}>
            <Contrast size={18} aria-hidden="true" /> {highContrast ? 'Desativar alto contraste' : 'Ativar alto contraste'}
          </button>
        </div>
      )}
    </div>
  )
}
