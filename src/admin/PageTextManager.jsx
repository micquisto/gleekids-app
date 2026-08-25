import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { defaultCopy, mergeCopy } from '../data/siteCopy.js'
import FormField from './components/FormField'

// Section copy is edited per-block in the Page Builder. This tab now only
// covers the globally-shared header CTA and footer text.
const GROUPS = [
  { key: 'header', label: 'Header', fields: [{ name: 'cta', label: 'CTA button', type: 'text' }] },
  { key: 'footer', label: 'Footer', fields: [{ name: 'tagline', label: 'Tagline', type: 'text' }] },
]

export default function PageTextManager() {
  const [form, setForm] = useState(defaultCopy)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'copy')
      .maybeSingle()
      .then(({ data, error: loadError }) => {
        if (!active) return
        if (loadError) setError(loadError.message)
        setForm(mergeCopy(data?.value))
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const setField = (group, name, value) =>
    setForm((prev) => ({ ...prev, [group]: { ...prev[group], [name]: value } }))

  const setStat = (index, key, value) =>
    setForm((prev) => {
      const stats = prev.hero.stats.map((stat, i) => (i === index ? { ...stat, [key]: value } : stat))
      return { ...prev, hero: { ...prev.hero, stats } }
    })

  const handleSave = async (event) => {
    event.preventDefault()
    setSaving(true)
    setStatus('')
    setError('')
    const { error: saveError } = await supabase
      .from('site_settings')
      .upsert({ key: 'copy', value: form, updated_at: new Date().toISOString() })
    setSaving(false)
    if (saveError) setError(saveError.message)
    else setStatus('Page text saved.')
  }

  if (loading) {
    return (
      <div className="admin-table-empty">
        <div className="admin-spinner" />
        <p>Loading...</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSave}>
      {error && <div className="admin-alert error">{error}</div>}
      {status && <div className="admin-alert success">{status}</div>}

      {GROUPS.map((group) => (
        <div key={group.key} className="admin-panel" style={{ padding: '1.1rem 1.25rem', marginBottom: '1rem' }}>
          <h3 style={{ marginTop: 0 }}>{group.label}</h3>
          <div className="admin-form-grid">
            {group.fields.map((field) => (
              <div key={field.name} className={field.type === 'textarea' ? 'full' : ''}>
                <FormField
                  label={field.label}
                  type={field.type}
                  value={form[group.key]?.[field.name] ?? ''}
                  onChange={(value) => setField(group.key, field.name, value)}
                />
              </div>
            ))}
          </div>

          {group.stats && (
            <>
              <h4 style={{ marginBottom: '0.5rem' }}>Hero stats</h4>
              <div className="admin-form-grid">
                {form.hero.stats.map((stat, index) => (
                  <div key={index} className="full">
                    <div className="admin-form-grid">
                      <FormField
                        label={`Stat ${index + 1} value`}
                        value={stat.value}
                        onChange={(value) => setStat(index, 'value', value)}
                      />
                      <FormField
                        label={`Stat ${index + 1} label`}
                        value={stat.label}
                        onChange={(value) => setStat(index, 'label', value)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      ))}

      <button type="submit" className="admin-btn primary" disabled={saving}>
        {saving ? 'Saving...' : 'Save page text'}
      </button>
    </form>
  )
}
