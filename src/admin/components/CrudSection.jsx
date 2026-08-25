import { useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useCollection } from '../useCollection'
import DataTable from './DataTable'
import Modal from './Modal'
import FormField from './FormField'
import ConfirmDialog from './ConfirmDialog'

const buildDefaults = (fields) =>
  fields.reduce((acc, field) => {
    acc[field.name] = field.defaultValue ?? (field.type === 'checkbox' ? false : '')
    return acc
  }, {})

// Generic list + create/edit/delete UI for a single Supabase table.
export default function CrudSection({
  table,
  columns,
  fields,
  orderBy = 'sort',
  ascending = true,
  addLabel = 'Add new',
  title,
}) {
  const { rows, loading, error, refresh } = useCollection(table, { orderBy, ascending })
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(buildDefaults(fields))
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const openCreate = () => {
    setEditing(null)
    setForm(buildDefaults(fields))
    setSaveError('')
    setModalOpen(true)
  }

  const openEdit = (row) => {
    setEditing(row)
    const next = buildDefaults(fields)
    fields.forEach((field) => {
      next[field.name] = row[field.name] ?? next[field.name]
    })
    setForm(next)
    setSaveError('')
    setModalOpen(true)
  }

  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }))

  const handleSave = async (event) => {
    event.preventDefault()
    setSaving(true)
    setSaveError('')

    const payload = {}
    fields.forEach((field) => {
      let value = form[field.name]
      if (field.type === 'number') value = value === '' ? null : Number(value)
      payload[field.name] = value
    })

    const query = editing
      ? supabase.from(table).update(payload).eq('id', editing.id)
      : supabase.from(table).insert(payload)

    const { error: mutationError } = await query
    setSaving(false)
    if (mutationError) {
      setSaveError(mutationError.message)
      return
    }
    setModalOpen(false)
    refresh()
  }

  const handleDelete = async () => {
    if (!toDelete) return
    setDeleting(true)
    const { error: deleteError } = await supabase.from(table).delete().eq('id', toDelete.id)
    setDeleting(false)
    if (deleteError) {
      setSaveError(deleteError.message)
    }
    setToDelete(null)
    refresh()
  }

  return (
    <div>
      <div className="admin-actions-row" style={{ justifyContent: 'flex-end', marginBottom: '1rem' }}>
        <button type="button" className="admin-btn primary" onClick={openCreate}>
          {addLabel}
        </button>
      </div>

      {error && <div className="admin-alert error">{error}</div>}

      <div className="admin-panel">
        <DataTable
          columns={columns}
          rows={rows}
          loading={loading}
          emptyMessage={`No ${title || table} yet. Add your first one.`}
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
        title={editing ? `Edit ${title || table}` : `Add ${title || table}`}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button type="button" className="admin-btn ghost" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </button>
            <button type="submit" form="crud-form" className="admin-btn primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </button>
          </>
        }
      >
        <form id="crud-form" onSubmit={handleSave}>
          {saveError && <div className="admin-alert error">{saveError}</div>}
          <div className="admin-form-grid">
            {fields.map((field) => (
              <div key={field.name} className={field.full ? 'full' : ''}>
                <FormField
                  label={field.label}
                  type={field.type}
                  value={form[field.name]}
                  onChange={(value) => setField(field.name, value)}
                  options={field.options}
                  placeholder={field.placeholder}
                  required={field.required}
                  hint={field.hint}
                  rows={field.rows}
                />
              </div>
            ))}
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        message="This will permanently remove the record. Continue?"
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
        busy={deleting}
      />
    </div>
  )
}
