import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useCollection } from './useCollection'
import PageHeader from './components/PageHeader'
import DataTable from './components/DataTable'
import Modal from './components/Modal'
import FormField from './components/FormField'
import ConfirmDialog from './components/ConfirmDialog'

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

const toInputValue = (value) => {
  if (!value) return ''
  const date = new Date(value)
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 16)
}

const fromInputValue = (value) => (value ? new Date(value).toISOString() : null)

const profileName = (p) =>
  p ? [p.first_name, p.last_name].filter(Boolean).join(' ') : ''

const formatDateTime = (value) =>
  value
    ? new Date(value).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    : '-'

const emptyForm = {
  client_id: '',
  client_name: '',
  teacher_id: '',
  course_id: '',
  scheduled_at: '',
  status: 'pending',
  is_trial: false,
  notes: '',
}

export default function Bookings() {
  const teachers = useCollection('teachers', { orderBy: 'sort' })
  const courses = useCollection('courses', { orderBy: 'sort' })
  const [clients, setClients] = useState([])
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  const loadBookings = useCallback(() => setReloadKey((key) => key + 1), [])

  useEffect(() => {
    let active = true
    ;(async () => {
      const { data, error: loadError } = await supabase
        .from('bookings')
        .select('*, teachers(name), courses(title), profiles(first_name, last_name)')
        .order('scheduled_at', { ascending: false, nullsFirst: false })
      if (!active) return
      if (loadError) {
        setError(loadError.message)
        setRows([])
      } else {
        setError('')
        setRows(data || [])
      }
      setLoading(false)
    })()
    supabase
      .from('profiles')
      .select('id, first_name, last_name, email')
      .eq('role', 'client')
      .then(({ data }) => {
        if (active) setClients(data || [])
      })
    return () => {
      active = false
    }
  }, [reloadKey])

  const teacherOptions = useMemo(
    () => teachers.rows.map((t) => ({ value: t.id, label: t.name })),
    [teachers.rows],
  )
  const courseOptions = useMemo(
    () => courses.rows.map((c) => ({ value: c.id, label: c.title })),
    [courses.rows],
  )
  const clientOptions = useMemo(
    () => clients.map((c) => ({ value: c.id, label: profileName(c) || c.email })),
    [clients],
  )

  const filtered = useMemo(
    () => (statusFilter === 'all' ? rows : rows.filter((r) => r.status === statusFilter)),
    [rows, statusFilter],
  )

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setSaveError('')
    setModalOpen(true)
  }

  const openEdit = (row) => {
    setEditing(row)
    setForm({
      client_id: row.client_id || '',
      client_name: row.client_name || '',
      teacher_id: row.teacher_id || '',
      course_id: row.course_id || '',
      scheduled_at: toInputValue(row.scheduled_at),
      status: row.status || 'pending',
      is_trial: row.is_trial ?? false,
      notes: row.notes || '',
    })
    setSaveError('')
    setModalOpen(true)
  }

  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }))

  const handleSave = async (event) => {
    event.preventDefault()
    setSaving(true)
    setSaveError('')
    const payload = {
      client_id: form.client_id || null,
      client_name: form.client_name || null,
      teacher_id: form.teacher_id || null,
      course_id: form.course_id || null,
      scheduled_at: fromInputValue(form.scheduled_at),
      status: form.status,
      is_trial: form.is_trial,
      notes: form.notes || null,
    }
    const query = editing
      ? supabase.from('bookings').update(payload).eq('id', editing.id)
      : supabase.from('bookings').insert(payload)
    const { error: mutationError } = await query
    setSaving(false)
    if (mutationError) {
      setSaveError(mutationError.message)
      return
    }
    setModalOpen(false)
    loadBookings()
  }

  const updateStatus = async (row, status) => {
    await supabase.from('bookings').update({ status }).eq('id', row.id)
    loadBookings()
  }

  const handleDelete = async () => {
    if (!toDelete) return
    setDeleting(true)
    await supabase.from('bookings').delete().eq('id', toDelete.id)
    setDeleting(false)
    setToDelete(null)
    loadBookings()
  }

  const columns = [
    {
      key: 'client',
      label: 'Client',
      render: (r) => r.client_name || profileName(r.profiles) || '(unknown)',
    },
    { key: 'teacher', label: 'Teacher', render: (r) => r.teachers?.name || '-' },
    { key: 'course', label: 'Course', render: (r) => r.courses?.title || '-' },
    { key: 'scheduled_at', label: 'When', render: (r) => formatDateTime(r.scheduled_at) },
    {
      key: 'is_trial',
      label: 'Trial',
      render: (r) => (r.is_trial ? <span className="admin-badge available">Trial</span> : '-'),
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <select
          className="admin-badge-select"
          value={r.status}
          onChange={(e) => updateStatus(r, e.target.value)}
          style={{ padding: '0.25rem 0.4rem', borderRadius: 6, border: '1px solid #e2e8f0' }}
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Bookings"
        description="Track trial and class bookings through their lifecycle."
        action={
          <button type="button" className="admin-btn primary" onClick={openCreate}>
            Add booking
          </button>
        }
      />

      {error && <div className="admin-alert error">{error}</div>}

      <div className="admin-tabs">
        {[{ value: 'all', label: 'All' }, ...STATUS_OPTIONS].map((opt) => (
          <button
            key={opt.value}
            type="button"
            className={`admin-tab ${statusFilter === opt.value ? 'active' : ''}`}
            onClick={() => setStatusFilter(opt.value)}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="admin-panel">
        <DataTable
          columns={columns}
          rows={filtered}
          loading={loading}
          emptyMessage="No bookings for this filter."
          actions={(row) => (
            <div className="admin-actions-row">
              <button type="button" className="admin-btn small" onClick={() => openEdit(row)}>
                Edit
              </button>
              <button type="button" className="admin-btn small danger" onClick={() => setToDelete(row)}>
                Delete
              </button>
            </div>
          )}
        />
      </div>

      <Modal
        open={modalOpen}
        title={editing ? 'Edit booking' : 'Add booking'}
        onClose={() => setModalOpen(false)}
        size="lg"
        footer={
          <>
            <button type="button" className="admin-btn ghost" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </button>
            <button type="submit" form="booking-form" className="admin-btn primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </button>
          </>
        }
      >
        <form id="booking-form" onSubmit={handleSave}>
          {saveError && <div className="admin-alert error">{saveError}</div>}
          <div className="admin-form-grid">
            <FormField
              label="Existing client (optional)"
              type="select"
              value={form.client_id}
              onChange={(v) => setField('client_id', v)}
              options={[{ value: '', label: 'None / walk-in' }, ...clientOptions]}
              hint="Link a registered client, or just type a name below."
            />
            <FormField
              label="Client name"
              value={form.client_name}
              onChange={(v) => setField('client_name', v)}
              placeholder="e.g. Parent of Minh"
            />
            <FormField
              label="Teacher"
              type="select"
              value={form.teacher_id}
              onChange={(v) => setField('teacher_id', v)}
              options={[{ value: '', label: 'Unassigned' }, ...teacherOptions]}
            />
            <FormField
              label="Course"
              type="select"
              value={form.course_id}
              onChange={(v) => setField('course_id', v)}
              options={[{ value: '', label: 'Not set' }, ...courseOptions]}
            />
            <FormField
              label="Scheduled time"
              type="datetime-local"
              value={form.scheduled_at}
              onChange={(v) => setField('scheduled_at', v)}
            />
            <FormField
              label="Status"
              type="select"
              value={form.status}
              onChange={(v) => setField('status', v)}
              options={STATUS_OPTIONS}
            />
            <div className="full">
              <FormField
                label="Free trial booking"
                type="checkbox"
                value={form.is_trial}
                onChange={(v) => setField('is_trial', v)}
              />
            </div>
            <div className="full">
              <FormField label="Notes" type="textarea" value={form.notes} onChange={(v) => setField('notes', v)} />
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete booking?"
        message="This will permanently remove the booking record."
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
        busy={deleting}
      />
    </div>
  )
}
