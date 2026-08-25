import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import PageHeader from './components/PageHeader'
import CrudSection from './components/CrudSection'
import FormField from './components/FormField'
import PageTextManager from './PageTextManager.jsx'
import {
  coursesConfig,
  teachersConfig,
  testimonialsConfig,
  faqsConfig,
  overviewConfig,
  nationalitiesConfig,
  enrollmentConfig,
  highlightsConfig,
  navLinksConfig,
} from './entityConfigs.jsx'

const TABS = [
  { id: 'text', label: 'Header & Footer' },
  { id: 'nav', label: 'Nav Links' },
  { id: 'overview', label: 'Overview' },
  { id: 'courses', label: 'Courses' },
  { id: 'teachers', label: 'Teachers' },
  { id: 'demographics', label: 'Demographics' },
  { id: 'enrollment', label: 'Enrollment' },
  { id: 'highlights', label: 'Tutor Highlights' },
  { id: 'testimonials', label: 'Testimonials' },
  { id: 'faqs', label: 'FAQs' },
  { id: 'contact', label: 'Contact Info' },
]

function ContactSettings() {
  const [form, setForm] = useState({ phone: '', email: '', address: '', wechat: '' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'contact')
      .maybeSingle()
      .then(({ data, error: loadError }) => {
        if (!active) return
        if (loadError) setError(loadError.message)
        if (data?.value) setForm((prev) => ({ ...prev, ...data.value }))
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }))

  const handleSave = async (event) => {
    event.preventDefault()
    setSaving(true)
    setStatus('')
    setError('')
    const { error: saveError } = await supabase
      .from('site_settings')
      .upsert({ key: 'contact', value: form, updated_at: new Date().toISOString() })
    setSaving(false)
    if (saveError) setError(saveError.message)
    else setStatus('Contact info saved.')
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
    <form className="admin-panel" style={{ padding: '1.25rem', maxWidth: 620 }} onSubmit={handleSave}>
      {error && <div className="admin-alert error">{error}</div>}
      {status && <div className="admin-alert success">{status}</div>}
      <FormField label="Phone" value={form.phone} onChange={(v) => setField('phone', v)} />
      <FormField label="Email" type="email" value={form.email} onChange={(v) => setField('email', v)} />
      <FormField label="Address" value={form.address} onChange={(v) => setField('address', v)} />
      <FormField label="WeChat label" value={form.wechat} onChange={(v) => setField('wechat', v)} />
      <button type="submit" className="admin-btn primary" disabled={saving}>
        {saving ? 'Saving...' : 'Save contact info'}
      </button>
    </form>
  )
}

export default function ContentManager() {
  const [tab, setTab] = useState('text')

  return (
    <div>
      <PageHeader
        title="Website Content"
        description="Edit what appears on the public Gleekids landing page."
      />

      <div className="admin-tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`admin-tab ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'text' && <PageTextManager />}
      {tab === 'nav' && <CrudSection {...navLinksConfig} addLabel="Add nav link" />}
      {tab === 'overview' && <CrudSection {...overviewConfig} addLabel="Add overview card" />}
      {tab === 'courses' && <CrudSection {...coursesConfig} addLabel="Add course" />}
      {tab === 'teachers' && <CrudSection {...teachersConfig} addLabel="Add teacher" />}
      {tab === 'demographics' && <CrudSection {...nationalitiesConfig} addLabel="Add demographic" />}
      {tab === 'enrollment' && <CrudSection {...enrollmentConfig} addLabel="Add step" />}
      {tab === 'highlights' && <CrudSection {...highlightsConfig} addLabel="Add highlight" />}
      {tab === 'testimonials' && <CrudSection {...testimonialsConfig} addLabel="Add testimonial" />}
      {tab === 'faqs' && <CrudSection {...faqsConfig} addLabel="Add FAQ" />}
      {tab === 'contact' && <ContactSettings />}
    </div>
  )
}
