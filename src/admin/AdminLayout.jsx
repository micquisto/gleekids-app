import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth-context'

const navItems = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/page-builder', label: 'Page Builder' },
  { to: '/admin/content', label: 'Content Management' },
  { to: '/admin/clients', label: 'User Management' },
  { to: '/admin/teachers', label: 'Teacher Management' },
  { to: '/admin/schedules', label: 'Teacher Schedules' },
  { to: '/admin/bookings', label: 'Booking Requests' },
]

export default function AdminLayout() {
  const { profile, user, signOut } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    navigate('/admin/login', { replace: true })
  }

  const displayName =
    [profile?.first_name, profile?.last_name].filter(Boolean).join(' ') || user?.email || 'Admin'
  const initial = displayName.charAt(0).toUpperCase()

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className={`admin-shell ${menuOpen ? 'menu-open' : ''}`}>
      <header className="admin-mobilebar">
        <button type="button" className="admin-burger" aria-label="Toggle menu" onClick={() => setMenuOpen((v) => !v)}>
          <span />
          <span />
          <span />
        </button>
        <div className="admin-brand" style={{ padding: 0 }}>
          <span className="admin-brand-mark">G</span>
          <span className="admin-brand-text">
            Gleek<span>ids</span>
          </span>
        </div>
      </header>

      <div className="admin-body">
        <aside className="admin-sidebar">
          <div className="admin-brand">
            <span className="admin-brand-mark">G</span>
            <span className="admin-brand-text">
              Gleek<span>ids</span>
            </span>
          </div>

          <nav className="admin-nav">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
                onClick={closeMenu}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="admin-sidebar-foot">
            <div className="admin-user">
              <span className="admin-user-avatar">{initial}</span>
              <div className="admin-user-meta">
                <strong>{displayName}</strong>
                <small>{profile?.role || 'admin'}</small>
              </div>
            </div>
            <div className="admin-foot-actions">
              <a href="/" target="_blank" rel="noreferrer" className="admin-foot-link">
                Visit site
              </a>
              <button type="button" className="admin-foot-link" onClick={handleSignOut}>
                Log out
              </button>
            </div>
          </div>
        </aside>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>

      {menuOpen && <button className="admin-scrim" aria-label="Close menu" onClick={closeMenu} />}
    </div>
  )
}
