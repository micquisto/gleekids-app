export default function FormField({
  label,
  type = 'text',
  value,
  onChange,
  options = [],
  placeholder,
  required = false,
  rows = 3,
  hint,
}) {
  const handleChange = (event) => {
    if (type === 'checkbox') {
      onChange(event.target.checked)
    } else {
      onChange(event.target.value)
    }
  }

  return (
    <label className={`admin-field ${type === 'checkbox' ? 'checkbox' : ''}`}>
      {type !== 'checkbox' && <span>{label}{required && ' *'}</span>}

      {type === 'textarea' && (
        <textarea
          value={value ?? ''}
          onChange={handleChange}
          placeholder={placeholder}
          required={required}
          rows={rows}
        />
      )}

      {type === 'select' && (
        <select value={value ?? ''} onChange={handleChange} required={required}>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      )}

      {type === 'checkbox' && (
        <span className="admin-checkbox-row">
          <input type="checkbox" checked={Boolean(value)} onChange={handleChange} />
          <span>{label}</span>
        </span>
      )}

      {type !== 'textarea' && type !== 'select' && type !== 'checkbox' && (
        <input
          type={type}
          value={value ?? ''}
          onChange={handleChange}
          placeholder={placeholder}
          required={required}
        />
      )}

      {hint && <small className="admin-field-hint">{hint}</small>}
    </label>
  )
}
