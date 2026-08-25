import { useMemo, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useCollection } from './useCollection'
import PageHeader from './components/PageHeader'
import DataTable from './components/DataTable'
import Modal from './components/Modal'
import FormField from './components/FormField'
import ConfirmDialog from './components/ConfirmDialog'

const ROLE_OPTIONS = [
  { value: 'client', label: 'Client' },
  { value: 'teacher', label: 'Teacher' },
  { value: 'admin', label: 'Admin' },
  { value: 'superadmin', label: 'Super Admin' },
]

const fullName = (row) =>
  [row.first_name, row.last_name].filter(Boolean).join(' ') || '(no name)'

export default function Clients() {
  const { rows, loading, error, refresh } = useCollection('profiles', {
    orderBy: 'created_at',
    ascending: false,
  })
  const [roleFilter, setRoleFilter] = useState('all')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ first_name: '', last_name: '', phone: '', role: 'client', active: true })
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const filtered = useMemo(
    () => (roleFilter === 'all' ? rows : rows.filter((r) => r.role === roleFilter)),
    [rows, roleFilter],
  )

  const openEdit = (row) => {
    setEditing(row)
    setForm({
      first_name: row.first_name || '',
      last_name: row.last_name || '',
      phone: row.phone || '',
      role: row.role || 'client',
      active: row.active ?? true,
    })
    setSaveError('')
  }

  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }))

  const handleSave = async (event) => {
    event.preventDefault()
    setSaving(true)
    setSaveError('')
    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        first_name: form.first_name,
        last_name: form.last_name,
        phone: form.phone,
        role: form.role,
        active: form.active,
      })
      .eq('id', editing.id)
    setSaving(false)
    if (updateError) {
      setSaveError(updateError.message)
      return
    }
    setEditing(null)
    refresh()
  }

  const toggleActive = async (row) => {
    await supabase.from('profiles').update({ active: !row.active }).eq('id', row.id)
    refresh()
  }

  const handleDelete = async () => {
    if (!toDelete) return
    setDeleting(true)
    await supabase.from('profiles').delete().eq('id', toDelete.id)
    setDeleting(false)
    setToDelete(null)
    refresh()
  }

  const columns = [
    { key: 'name', label: 'Name', render: fullName },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone', render: (r) => r.phone || '-' },
    { key: 'role', label: 'Role', render: (r) => <span className="admin-badge scheduled">{r.role}</span> },
    {
      key: 'active',
      label: 'Status',
      render: (r) => (
        <span className={`admin-badge ${r.active ? 'active' : 'inactive'}`}>
          {r.active ? 'Active' : 'Inactive'}
        </span>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Users & Clients"
        description="Manage everyone with a Gleekids login account."
      />

      <div className="admin-alert warning">
        New login accounts are created in Supabase Auth (see SUPABASE_SETUP.md) or via self sign-up, and
        appear here automatically. You can change roles, details, and access below.
      </div>

      {error && <div className="admin-alert error">{error}</div>}

      <div className="admin-tabs">
        {[{ value: 'all', label: 'All' }, ...ROLE_OPTIONS].map((opt) => (
          <button
            key={opt.value}
            type="button"
            className={`admin-tab ${roleFilter === opt.value ? 'active' : ''}`}
            onClick={() => setRoleFilter(opt.value)}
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
          emptyMessage="No users found for this filter."
          actions={(row) => (
            <div className="admin-actions-row">
              <button type="button" className="admin-btn small" onClick={() => openEdit(row)}>
                Edit
              </button>
              <button type="button" className="admin-btn small ghost" onClick={() => toggleActive(row)}>
                {row.active ? 'Deactivate' : 'Activate'}
              </button>
              <button type="button" className="admin-btn small danger" onClick={() => setToDelete(row)}>
                Delete
              </button>
            </div>
          )}
        />
      </div>

      <Modal
        open={Boolean(editing)}
        title="Edit user"
        onClose={() => setEditing(null)}
        footer={
          <>
            <button type="button" className="admin-btn ghost" onClick={() => setEditing(null)} disabled={saving}>
              Cancel
            </button>
            <button type="submit" form="client-form" className="admin-btn primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </button>
          </>
        }
      >
        <form id="client-form" onSubmit={handleSave}>
          {saveError && <div className="admin-alert error">{saveError}</div>}
          {editing?.email && (
            <p className="admin-field-hint" style={{ marginTop: 0 }}>
              Email: <strong>{editing.email}</strong>
            </p>
          )}
          <div className="admin-form-grid">
            <FormField label="First name" value={form.first_name} onChange={(v) => setField('first_name', v)} />
            <FormField label="Last name" value={form.last_name} onChange={(v) => setField('last_name', v)} />
            <FormField label="Phone" value={form.phone} onChange={(v) => setField('phone', v)} />
            <FormField
              label="Role"
              type="select"
              value={form.role}
              onChange={(v) => setField('role', v)}
              options={ROLE_OPTIONS}
            />
            <div className="full">
              <FormField label="Account active" type="checkbox" value={form.active} onChange={(v) => setField('active', v)} />
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete user profile?"
        message="This removes the profile record. The underlying auth login must be removed from Supabase Auth separately."
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
        busy={deleting}
      />
    </div>
  )
}
