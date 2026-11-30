export default function TextField({ label, id, error, hint, className = '', ...props }) {
  const describedBy = [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined
  return (
    <div className={`form-field ${className}`}>
      <label htmlFor={id}>{label}{props.required && <span className="required-mark" aria-hidden="true"> *</span>}</label>
      {props.as === 'textarea'
        ? <textarea id={id} aria-invalid={Boolean(error)} aria-describedby={describedBy} {...props} as={undefined} />
        : <input id={id} aria-invalid={Boolean(error)} aria-describedby={describedBy} {...props} as={undefined} />}
      {hint && <small id={`${id}-hint`} className="field-hint">{hint}</small>}
      {error && <small id={`${id}-error`} className="field-error" role="alert">{error}</small>}
    </div>
  )
}
