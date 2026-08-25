import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import PageHeader from './components/PageHeader'

const countFrom = async (table, modifier) => {
  let query = supabase.from(table).select('*', { count: 'exact', head: true })
  if (modifier) query = modifier(query)
  const { count, error } = await query
  if (error) throw error
  return count ?? 0
}

const profileName = (p) => (p ? [p.first_name, p.last_name].filter(Boolean).join(' ') : '')

const formatDateTime = (value) =>
  value
    ? new Date(value).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    : '-'

const STATUS_BARS = [
  { key: 'pending', label: 'Pending', tone: 'amber' },
  { key: 'scheduled', label: 'Scheduled', tone: 'sky' },
  { key: 'completed', label: 'Completed', tone: 'green' },
  { key: 'cancelled', label: 'Cancelled', tone: 'pink' },
]

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [statusCounts, setStatusCounts] = useState({})
  const [recent, setRecent] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const nowIso = new Date().toISOString()
        const [clients, teachers, courses, upcoming, pending, scheduled, completed, cancelled] =
          await Promise.all([
            countFrom('profiles', (q) => q.eq('role', 'client')),
            countFrom('teachers'),
            countFrom('courses'),
            countFrom('bookings', (q) => q.gte('scheduled_at', nowIso).in('status', ['pending', 'scheduled'])),
            countFrom('bookings', (q) => q.eq('status', 'pending')),
            countFrom('bookings', (q) => q.eq('status', 'scheduled')),
            countFrom('bookings', (q) => q.eq('status', 'completed')),
            countFrom('bookings', (q) => q.eq('status', 'cancelled')),
          ])

        const { data: recentRows } = await supabase
          .from('bookings')
          .select('*, teachers(name), courses(title), profiles(first_name, last_name)')
          .order('created_at', { ascending: false })
          .limit(5)

        if (active) {
          setStats({ clients, teachers, courses, upcoming, pending })
          setStatusCounts({ pending, scheduled, completed, cancelled })
          setRecent(recentRows || [])
          setError('')
        }
      } catch (err) {
        if (active) setError(err.message || 'Could not load dashboard stats.')
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  const monthLabel = new Date().toLocaleString(undefined, { month: 'long', year: 'numeric' })

  const cards = [
    { label: 'Pending Bookings', value: stats?.pending, note: 'Awaiting your review', tone: 'warn' },
    { label: 'Upcoming Classes', value: stats?.upcoming, note: 'Scheduled ahead', tone: 'info' },
    { label: 'Active Students', value: stats?.clients, note: 'Registered clients', tone: 'pos' },
    { label: 'Teachers', value: stats?.teachers, note: 'On the roster', tone: 'info' },
  ]

  const totalStatus = STATUS_BARS.reduce((sum, s) => sum + (statusCounts[s.key] || 0), 0)

  return (
    <div>
      <PageHeader
        title="Executive Dashboard"
        description={`Platform performance overview — ${monthLabel}.`}
        action={
          <>
            <span className="admin-btn ghost" aria-hidden="true">
              {monthLabel}
            </span>
            <Link className="admin-btn primary" to="/admin/bookings">
              Review bookings
            </Link>
          </>
        }
      />

      {error && <div className="admin-alert error">{error}</div>}

      <div className="admin-stat-grid">
        {cards.map((card) => (
          <div key={card.label} className="admin-stat-card">
            <span className="admin-stat-label">{card.label}</span>
            <span className="admin-stat-value">{card.value ?? '--'}</span>
            <span className={`admin-stat-note ${card.tone}`}>{card.note}</span>
          </div>
        ))}
      </div>

      <div className="admin-grid-2">
        <div className="admin-panel">
          <div className="admin-panel-head">
            <h2 className="admin-panel-title">Bookings by Status</h2>
            <span className="admin-panel-cap">{totalStatus} total</span>
          </div>
          <div className="admin-bars">
            {STATUS_BARS.map((bar) => {
              const value = statusCounts[bar.key] || 0
              const pct = totalStatus ? Math.round((value / totalStatus) * 100) : 0
              return (
                <div className="admin-bar-row" key={bar.key}>
                  <div className="admin-bar-top">
                    <span>{bar.label}</span>
                    <span className="admin-bar-value">
                      {value} · {pct}%
                    </span>
                  </div>
                  <div className="admin-bar-track">
                    <div className={`admin-bar-fill ${bar.tone}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="admin-panel admin-panel-pad admin-quick">
          <h2>Quick Actions</h2>
          <div className="admin-quick-links">
            <Link className="admin-btn primary block" to="/admin/page-builder">
              Edit landing page
            </Link>
            <Link className="admin-btn block" to="/admin/content">
              Manage content
            </Link>
            <Link className="admin-btn block" to="/admin/schedules">
              Teacher schedules
            </Link>
            <Link className="admin-btn block" to="/admin/bookings">
              Booking requests
            </Link>
          </div>
        </div>
      </div>

      <div className="admin-panel">
        <div className="admin-panel-head">
          <h2 className="admin-panel-title">Recent Booking Requests</h2>
          <Link className="admin-panel-cap" to="/admin/bookings">
            View all →
          </Link>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Teacher</th>
                <th>Course</th>
                <th>Date &amp; Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recent.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <div className="admin-table-empty" style={{ padding: '1.5rem' }}>
                      No booking requests yet.
                    </div>
                  </td>
                </tr>
              ) : (
                recent.map((row) => (
                  <tr key={row.id}>
                    <td className="admin-cell-title">
                      {row.client_name || profileName(row.profiles) || '(unknown)'}
                    </td>
                    <td>{row.teachers?.name || '-'}</td>
                    <td>{row.courses?.title || '-'}</td>
                    <td>{formatDateTime(row.scheduled_at)}</td>
                    <td>
                      <span className={`admin-badge ${row.status}`}>{row.status}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
