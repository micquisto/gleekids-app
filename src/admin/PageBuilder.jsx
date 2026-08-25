import { useEffect, useState } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { supabase } from '../lib/supabaseClient'
import {
  SECTION_DEFS,
  defaultSettingsFor,
  buildDefaultSections,
  getPath,
  setPath,
} from '../data/pageSections.js'
import PageHeader from './components/PageHeader'
import Modal from './components/Modal'
import FormField from './components/FormField'
import ConfirmDialog from './components/ConfirmDialog'

function SortableBlock({ section, onEdit, onToggle, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: section.id,
  })
  const def = SECTION_DEFS[section.type]
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} className={`pb-block ${section.visible ? '' : 'is-hidden'}`}>
      <button type="button" className="pb-drag" aria-label="Drag to reorder" {...attributes} {...listeners}>
        ⠿
      </button>
      <div className="pb-block-info">
        <strong>{def?.label || section.type}</strong>
        <small>{def?.description || section.type}</small>
      </div>
      <div className="pb-block-actions">
        <span className={`admin-badge ${section.visible ? 'active' : 'inactive'}`}>
          {section.visible ? 'Visible' : 'Hidden'}
        </span>
        <button type="button" className="admin-btn small" onClick={() => onEdit(section)}>
          Edit
        </button>
        <button type="button" className="admin-btn small ghost" onClick={() => onToggle(section)}>
          {section.visible ? 'Hide' : 'Show'}
        </button>
        <button type="button" className="admin-btn small danger" onClick={() => onDelete(section)}>
          Delete
        </button>
      </div>
    </div>
  )
}

function StatsEditor({ stats, onChange }) {
  const list = stats || []
  const update = (index, key, value) =>
    onChange(list.map((stat, i) => (i === index ? { ...stat, [key]: value } : stat)))
  const add = () => onChange([...list, { value: '', label: '' }])
  const remove = (index) => onChange(list.filter((_, i) => i !== index))

  return (
    <div className="pb-stats">
      <span className="admin-field-label">Stats</span>
      {list.map((stat, index) => (
        <div key={index} className="pb-stat-row">
          <input
            value={stat.value}
            placeholder="Value (e.g. 25 min)"
            onChange={(e) => update(index, 'value', e.target.value)}
          />
          <input
            value={stat.label}
            placeholder="Label (e.g. free trial)"
            onChange={(e) => update(index, 'label', e.target.value)}
          />
          <button type="button" className="admin-btn small ghost" onClick={() => remove(index)}>
            Remove
          </button>
        </div>
      ))}
      <button type="button" className="admin-btn small" onClick={add}>
        Add stat
      </button>
    </div>
  )
}

