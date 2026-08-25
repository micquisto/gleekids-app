import { useCallback, useEffect, useMemo, useState } from 'react'
import { Calendar, dateFnsLocalizer } from 'react-big-calendar'
import { format, parse, startOfWeek, getDay } from 'date-fns'
import { enUS } from 'date-fns/locale'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import { supabase } from '../lib/supabaseClient'
import { useCollection } from './useCollection'
import PageHeader from './components/PageHeader'
import Modal from './components/Modal'
import FormField from './components/FormField'
import ConfirmDialog from './components/ConfirmDialog'

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales: { 'en-US': enUS },
})

const STATUS_OPTIONS = [
  { value: 'available', label: 'Available' },
  { value: 'booked', label: 'Booked' },
  { value: 'blocked', label: 'Blocked' },
]

const toInputValue = (value) => {
  if (!value) return ''
  const date = new Date(value)
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 16)
}

const fromInputValue = (value) => (value ? new Date(value).toISOString() : null)

const emptyForm = {
  teacher_id: '',
  title: '',
  starts_at: '',
  ends_at: '',
  status: 'available',
  notes: '',
}

export default function Schedules() {
  const teachers = useCollection('teachers', { orderBy: 'sort' })
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  const loadSchedules = useCallback(() => setReloadKey((key) => key + 1), [])

  useEffect(() => {
    let active = true
    ;(async () => {
      const { data, error: loadError } = await supabase
        .from('schedules')
        .select('*, teachers(name)')
        .order('starts_at', { ascending: true })
      if (!active) return
      if (loadError) {
        setError(loadError.message)
        setEvents([])
      } else {
        setError('')
        setEvents(
          (data || []).map((row) => ({
            id: row.id,
            title: `${row.teachers?.name || 'Teacher'} - ${row.status}`,
            start: new Date(row.starts_at),
            end: new Date(row.ends_at),
            resource: row,
          })),
        )
      }
      setLoading(false)
    })()
    return () => {
      active = false
    }
  }, [reloadKey])

  const teacherOptions = useMemo(
    () => teachers.rows.map((t) => ({ value: t.id, label: t.name })),
    [teachers.rows],
  )

  const openCreate = (slot) => {
    setEditing(null)
    setForm({
      ...emptyForm,
      teacher_id: teacherOptions[0]?.value || '',
      starts_at: slot ? toInputValue(slot.start) : '',
      ends_at: slot ? toInputValue(slot.end) : '',
    })
    setSaveError('')
    setModalOpen(true)
  }

  const openEdit = (event) => {
    const row = event.resource
    setEditing(row)
    setForm({
      teacher_id: row.teacher_id || '',
      title: row.title || '',
      starts_at: toInputValue(row.starts_at),
      ends_at: toInputValue(row.ends_at),
      status: row.status || 'available',
      notes: row.notes || '',
    })
    setSaveError('')
    setModalOpen(true)
  }

  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }))

  const handleSave = async (event) => {
    event.preventDefault()
    if (!form.teacher_id) {
      setSaveError('Please choose a teacher.')
      return
    }
    if (!form.starts_at || !form.ends_at) {
      setSaveError('Start and end time are required.')
      return
    }
    setSaving(true)
    setSaveError('')
    const payload = {
      teacher_id: form.teacher_id,
      title: form.title || null,
      starts_at: fromInputValue(form.starts_at),
      ends_at: fromInputValue(form.ends_at),
      status: form.status,
      notes: form.notes || null,
    }
    const query = editing
      ? supabase.from('schedules').update(payload).eq('id', editing.id)
      : supabase.from('schedules').insert(payload)
    const { error: mutationError } = await query
    setSaving(false)
    if (mutationError) {
      setSaveError(mutationError.message)
      return
    }
    setModalOpen(false)
    loadSchedules()
  }

  const handleDelete = async () => {
    if (!editing) return
    setDeleting(true)
    await supabase.from('schedules').delete().eq('id', editing.id)
    setDeleting(false)
    setToDelete(null)
    setModalOpen(false)
    loadSchedules()
  }

  const eventPropGetter = (event) => ({
    className: `status-${event.resource?.status || 'available'}`,
  })

  return (
    <div>
      <PageHeader
        title="Schedules"
        description="Manage teacher availability. Click a slot to add, or an event to edit."
        action={
          <button type="button" className="admin-btn primary" onClick={() => openCreate(null)}>
            Add slot
          </button>
        }
      />

      {error && <div className="admin-alert error">{error}</div>}
      {teacherOptions.length === 0 && (
        <div className="admin-alert warning">Add a teacher first before creating schedule slots.</div>
      )}

      <div className="admin-hint-row">
        <span><span className="admin-hint-dot" style={{ background: '#8cbf3f' }} />Available</span>
        <span><span className="admin-hint-dot" style={{ background: '#1fa7c4' }} />Booked</span>
        <span><span className="admin-hint-dot" style={{ background: '#94a3b8' }} />Blocked</span>
      </div>

      <div className="admin-calendar-wrap">
        {loading ? (
          <div className="admin-table-empty"><div className="admin-spinner" /><p>Loading calendar...</p></div>
        ) : (
          <Calendar
            localizer={localizer}
            events={events}
            startAccessor="start"
            endAccessor="end"
            defaultView="week"
            views={['month', 'week', 'day']}
            selectable
            onSelectSlot={openCreate}
            onSelectEvent={openEdit}
            eventPropGetter={eventPropGetter}
            style={{ height: 620 }}
          />
        )}
      </div>

      <Modal
        open={modalOpen}
        title={editing ? 'Edit schedule slot' : 'Add schedule slot'}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            {editing && (
              <button
                type="button"
                className="admin-btn danger"
                style={{ marginRight: 'auto' }}
                onClick={() => setToDelete(editing)}
                disabled={saving}
              >
                Delete
              </button>
            )}
            <button type="button" className="admin-btn ghost" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </button>
            <button type="submit" form="schedule-form" className="admin-btn primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </button>
          </>
        }
      >
        <form id="schedule-form" onSubmit={handleSave}>
          {saveError && <div className="admin-alert error">{saveError}</div>}
          <FormField
            label="Teacher"
            type="select"
            value={form.teacher_id}
            onChange={(v) => setField('teacher_id', v)}
            options={[{ value: '', label: 'Select a teacher' }, ...teacherOptions]}
            required
          />
          <div className="admin-form-grid">
            <FormField
              label="Start"
              type="datetime-local"
              value={form.starts_at}
              onChange={(v) => setField('starts_at', v)}
              required
            />
            <FormField
              label="End"
              type="datetime-local"
              value={form.ends_at}
              onChange={(v) => setField('ends_at', v)}
              required
            />
          </div>
          <FormField
            label="Status"
            type="select"
            value={form.status}
            onChange={(v) => setField('status', v)}
            options={STATUS_OPTIONS}
          />
          <FormField
            label="Title (optional)"
            value={form.title}
            onChange={(v) => setField('title', v)}
            placeholder="e.g. Morning slot"
          />
          <FormField label="Notes" type="textarea" value={form.notes} onChange={(v) => setField('notes', v)} />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete schedule slot?"
        message="This will remove the slot from the calendar."
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
        busy={deleting}
      />
    </div>
  )
}