export default function PageBuilder() {
  const [sections, setSections] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tableMissing, setTableMissing] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [newType, setNewType] = useState('richtext')

  const refresh = () => setReloadKey((k) => k + 1)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  useEffect(() => {
    let active = true
    ;(async () => {
      const { data, error: loadError } = await supabase
        .from('page_sections')
        .select('*')
        .order('position', { ascending: true })
      if (!active) return
      if (loadError) {
        setTableMissing(/does not exist|schema cache/i.test(loadError.message))
        setError(loadError.message)
        setSections([])
      } else {
        setError('')
        setTableMissing(false)
        setSections(data || [])
      }
      setLoading(false)
    })()
    return () => {
      active = false
    }
  }, [reloadKey])

  const persistOrder = async (ordered) => {
    setSections(ordered)
    await Promise.all(
      ordered.map((row, index) => supabase.from('page_sections').update({ position: index }).eq('id', row.id)),
    )
  }

  const handleDragEnd = (event) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = sections.findIndex((s) => s.id === active.id)
    const newIndex = sections.findIndex((s) => s.id === over.id)
    persistOrder(arrayMove(sections, oldIndex, newIndex))
  }

  const toggleVisible = async (section) => {
    const next = !section.visible
    setSections((prev) => prev.map((s) => (s.id === section.id ? { ...s, visible: next } : s)))
    await supabase.from('page_sections').update({ visible: next }).eq('id', section.id)
  }

  const addBlock = async () => {
    const def = SECTION_DEFS[newType]
    const { error: insertError } = await supabase.from('page_sections').insert({
      type: newType,
      title: def.label,
      settings: defaultSettingsFor(newType),
      visible: true,
      position: sections.length,
    })
    if (insertError) {
      setError(insertError.message)
      return
    }
    refresh()
  }

  const createDefaultLayout = async () => {
    const rows = buildDefaultSections().map(({ type, title, settings, position }) => ({
      type,
      title,
      settings,
      position,
      visible: true,
    }))
    const { error: insertError } = await supabase.from('page_sections').insert(rows)
    if (insertError) {
      setError(insertError.message)
      return
    }
    refresh()
  }

  const openEdit = (section) => {
    setEditing(section)
    setForm(section.settings || {})
    setSaveError('')
  }

  const handleSaveSettings = async (event) => {
    event.preventDefault()
    setSaving(true)
    setSaveError('')
    const { error: updateError } = await supabase
      .from('page_sections')
      .update({ settings: form })
      .eq('id', editing.id)
    setSaving(false)
    if (updateError) {
      setSaveError(updateError.message)
      return
    }
    setSections((prev) => prev.map((s) => (s.id === editing.id ? { ...s, settings: form } : s)))
    setEditing(null)
  }

  const handleDelete = async () => {
    if (!toDelete) return
    setDeleting(true)
    await supabase.from('page_sections').delete().eq('id', toDelete.id)
    setDeleting(false)
    setToDelete(null)
    refresh()
  }

  const editingDef = editing ? SECTION_DEFS[editing.type] : null

  return (
    <div>
      <PageHeader
        title="Page Builder"
        description="Drag to reorder sections, toggle visibility, edit content, or add new blocks."
      />

      {tableMissing && (
        <div className="admin-alert warning">
          The <code>page_sections</code> table does not exist yet. Run the latest migration
          (<code>npm run db:push</code> for hosted, or <code>npm run db:migrate</code> for local), then reload.
        </div>
      )}
      {error && !tableMissing && <div className="admin-alert error">{error}</div>}

      {!tableMissing && (
        <div className="pb-toolbar">
          <div className="pb-add">
            <select value={newType} onChange={(e) => setNewType(e.target.value)}>
              {Object.entries(SECTION_DEFS).map(([type, def]) => (
                <option key={type} value={type}>
                  {def.label}
                </option>
              ))}
            </select>
            <button type="button" className="admin-btn primary" onClick={addBlock}>
              Add block
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="admin-table-empty">
          <div className="admin-spinner" />
          <p>Loading layout...</p>
        </div>
      ) : sections.length === 0 && !tableMissing ? (
        <div className="admin-table-empty">
          <p>No sections yet.</p>
          <button type="button" className="admin-btn primary" onClick={createDefaultLayout}>
            Create default layout
          </button>
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={sections.map((s) => s.id)} strategy={verticalListSortingStrategy}>
            <div className="pb-list">
              {sections.map((section) => (
                <SortableBlock
                  key={section.id}
                  section={section}
                  onEdit={openEdit}
                  onToggle={toggleVisible}
                  onDelete={setToDelete}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      <Modal
        open={Boolean(editing)}
        title={editingDef ? `Edit: ${editingDef.label}` : 'Edit block'}
        onClose={() => setEditing(null)}
        size="lg"
        footer={
          <>
            <button type="button" className="admin-btn ghost" onClick={() => setEditing(null)} disabled={saving}>
              Cancel
            </button>
            <button type="submit" form="block-form" className="admin-btn primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </button>
          </>
        }
      >
        <form id="block-form" onSubmit={handleSaveSettings}>
          {saveError && <div className="admin-alert error">{saveError}</div>}
          {editingDef?.collection && (
            <div className="admin-alert warning">
              The items in this block are managed under <strong>CMS Content</strong>. This form edits the
              section headings and options only.
            </div>
          )}
          {editingDef?.fields.map((field) =>
            field.kind === 'stats' ? (
              <StatsEditor
                key={field.path}
                stats={getPath(form, field.path)}
                onChange={(value) => setForm((prev) => setPath(prev, field.path, value))}
              />
            ) : (
              <FormField
                key={field.path}
                label={field.label}
                type={field.type}
                options={field.options}
                value={getPath(form, field.path) ?? ''}
                onChange={(value) => setForm((prev) => setPath(prev, field.path, value))}
              />
            ),
          )}
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this block?"
        message="This removes the section from the page. Content items in linked CMS collections are kept."
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
        busy={deleting}
      />
    </div>
  )
}
